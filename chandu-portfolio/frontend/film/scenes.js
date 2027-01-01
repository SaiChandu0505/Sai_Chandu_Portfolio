const ctx = document
    .querySelector("canvas")
    .getContext("2d", { alpha: false, willReadFrequently: true }),
  { script, clip, profile } = movie;
const white = "#f5f6ff",
  lilac = "#ba93ff",
  cyan = "#5ee4f5",
  muted = "#b9c1db";
const pi = Math.PI,
  tau = 2 * pi,
  clamp = (x) => Math.min(1, Math.max(0, x));
const chapters = [
  [
    "About me",
    "Sai Chandu",
    "Kaligatla",
    profile.profile.title,
    "Hyderabad, India",
  ],
  [
    "Backend engineering",
    "Telecom",
    "services",
    "Tata Consultancy Services",
    "Java   /   Spring Boot   /   Kafka",
  ],
  [
    "Full-stack development",
    "From screen",
    "to service",
    "Ascendion Engineering",
    "React   /   REST APIs   /   AWS",
  ],
  [
    "Exploring agentic AI",
    "Intelligent",
    "automation",
    "AI-assisted engineering",
    "Claude   /   MCP servers   /   AI agents",
  ],
  [
    "Personal projects",
    "Explore",
    "my work",
    "E-commerce microservices   /   Authfy",
    "Ask Chandu AI about my journey",
  ],
  [
    "Let’s connect",
    "Thank you",
    "for visiting!",
    profile.profile.name,
    profile.contact.Email.slice(7),
  ],
];
function word(
  str,
  x,
  y,
  size,
  fill = white,
  weight = 650,
  font = "Display",
  align = "left",
) {
  ctx.font = weight + " " + size + "px " + font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}
