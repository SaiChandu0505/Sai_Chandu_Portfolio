import { IntroButton } from "./Intro";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Download,
  Mail,
  Server,
  Layers,
  BrainCircuit,
  Sparkles,
  Phone,
} from "lucide-react";
import d from "../../shared/profile.json";
export const icons = [Server, Layers, BrainCircuit];
export function Social({ long = false }) {
  return (
    <div className={long ? "links" : "social"}>
      {Object.entries(d.contact).map(([key, url], i) => (
        <a key={key} href={url} aria-label={key} title={key}>
          {
            [
              <strong key="l" style={{ fontSize: 21 }}>
                in
              </strong>,
              <svg key="g" width="21" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1a11 11 0 0 0-3.5 21.44c.55.1.75-.24.75-.53v-2.1c-3.05.67-3.7-1.3-3.7-1.3-.5-1.26-1.22-1.6-1.22-1.6-1-.69.08-.67.08-.67 1.1.08 1.68 1.14 1.68 1.14.98 1.7 2.58 1.2 3.2.92.1-.72.38-1.2.69-1.48-2.44-.28-5-1.22-5-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.48-1.39.11-2.9 0 0 .92-.29 3.03 1.13a10 10 0 0 1 5.5 0c2.1-1.42 3.02-1.13 3.02-1.13.6 1.51.23 2.62.12 2.9.71.77 1.13 1.75 1.13 2.95 0 4.23-2.57 5.15-5.02 5.43.4.35.75 1.02.75 2.06v3.04c0 .3.2.64.76.53A11 11 0 0 0 12 1" />
              </svg>,
              <svg
                key="c"
                width="21"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              >
                <path d="M16 2 4 14q-2 2 0 4l3 3q1 1 3 1h5l4-4M8 10l3-3q3-2 5 0l3 3m-8 5h11" />
              </svg>,
              <Mail key="m" size={21} />,
            ][i] ?? (key === "Phone" ? <Phone key="p" size={21} /> : null)
          }
          {long && (key === "Email" ? url.slice(7) : key === "Phone" ? url.slice(4) : key)}
        </a>
      ))}
    </div>
  );
}
export function tenure() {
  let now = new Date(),
    start = d.experience.at(-1)!.from.split("-").map(Number);
  const months =
    (now.getFullYear() - start[0]) * 12 + now.getMonth() + 1 - start[1];
  return [Math.floor(months / 12), months % 12];
}
function Wave() {
  let ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d")!,
      motion = matchMedia("(prefers-reduced-motion:reduce)");
    // Precompute the two wave components. Each frame needs only two trig calls.
    const rows = Array.from({ length: 32 }, (_, r) => {
      const dots = [];
      for (let x = 0; x < el.width; x += 7) {
        const v = x / el.width,
          a = v * 14 + r * 0.07,
          b = v * 22 - r * 0.09;
        dots.push([
          x,
          el.height * (0.74 + 0.006 * r - 0.46 * v ** 6),
          el.height * (0.13 * Math.sin(a) + 0.065 * Math.sin(b)),
          el.height * (0.13 * Math.cos(a) + 0.065 * Math.cos(b)),
        ]);
      }
      return {
        dots,
        fill:
          "rgba(" +
          (170 + r * 2) +
          "," +
          (100 + r * 2) +
          ",255," +
          (0.22 + 0.45 * Math.cos(r * 0.21) ** 4) +
          ")",
      };
    });
    let frame = 0,
      phase = 0,
      last = 0,
      visible = false;
    function draw(now: number) {
      if (last) phase += Math.min(now - last, 50) * 0.00029;
      last = now;
      const cos = Math.cos(phase),
        sin = Math.sin(phase);
      ctx.clearRect(0, 0, el.width, el.height);
      for (const row of rows) {
        ctx.fillStyle = row.fill;
        ctx.beginPath();
        for (const [x, base, a, b] of row.dots)
          ctx.rect(x, base + a * cos + b * sin, 2.3, 2.3);
        ctx.fill();
      }
      if (visible && !motion.matches && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) draw(performance.now());
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return <canvas ref={ref} width="2000" height="340" aria-hidden="true" />;
}
export function DownloadCV() {
  return (
    <a className="btn" download href={d.resume}>
      Download Resume <Download size={18} />
    </a>
  );
}
export default function Hero({
  ask,
  watch,
}: {
  ask: () => void;
  watch: () => void;
}) {
  const [years, set] = useState<number>();
  useEffect(() => set(tenure()[0]), []);
  return (
    <section id="home" className="hero">
      <div className="wrap stage">
        <div className="intro">
          <div className="hello">
            Hello, I’m <IntroButton watch={watch} />
          </div>
          {"availability" in d.profile && (
            <small>{String(d.profile.availability)}</small>
          )}
          <h1>
            {d.profile.name.split(" ").slice(0, 2).join(" ")}
            <br />
            {d.profile.name.split(" ")[2]}
          </h1>
          <h2>{d.profile.title}</h2>
          <div className="identity">
            Backend Engineering <em>·</em> Full-Stack Development <em>·</em>{" "}
            Agentic AI
          </div>
          <p className="line">
            Engineering Scalable Systems.
            <br />
            Exploring Intelligent Possibilities.
          </p>
          <p className="bio">{d.profile.summary}</p>
          <div className="actions">
            <a className="btn primary" href="#projects">
              Explore My Work <ArrowRight size={18} />
            </a>
            <DownloadCV />
          </div>
          <div className="actions">
            <Social />
            <button className="text" onClick={ask}>
              <Sparkles size={17} />
              Ask Chandu AI
            </button>
          </div>
        </div>
        <div className="art">
          <div className="halo" />
          <svg
            className="portrait"
            viewBox="90 140 1070 1172"
            role="img"
            aria-label={d.profile.name + " in a black suit"}
          >
            <defs>
              <clipPath id="cut">
                <path d="M124 1312L137 1102 Q126 1069 139 1028 L145 907 Q134 812 172 791 Q214 764 440 660 L484 600 477 533 Q443 543 437 501 Q425 452 440 420 L422 363 Q408 260 493 201 Q550 157 631 169 Q705 174 758 230 Q817 312 771 348 L766 411 Q783 487 779 514 Q784 561 737 628 L754 659 Q883 715 993 746 Q1038 752 1047 836 Q1074 923 1097 1049 L1110 1166 Q1150 1210 1124 1245 L1136 1312Z" />
              </clipPath>
            </defs>
            <image
              href="/profile.webp"
              width="1199"
              height="1312"
              clipPath="url(#cut)"
            />
          </svg>
          <div className="badge">
            <b>{years}+</b>Years of
            <br />
            Experience
          </div>
          <div className="progression">
            {d.journey.map((j, i) => {
              const I = icons[i];
              return (
                <a href="#about" key={i}>
                  <i>
                    <I size={17} />
                  </i>
                  {j.title}
                </a>
              );
            })}
          </div>
        </div>
      </div>
      <Wave />
    </section>
  );
}
