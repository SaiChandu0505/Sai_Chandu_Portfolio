import { chromium } from "playwright";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
const bytes = (p) => fs.readFileSync(p).toString("base64");
const narration = process.argv[2];
if (
  !process.argv.includes("--preview") &&
  (!narration || !fs.existsSync(narration))
)
  throw new Error("Supply the cleaned voice recording as the first argument.");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const font = (name, dir) =>
  "@font-face{font-family:" +
  name +
  ";font-weight:100 900;src:url(data:font/woff2;base64," +
  bytes(
    "node_modules/@fontsource-variable/" +
      dir +
      "/files/" +
      dir +
      "-latin-wght-normal.woff2",
  ) +
  ")}";
await page.setContent(
  "<style>" +
    font("Display", "space-grotesk") +
    font("Body", "inter") +
    '</style><canvas width="1280" height="720"></canvas><img src="data:image/webp;base64,' +
    bytes("public/profile.webp") +
    '">',
);
const script = JSON.parse(fs.readFileSync("app/intro.json"));
await page.evaluate(
  async (data) => {
    await Promise.all([
      document.fonts.load("700 72px Display"),
      document.fonts.load("500 30px Body"),
      document.querySelector("img").decode(),
    ]);
    window.movie = data;
  },
  {
    script,
    clip: fs
      .readFileSync("app/Hero.tsx", "utf8")
      .match(/<clipPath id="cut">\s*<path d="([^"]+)"/)[1],
    profile: JSON.parse(fs.readFileSync("../shared/profile.json")),
  },
);
await page.addScriptTag({ path: "film/scenes.js" });
const draw = async (t, preview = false) =>
  Buffer.from(
    await page.evaluate(
      ([t, preview]) => {
        window.draw(t);
        return document
          .querySelector("canvas")
          .toDataURL(preview ? "image/png" : "image/jpeg", 0.97)
          .split(",")[1];
      },
      [t, preview],
    ),
    "base64",
  );
if (process.argv.includes("--preview")) {
  for (let i = 0; i < script.starts.length; i++)
    fs.writeFileSync(
      "/tmp/scene" + i + ".png",
      await draw(script.starts[i] + 1.9, true),
    );
} else {
  const ff = spawn(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      "24",
      "-vcodec",
      "mjpeg",
      "-i",
      "-",
      "-i",
      narration,
      "-map",
      "0:v",
      "-map",
      "1:a:0",
      "-map_metadata",
      "-1",
      "-metadata:s:a:0",
      "language=eng",
      "-metadata",
      "title=Sai Chandu Kaligatla | About me",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-ar",
      "48000",
      "-ac",
      "1",
      "-t",
      String(script.duration),
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-threads",
      "4",
      "-preset",
      "fast",
      "-crf",
      "19",
      "-g",
      "48",
      "-movflags",
      "+faststart",
      "public/about-me.mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const finish = once(ff, "close");
  for (let i = 0; i < 24 * script.duration; i++) {
    if (i % 144 === 0) console.log(i / 24, "seconds");
    if (!ff.stdin.write(await draw(i / 24))) await once(ff.stdin, "drain");
  }
  ff.stdin.end();
  if ((await finish)[0]) throw new Error("encoding failed");
}
await browser.close();