function line(points, color, w = 2) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  points.slice(1).forEach((p) => ctx.lineTo(...p));
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke();
}
function circle(x, y, r, fill, stroke = "", w = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = w;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function box(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
function spot(x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "#160d3800");
  circle(x, y, r, g);
}
function portrait(t) {
  circle(0, 0, 201, "#5025977a", "#ae7ef980");
  for (let j = 0; j < 3; j++) {
    const r = 211 + 13 * j,
      a = t * 0.18 + j * 2.1;
    circle(0, 0, r, "transparent", "#bb94ff35", 1);
    circle(Math.cos(a) * r, Math.sin(a) * r, 4, j === 1 ? cyan : lilac);
  }
  ctx.save();
  ctx.translate(-216, -248);
  ctx.scale(0.365, 0.365);
  ctx.clip(new Path2D(clip));
  ctx.drawImage(document.querySelector("img"), 0, 0);
  ctx.restore();
}
function network(t, stage, accent) {
  const nodes =
    stage === 1
      ? ["Activation", "Billing", "Kafka"]
      : stage === 2
        ? ["React", "REST API", "MySQL"]
        : ["Tool", "Test", "Result"];
  for (let j = 0; j < 3; j++) {
    ctx.save();
    ctx.rotate(t * 0.14 + (j * pi) / 3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 221, 111, 0, 0, tau);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = accent + "55";
    ctx.stroke();
    const a = t * 0.62 + j * 2;
    circle(221 * Math.cos(a), 111 * Math.sin(a), 5, accent);
    ctx.restore();
  }
  for (let j = 0; j < 3; j++) {
    let angle = (j * tau) / 3 - pi / 2,
      x = Math.cos(angle) * 193,
      y = Math.sin(angle) * 173;
    line(
      [
        [0, 0],
        [x, y],
      ],
      accent + "90",
      2,
    );
    const f = (t * 0.48 + j * 0.33) % 1;
    circle(x * f, y * f, 5, white);
    box(x - 78, y - 28, 156, 56, 15, "#15162b", accent + "99");
    word(nodes[j], x, y + 8, 23, white, 600, "Display", "center");
  }
  circle(0, 0, 73, "#15162e", accent, 2);
  if (stage === 1) {
    for (const y of [-26, 5]) {
      box(-38, y, 76, 23, 5, "#242043", accent);
      circle(24, y + 11, 3, white);
    }
  } else if (stage === 2) {
    for (let j = 0; j < 3; j++) {
      const y = 32 - 21 * j;
      line(
        [
          [-40, y - 9],
          [0, y + 11],
          [40, y - 9],
        ],
        accent,
        4,
      );
    }
    line(
      [
        [-40, -19],
        [0, -39],
        [40, -19],
      ],
      accent,
      4,
    );
  } else {
    for (const [x, y, r] of [
      [-7, 3, 38],
      [30, -30, 12],
      [30, 28, 8],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.12 * Math.sin(t * 1.2));
      ctx.beginPath();
      ctx.moveTo(0, -r);
      for (let m = 0; m < 4; m++) {
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.rotate(pi / 2);
      }
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();
    }
  }
}
function chatIcon(t) {
  for (let k = 0; k < 3; k++) {
    circle(
      0,
      0,
      162 + 28 * k + Math.sin(t + k) * 4,
      "transparent",
      "#8c7ce763",
      1.4,
    );
    for (const d of [0, pi]) {
      const a = 0.37 * t + k * 2.47 + d,
        r = 162 + 28 * k + Math.sin(t + k) * 4;
      circle(r * Math.cos(a), r * Math.sin(a), 5, k === 0 ? lilac : cyan);
    }
  }
  ctx.save();
  ctx.translate(0, Math.cos(t * 1.65) * 6);
  box(-132, -98, 264, 184, 48, "#241c46", lilac);
  ctx.beginPath();
  ctx.moveTo(-76, 84);
  ctx.lineTo(-76, 128);
  ctx.lineTo(-20, 84);
  ctx.fillStyle = "#241c46";
  ctx.fill();
  ctx.strokeStyle = lilac;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let j = 0; j < 3; j++)
    circle(
      -59 + j * 59,
      -3 + Math.sin(3.8 * t - j) * 8,
      14,
      j === 1 ? cyan : lilac,
    );
  ctx.restore();
}
function draw(t) {
  const i = script.starts.findLastIndex((x) => x <= t),
    u = t - script.starts[i],
    remaining = (script.starts[i + 1] ?? script.duration) - t,
    c = chapters[i],
    accent = [lilac, lilac, cyan, lilac, cyan, lilac][i];
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.fillStyle = "#090b17";
  ctx.fillRect(0, 0, 1280, 720);
  spot(987, 296, 640, "#382270bb");
  spot(210, 623, 505, "#16265b66");
  for (let y = 32; y < 554; y += 34)
    for (let x = 634; x < 1280; x += 34) circle(x, y, 1, "#c2a5ff35");
  word("</>", 74, 66, 32, lilac, 700);
  word("Chandu.dev", 143, 66, 30);
  for (let k = 0; k < 6; k++)
    box(935 + k * 45, 50, 36, 5, 3, k <= i ? accent : "#46415d");
  ctx.save();
  ctx.globalAlpha =
    clamp(i === 0 ? 1 : u / 0.38) * clamp(i === 5 ? 1 : remaining / 0.38);
  ctx.translate(0, 24 * (1 - clamp(u / 0.85)) ** 3);
  ctx.fillStyle = accent;
  ctx.fillRect(78, 157, 40, 3);
  word(c[0].toUpperCase(), 133, 166, 22, accent, 660, "Body");
  word(c[1], 72, 282, 86, white, 700);
  word(c[2], 72, 373, 86, accent, 700);
  word(c[3], 78, 451, 32, white, 575);
  word(c[4], 78, 500, 26, muted, 480, "Body");
  ctx.translate(960, 316);
  spot(0, 0, 309, accent + "33");
  if (i === 0 || i === 5) portrait(t);
  else if (i === 4) chatIcon(t);
  else network(t, i, accent);
  ctx.restore();
  const fade = ctx.createLinearGradient(0, 475, 0, 590);
  fade.addColorStop(0, "#090b1700");
  fade.addColorStop(1, "#090b17");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 475, 1280, 245);
  for (let k = 0; k < 11; k++) {
    ctx.beginPath();
    for (let x = 0; x < 1282; x += 4) {
      const y =
        558 +
        13 * Math.sin(t * 0.65 + x * 0.007 + k * 0.22) +
        8 * Math.cos(x * 0.011 - t * 0.53) +
        k * 2;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#a175ff" + (k === 0 ? "ba" : "40");
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  const cue = script.cues.find(([start, end]) => t >= start && t < end);
  if (cue) {
    word(cue[2], 640, cue[3] ? 634 : 654, 34, white, 540, "Body", "center");
    if (cue[3]) word(cue[3], 640, 678, 34, white, 540, "Body", "center");
  }
}
window.draw = draw;
