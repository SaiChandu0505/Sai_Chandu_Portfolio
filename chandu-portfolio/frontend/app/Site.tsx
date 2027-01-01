"use client";
import Intro, { IntroButton } from "./Intro";
import { usePress } from "./usePress";
import { useState, useEffect, useRef } from "react";
import { MotionConfig } from "motion/react";
import { useScrollReveal } from "./useScrollReveal";
import {
  CodeXml,
  Sun,
  Moon,
  Menu,
  X,
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  Download,
  Database,
  Workflow,
  Cloud,
  TestTube,
  BrainCircuit,
  Boxes,
  Trophy,
  GraduationCap,
  Sparkles,
  ShoppingBag,
  KeyRound,
  Printer,
  Send,
  ChevronRight,
} from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import d from "../../shared/profile.json";
import Hero, { Social, DownloadCV, tenure, icons } from "./Hero";
import Chat, { Lab } from "./Chat";
const nav = [
  "Home",
  "About",
  "Experience",
  "Skills",
  "Projects",
  "AI Lab",
  "Contact",
];
const slug = (s: string) => s.toLowerCase().replace(" ", "-");
const date = (s: string) =>
  s
    ? new Date(s + "-01T12:00Z").toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Present";
const period = (e: (typeof d.experience)[number]) =>
  date(e.from) + " – " + date(e.to);
