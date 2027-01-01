import { build } from "esbuild";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const bytes = (p) => fs.readFileSync(p).toString("base64");
const cssdir = ".next/static/css/";
const css = fs
  .readdirSync(cssdir)
  .filter((p) => p.endsWith(".css"))
  .map((p) => fs.readFileSync(cssdir + p, "utf8"))
  .join("")
  .replace(/@font-face\{[^}]+\}/g, (f) =>
    f.includes("-latin-") && !f.includes("-ext-")
      ? f.replace(
          /url\(\/_next\/([^)]*)\)/g,
          (_, file) =>
            "url(data:font/woff2;base64," + bytes(".next/" + file) + ")",
        )
      : "",
  );
// Render the profile directly in the document so that restricted viewers and
// partial previews have the content even when the app bundle cannot execute.
const reader = await build({
  stdin: {
    contents: `
import {renderToStaticMarkup} from "react-dom/server";
import Hero, {Social,tenure} from "./app/Hero";
import d from "../shared/profile.json";
const noop=()=>{};
const links=["About","Experience","Skills","Projects","Contact"];
const year = (s)=>s ? new Date(s+"-01T12:00Z").toLocaleDateString("en-US",{month:"short",year:"numeric",timeZone:"UTC"}) : "Present";
export const markup=renderToStaticMarkup(<div className="site" id="reader">
  <header><div className="wrap bar"><a className="logo" href="#home">Chandu.dev</a>
  <nav>{links.map(label=><a key={label} href={"#"+label.toLowerCase()}>{label}</a>)}</nav>
  <a className="btn primary" href="#recording">Watch intro</a></div></header>
  <main>
    <Hero watch={noop} ask={noop}/>
    <section className="block" id="about"><div className="wrap"><h2>My Engineering Journey</h2>
      <div className="grid3">{d.journey.map(j=><article key={j.title} className="card"><h3>{j.title}</h3><p>{j.summary}</p></article>)}</div>
    </div></section>
    <section className="block" id="experience"><div className="wrap"><h2>Professional Experience</h2>
      {d.experience.map(e=><article key={e.company} className="note"><h3>{e.company}</h3><b>{e.role}</b> · {year(e.from)} – {year(e.to)}
      <p>{e.details[0]}</p><details><summary>Responsibilities</summary><ul>{e.details.slice(1).map(s=><li key={s}>{s}</li>)}</ul></details></article>)}
    </div></section>
    <section className="block" id="skills"><div className="wrap"><h2>Technical Expertise</h2>
      <div className="grid4">{d.skills.map(([name,,tags])=><article className="card" key={name}><h3>{name}</h3><p>{tags}</p></article>)}</div>
    </div></section>
    <section className="block" id="projects"><div className="wrap"><h2>Featured Projects</h2>
      <div className="grid3">{d.projects.map(p=><article className="card" key={p.slug}><h3>{p.title}</h3><p>{p.summary}</p><details><summary>View case study</summary>
      <p>{p.features}</p><p>{p.decision}</p><p>{p.tags}</p></details></article>)}</div>
    </div></section>
    <section className="block"><div className="wrap"><h2>Achievements &amp; Recognition</h2>
      <div className="grid3">{d.achievements.map(([a,b])=><article className="card" key={a}><h3>{a}</h3><p>{b}</p></article>)}</div>
      <h3>{d.education.institution}</h3><p>{Object.values(d.education).slice(1).join(" · ")}</p>
    </div></section>
    <section className="block" id="contact"><div className="wrap"><h2>Let’s Build Something Meaningful.</h2><Social long /></div></section>
    <section className="block" id="recording"><div className="wrap"><h2>About me</h2>
      <video id="clip" controls playsInline preload="none" src="__FILM__" aria-label="My introduction with captions" style={{width:"100%",maxWidth:960,aspectRatio:"16/9"}} />
      <a className="text" href="#home">Back to top ↑</a>
    </div></section>
  </main>
</div>).replace("<b>+</b>", "<b>"+tenure()[0]+"+</b>");
`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  platform: "node",
  format: "cjs",
  packages: "external",
  bundle: true,
  write: false,
  jsx: "automatic",
});
// Only run the local, build-time React entry. The HTML itself needs no eval.
const serverModule = { exports: {} };
new Function("module", "exports", "require", reader.outputFiles[0].text)(
  serverModule,
  serverModule.exports,
  createRequire(import.meta.url),
);
execFileSync("ffmpeg", [
  "-loglevel",
  "error",
  "-i",
  "public/about-me.mp4",
  "-vf",
  "scale=960:540:flags=lanczos",
  "-threads",
  "5",
  "-c:v",
  "libx264",
  "-crf",
  "26",
  "-preset",
  "medium",
  "-pix_fmt",
  "yuv420p",
  "-c:a",
  "copy",
  "-movflags",
  "+faststart",
  "-y",
  ".next/offline-intro.mp4",
]);
const staticPage = serverModule.exports.markup
  .replaceAll(
    "/profile.webp",
    "data:image/webp;base64," + bytes("public/profile.webp"),
  )
  .replaceAll(
    "/resume.pdf",
    "data:application/pdf;base64," + bytes("public/resume.pdf"),
  )
  .replace(
    /<button[^>]*class="pill watch"[^>]*>(.*?)<\/button>/g,
    '<a class="pill watch" href="#recording">$1</a>',
  )
  .replace(/<button[^>]*>.*?<\/button>/g, "")
  .replace(
    "__FILM__",
    "data:video/mp4;base64," + bytes(".next/offline-intro.mp4"),
  );
const code = await build({
  stdin: {
    contents: `
import React from 'react'
import {createRoot} from 'react-dom/client'
import Site from './app/Site'
const pdf='data:application/pdf;base64,${bytes("public/resume.pdf")}'
const movie=document.getElementById('clip')?.getAttribute('src')||''
window.portfolioClip=movie
const root=createRoot(document.getElementById('root'))
function render(){
 let page=location.hash.startsWith('#/')?location.hash.slice(2):''
 root.render(<Site route={page} key={page}/>)
 setTimeout(()=>{let target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView();else window.scrollTo(0,0)},60)
}
window.addEventListener('hashchange',render)
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 const path=a?.getAttribute('href')
 if(!path?.startsWith('/'))return
 e.preventDefault()
 if(path==='/resume.pdf'){const dl=document.createElement('a');dl.href=pdf;dl.download='Sai-Chandu-Resume.pdf';dl.click();return}
 location.hash=path.startsWith('/#')?path.slice(1):path
 render()
})
render()
`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  define: { "process.env.NODE_ENV": '"production"' },
  bundle: true,
  write: false,
  minify: true,
  jsx: "automatic",
  plugins: [
    {
      name: "offline",
      setup(b) {
        b.onLoad({ filter: /app\/(Hero|Site|Chat|Intro)\.tsx$/ }, (x) => ({
          loader: "tsx",
          contents: fs
            .readFileSync(x.path, "utf8")
            .replace(
              "/profile.webp",
              "data:image/webp;base64," + bytes("public/profile.webp"),
            )
            .replace('src="/about-me.mp4"', "src={window.portfolioClip}")
            .replaceAll("fetch(", "Promise.reject(")
            .replace("Profile search · deterministic", "Offline profile search")
            .replace(
              "Message not confirmed. Please use the email link or retry later.",
              "Offline preview. Use the email link to send your message.",
            )
            .replace("Send Message", "Check message · offline")
            .replace(
              "Profile search · no model required",
              "Offline · local profile search",
            ),
        }));
      },
    },
  ],
});
fs.writeFileSync(
  "../Chandu-Portfolio.html",
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sai Chandu Kaligatla | Chandu.dev</title><style>' +
    css +
    '</style></head><body><div id="root">' +
    staticPage +
    "</div><script>" +
    code.outputFiles[0].text.replaceAll("</script", "<\\/script") +
    "</script></body></html>",
);