function Tags({ s }: { s: string }) {
  return (
    <div className="tags">
      {s.split(", ").map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
function Header({ name, title }: { name: string; title: string }) {
  return (
    <>
      <small>✧ &nbsp;{name}</small>
      <h2>{title}</h2>
    </>
  );
}
function About({ watch }: { watch: () => void }) {
  const [chapter, set] = useState(0),
    [time, clock] = useState("");
  useEffect(() => {
    let [y, m] = tenure();
    clock(y + "y " + m + "m");
  }, []);
  return (
    <>
      <div className="stats">
        {[
          [time, "In engineering"],
          [d.experience.length, "Employers"],
          ["Telecom & Finance", "Enterprise domains"],
          ["1st in Hyderabad", "ASCEND 2026 · Agentic AI"],
        ].map(([a, b]) => (
          <div key={b}>
            <strong>{a}</strong>
            {b}
          </div>
        ))}
      </div>
      <Header name="About me" title="My Engineering Journey" />
      <div className="about-line">
        <p>From Scalable Systems to Intelligent Solutions.</p>
        <IntroButton watch={watch} />
      </div>
      <div className="grid3 chapters">
        {d.journey.map((j, i) => {
          let I = icons[i];
          return (
            <button
              className="card"
              key={i}
              aria-pressed={chapter === i}
              onClick={() => set(i)}
            >
              <I />
              <h3>{j.title}</h3>
              <p>{j.summary}</p>
              <Tags s={j.tags} />
              <ChevronRight className="connector" />
            </button>
          );
        })}
      </div>
      <div className="note" aria-live="polite">
        {chapter < 2
          ? period(d.experience[1 - chapter]) +
            " · " +
            d.experience[1 - chapter].company
          : "Present · Exploring retrieval, orchestration and evaluation"}
        <p>
          {
            [
              "Working on telecom systems taught me to follow events across service boundaries.",
              "My work now connects customer screening interfaces to the services behind them.",
              "I’m experimenting with tools that let an assistant check answers against public records.",
            ][chapter]
          }
        </p>
      </div>
      <h3>Strong foundations. Continuous evolution.</h3>
      <p>
        I start with the problem, build for reliability and try new tools where
        they can remove repetitive work.
      </p>
    </>
  );
}
function Experience({ ask }: { ask: () => void }) {
  return (
    <>
      <Header name="Career" title="Professional Experience" />
      <div className="timeline">
        {d.experience.map((e) => (
          <article className="card" key={e.company}>
            <time>{period(e)}</time>
            <h3>{e.company}</h3>
            <b>{e.role}</b>
            <p>{e.domain} · Hyderabad, India</p>
            <p>{e.details[0]}</p>
            <details>
              <summary>Responsibilities</summary>
              <ul>
                {e.details.slice(1).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </details>
            <Tags s={e.tags} />
          </article>
        ))}
      </div>
      <button className="text" onClick={ask}>
        Ask about my experience <Sparkles size={18} />
      </button>
    </>
  );
}
function Skills() {
  let [filter, set] = useState("All");
  return (
    <>
      <Header name="Skills" title="Technical Expertise" />
      <div className="actions">
        {["All", "Professional", "Exploring"].map((x) => (
          <button
            className="pill"
            aria-pressed={x === filter}
            key={x}
            onClick={() => set(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="grid4">
        {d.skills.map(([name, desc, tags], i) => {
          const I = [
            icons[0],
            CodeXml,
            Database,
            Workflow,
            Cloud,
            TestTube,
            BrainCircuit,
            Boxes,
          ][i];
          return (
            (filter === "All" || (filter === "Exploring") === (i === 7)) && (
              <article className="card" key={name}>
                <I />
                <h3>{name}</h3>
                <p>{desc}</p>
                <Tags s={tags} />
              </article>
            )
          );
        })}
      </div>
    </>
  );
}
type Repo = {
  name: string;
  description: string;
  html_url: string;
  language: string;
  stargazers_count: number;
  updated_at: string;
};
function Git() {
  const [repos, set] = useState<Repo[]>([]);
  useEffect(() => {
    fetch("/api/v1/github")
      .then((r) => r.json())
      .then((x) => {
        if (Array.isArray(x)) set(x);
      })
      .catch(() => {});
  }, []);
  return (
    <div className="note">
      <h3>Coding activity</h3>
      <p>
        <a href={d.contact.GitHub}>GitHub ↗</a> &nbsp;{" "}
        <a href={d.contact.LeetCode}>LeetCode ↗</a>
      </p>
      {repos.map((r) => (
        <p key={r.name}>
          <a href={r.html_url}>{r.name} ↗</a> · {r.language} · ★{" "}
          {r.stargazers_count} · {r.updated_at.slice(0, 10)}
          <br />
          {r.description}
        </p>
      ))}
    </div>
  );
}
function Projects({ route, ask }: { route: string; ask: () => void }) {
  const [login, set] = useState(false);
  const p = d.projects.find((x) => route === "projects/" + x.slug);
  if (p)
    return (
      <>
        <a href="/projects">← All projects</a>
        <h2>{p.title}</h2>
        <p>{p.summary}</p>
        <Tags s={p.tags} />
        <div className="note">
          <h3>Design problem</h3>
          <p>{p.problem}</p>
          <h3>Functionality</h3>
          <p>{p.features}</p>
        </div>
        <h3>Conceptual architecture</h3>
        {p.login && (
          <button className="text" onClick={() => set(!login)}>
            Show {login ? "registration" : "login"} flow ⇄
          </button>
        )}
        <div className="flow">
          {(login && p.login ? p.login : p.flow).map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        {[
          ["Engineering decision", p.decision],
          ["Security consideration", p.security],
          ["Proposed enhancement", p.future],
        ].map(([k, v]) => (
          <div key={k}>
            <h3>{k}</h3>
            <p>{v}</p>
          </div>
        ))}
        <a className="btn" href={d.contact.GitHub}>
          GitHub profile ↗
        </a>
      </>
    );
  return (
    <>
      <Header name="Portfolio" title="Featured Projects" />
      <div className="grid3">
        {d.projects.map((p, i) => {
          let I = [ShoppingBag, KeyRound, Sparkles][i];
          return (
            <article className="card project" key={p.slug}>
              <a
                className="graphic"
                href={"/projects/" + p.slug}
                aria-label={p.title}
              >
                <I size={42} />
                <span>
                  {p.flow[0]} → {p.flow.at(-1)}
                </span>
              </a>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <Tags s={p.tags} />
              <div className="actions">
                <a href={"/projects/" + p.slug}>View case study →</a>
                <a href={d.contact.GitHub}>GitHub ↗</a>
              </div>
            </article>
          );
        })}
      </div>
      <button className="text" onClick={ask}>
        Ask about projects <Sparkles size={17} />
      </button>
      <Git />
    </>
  );
}
const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(180),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(0),
});
function Contact() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const [status, set] = useState("");
  return (
    <div className="split">
      <div>
        <Header name="Contact" title="Let’s Build Something Meaningful." />
        <p>
          I’m always interested in meaningful engineering conversations,
          emerging technologies and opportunities to collaborate.
        </p>
        <Social long />
      </div>
      <form
        className="card"
        noValidate
        onSubmit={handleSubmit(async (body) => {
          set("Saving…");
          try {
            let r = await fetch("/api/v1/contact", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(body),
            });
            if (r.status !== 201) throw Error();
            set("Your message was saved. Email delivery is not confirmed.");
            reset();
          } catch {
            set(
              "Message not confirmed. Please use the email link or retry later.",
            );
          }
        })}
      >
        {(["name", "email", "subject", "message"] as const).map((k) => (
          <label key={k}>
            {k[0].toUpperCase() + k.slice(1)}
            {k === "message" ? (
              <textarea {...register(k)} rows={5} maxLength={2000} />
            ) : (
              <input type={k === "email" ? "email" : "text"} {...register(k)} />
            )}
            {errors[k] && <span role="alert">{errors[k]?.message}</span>}
          </label>
        ))}
        <input {...register("website")} hidden autoComplete="off" />
        <button disabled={isSubmitting} className="btn primary">
          Send Message <Send size={17} />
        </button>
        <p role="status">{status}</p>
      </form>
    </div>
  );
}
function Resume() {
  return (
    <>
      <Header name="Résumé" title={d.profile.name} />
      <div className="actions">
        <DownloadCV />
        <button className="btn" onClick={() => print()}>
          <Printer /> Print
        </button>
      </div>
      <h3>{d.profile.title}</h3>
      <p>
        {d.profile.location} · {d.contact.Email.slice(7)}
      </p>
      <p>{d.profile.summary}</p>
      {d.experience.map((e) => (
        <article key={e.company}>
          <h3>
            {e.company} · {e.role}
          </h3>
          {period(e)}
          <ul>
            {e.details.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </article>
      ))}
      <h3>Skills</h3>
      {d.skills.slice(0, -1).map((s) => (
        <p key={s[0]}>
          {s[0]} — {s[2]}
        </p>
      ))}
      <h3>Projects</h3>
      {d.projects.slice(0, 2).map((p) => (
        <p key={p.slug}>
          {p.title} — {p.features}
        </p>
      ))}
      <h3>Recognition</h3>
      {d.achievements.map((a) => (
        <p key={a[0]}>{a.join(" · ")}</p>
      ))}
      <h3>Education</h3>
      <p>{Object.values(d.education).join(" · ")}</p>
    </>
  );
}
// App previews and private windows may deny access to browser storage.
let temporaryTheme = "dark";
function readTheme() {
  try {
    return window.localStorage.getItem("theme") ?? temporaryTheme;
  } catch {
    return temporaryTheme;
  }
}
function saveTheme(value: string) {
  temporaryTheme = value;
  try {
    window.localStorage.setItem("theme", value);
  } catch {
    // Keep the selected theme for this tab even when storage is blocked.
  }
}

export default function Site({ route }: { route: string }) {
  usePress();
  useScrollReveal(route);
  const [light, theme] = useState(false),
    [menu, toggle] = useState(false),
    [active, mark] = useState(route.split("/")[0] || "home"),
    [mode, change] = useState(""),
    [q, search] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  function open(m: string) {
    search("");
    change(m);
    dialog.current?.showModal();
  }
  const ask = () => open("chat");
  const watch = () => open("intro");
  useEffect(() => {
    theme(readTheme() === "light");
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("commands");
      }
    };
    const scroll = () => {
      if (!route)
        mark(
          Array.from(document.querySelectorAll("section"))
            .filter((n) => n.getBoundingClientRect().top <= 170)
            .at(-1)?.id || "home",
        );
    };
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    };
  }, [route]);
  const commands = [
    ...nav.map((n) => [n, "/#" + slug(n)]),
    ...d.projects.map((p) => [p.title, "/projects/" + p.slug]),
    ["Download Resume", d.resume],
    ["GitHub", d.contact.GitHub],
    ["LinkedIn", d.contact.LinkedIn],
  ];
  const sections: Record<string, React.ReactNode> = {
    about: <About watch={watch} />,
    experience: <Experience ask={ask} />,
    skills: <Skills />,
    projects: <Projects route={route} ask={ask} />,
    "ai-lab": (
      <>
        <Header
          name="AI Lab"
          title="Exploring the Future of Software Engineering"
        />
        <Lab />
        {!route && (
          <a className="btn" href="/ai-lab">
            Open AI Lab <ArrowUpRight />
          </a>
        )}
      </>
    ),
    achievements: (
      <>
        <Header name="Milestones" title="Achievements & Recognition" />
        <div className="grid3 awards">
          {d.achievements.map(([a, b], i) => (
            <article key={a} className="card">
              {i === 0 ? <Trophy /> : <Sparkles />}
              <h3>{a}</h3>
              <p>{b}</p>
            </article>
          ))}
        </div>
      </>
    ),
    education: (
      <>
        <Header name="Education" title={d.education.institution} />
        <GraduationCap />
        <h3>{d.education.degree}</h3>
        <p>{Object.values(d.education).slice(2).join(" · ")}</p>
        <p>
          My path from mechanical engineering to software began with backend
          development in 2022.
        </p>
        <a className="btn" href="/resume">
          Preview résumé <ArrowRight />
        </a>
      </>
    ),
    resume: <Resume />,
    contact: <Contact />,
  };
  return (
    <MotionConfig reducedMotion="user">
      <div className={light ? "site light" : "site"} id="top">
        <header>
          <div className="wrap bar">
            <a className="logo" href="/">
              <CodeXml />
              Chandu.dev
            </a>
            <nav className={menu ? "show" : ""}>
              {nav.map((n) => (
                <a
                  key={n}
                  aria-current={active === slug(n) ? "location" : undefined}
                  href={n === "AI Lab" ? "/ai-lab" : "/#" + slug(n)}
                  onClick={() => toggle(false)}
                >
                  {n}
                </a>
              ))}
            </nav>
            <button
              aria-label="Switch theme"
              onClick={() => {
                saveTheme(light ? "dark" : "light");
                theme(!light);
              }}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <a className="btn primary" href="/resume">
              Resume <Download size={16} />
            </a>
            <button
              className="mobile"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </header>
        <main>
          {!route && <Hero ask={ask} watch={watch} />}
          {Object.entries(sections).map(
            ([id, body]) =>
              (route ? route.split("/")[0] === id : id !== "resume") && (
                <section key={id} id={id} className="block">
                  <div className="wrap">{body}</div>
                </section>
              ),
          )}
        </main>
        <footer className="wrap">
          <span>
            © {new Date().getFullYear()} {d.profile.name}
          </span>
          <Social />
          <button onClick={() => open("commands")}>Commands ⌘ K</button>
          <a href="#top" aria-label="Back to top">
            <ArrowUp />
          </a>
        </footer>
        <button className="float" aria-label="Open Ask Chandu AI" onClick={ask}>
          <Sparkles />
        </button>
        <dialog
          ref={dialog}
          className={mode === "intro" ? "film-dialog" : undefined}
          aria-label={
            mode === "intro"
              ? "About me video"
              : mode === "chat"
                ? "Ask Chandu AI"
                : "Commands"
          }
          onClose={() => change("")}
        >
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {mode === "intro" ? (
            <Intro />
          ) : mode === "chat" ? (
            <Chat />
          ) : (
            mode === "commands" && (
              <div className="commands">
                <h3>Commands</h3>
                <input
                  aria-label="Search commands"
                  placeholder="Search…"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
                <button onClick={ask}>Ask Chandu AI</button>
                {commands
                  .filter(([n]) => n.toLowerCase().includes(q.toLowerCase()))
                  .map(([n, url]) => (
                    <a
                      key={n}
                      href={url}
                      download={url === d.resume}
                      onClick={() => dialog.current?.close()}
                    >
                      {n}
                    </a>
                  ))}
              </div>
            )
          )}
        </dialog>
      </div>
    </MotionConfig>
  );
}
