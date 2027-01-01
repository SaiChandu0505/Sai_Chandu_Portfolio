import { Button } from "./ui/button";
import { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import {
  Sparkles,
  Send,
  Trash2,
  Copy,
  ThumbsUp,
  RotateCcw,
  Square,
} from "lucide-react";
import d from "../../shared/profile.json";
import spec from "../../shared/search.json";
type Trace = {
  source: string;
  tool: string;
  chunks: string[];
  mode: string;
  ms: number;
};
type Msg = { q: string; a: string; source?: string };
function offline(q: string) {
  const k = new RegExp(spec.deny, "i").test(q)
    ? ""
    : spec.rules.find(([r]) => new RegExp(r, "i").test(q))?.[1] || "";
  const info: Record<string, string> = {
    profile:
      d.profile.name +
      " · " +
      d.profile.title +
      " · " +
      d.profile.location +
      "\n\n" +
      d.profile.summary,
    journey: d.journey.map((j) => j.title + " — " + j.summary).join("\n\n"),
    experience: d.experience
      .map(
        (e) =>
          e.company +
          " · " +
          e.role +
          " · " +
          e.from +
          " – " +
          (e.to || "Present") +
          "\n\n" +
          e.details.join(" "),
      )
      .join("\n\n"),
    skills: d.skills
      .filter((s) => !/aws/i.test(q) || s[2].includes("AWS"))
      .map((s) => s[0] + ": " + s[2])
      .join("\n\n"),
    education: Object.values(d.education).join(" · "),
    achievements: d.achievements.map((a) => a.join(" — ")).join("\n\n"),
    projects: d.projects
      .filter((p) => !/authfy/i.test(q) || p.slug === "authfy")
      .map((p) => p.title + " — " + p.summary + " " + p.features)
      .join("\n\n"),
    resume: "[Download the public résumé](/resume.pdf)",
    contact: d.contact.Email.slice(7) + " · [Contact page](/contact)",
  };
  return { q, a: info[k] || spec.fallback, source: k };
}
export default function Chat({ trace }: { trace?: (x: Trace) => void }) {
  const [list, set] = useState<Msg[]>([]),
    [q, input] = useState(""),
    [busy, wait] = useState(false),
    [status, show] = useState("Profile search · no model required"),
    [feedback, mark] = useState("");
  const abort = useRef<AbortController | null>(null),
    log = useRef<HTMLDivElement>(null);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [list]);
  async function send(query: string) {
    query = query.trim();
    if (!query || busy) return;
    input("");
    wait(true);
    mark("");
    let m: Msg = { q: query, a: "" };
    const render = () => set([...list, { ...m }]);
    render();
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      let res = await fetch("/api/v1/ai/chat", {
        method: "POST",
        body: JSON.stringify({ question: query }),
        headers: { "content-type": "application/json" },
        signal: ctrl.signal,
      });
      if (res.status === 429) {
        m.a = "Request limit reached. Please try again later.";
        return;
      }
      if (!res.ok || !res.body) throw Error();
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      while (true) {
        let { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let parts = buf.split("\n\n");
        buf = parts.pop()!;
        for (let part of parts) {
          if (!part.startsWith("data:")) continue;
          const x = JSON.parse(part.slice(5));
          if (x.trace) {
            trace?.(x.trace);
            show(x.trace.mode);
            m.source = x.trace.source;
          }
          if (x.text) {
            m.a += x.text;
            render();
          }
        }
      }
      if (!m.a) throw Error();
    } catch {
      if (ctrl.signal.aborted) m.a += " (Stopped)";
      else {
        m = offline(query);
        show("Offline · local profile search");
        trace?.({
          source: m.source || "",
          chunks: [m.a],
          mode: "Offline profile search",
          ms: 0,
          tool: "",
        });
      }
    } finally {
      render();
      wait(false);
    }
  }
  return (
    <div className="card chat">
      <div className="row">
        <h3>
          <Sparkles /> Ask Chandu AI
        </h3>
        <button
          aria-label="Clear conversation"
          disabled={busy}
          onClick={() => {
            set([]);
            mark("");
          }}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <small>{status}</small>
      <div className="log" ref={log} role="log">
        <p>
          I’m an AI assistant for {d.profile.name}. I quote his public
          professional profile. In search mode I return matching passages.
        </p>
        {list.map((m, i) => (
          <div key={i}>
            <div className="bubble visitor">{m.q}</div>
            <div className="bubble">
              <Sparkles size={16} />
              {m.a ? <Markdown skipHtml>{m.a}</Markdown> : "Searching…"}
              {m.source && (
                <a
                  href={
                    "/" +
                    (["profile", "journey"].includes(m.source)
                      ? "about"
                      : m.source)
                  }
                >
                  Source · {m.source} ↗
                </a>
              )}
              <div className="actions">
                <button
                  aria-label="Copy response"
                  onClick={() =>
                    navigator.clipboard?.writeText(m.a).then(
                      () => mark("Copied"),
                      () => mark("Select the text to copy"),
                    )
                  }
                >
                  <Copy size={15} />
                </button>
                <button
                  aria-label="Helpful"
                  onClick={() => mark("Marked helpful in this session")}
                >
                  <ThumbsUp size={15} />
                </button>
                <button
                  aria-label="Retry"
                  disabled={busy}
                  onClick={() => send(m.q)}
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <span role="status">{feedback}</span>
      <div className="suggest">
        {spec.questions.map((x) => (
          <button
            className="pill"
            key={x}
            disabled={busy}
            onClick={() => send(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          send(q);
        }}
      >
        <input
          aria-label="Question"
          placeholder="Ask about my work, skills or projects…"
          value={q}
          maxLength={400}
          onChange={(e) => input(e.target.value)}
        />
        {busy ? (
          <button
            key="stop"
            type="button"
            aria-label="Stop"
            onClick={() => abort.current?.abort()}
          >
            <Square />
          </button>
        ) : (
          <button key="send" className="primary btn" aria-label="Send">
            <Send size={18} />
          </button>
        )}
      </form>
    </div>
  );
}
const architecture = [
  ["Next.js", "Renders the portfolio and proxies same-origin requests."],
  [
    "Spring Boot",
    "Validates and stores contact messages and caches public GitHub activity.",
  ],
  ["FastAPI", "Runs the LangGraph workflow and streams source-linked answers."],
  [
    "MCP",
    "The Model Context Protocol connects a client to a fixed set of read-only tools.",
  ],
  [
    "PostgreSQL",
    "Separate schemas hold contact submissions and approved retrieval passages.",
  ],
];
export function Lab() {
  const [trace, set] = useState<Trace>(),
    [panel, select] = useState(0),
    [tool, choose] = useState(spec.rules[0][2]),
    [out, result] = useState(""),
    [part, pick] = useState(0);
  return (
    <>
      <div className="split lab">
        <Chat trace={set} />
        <div className="card">
          <div className="actions">
            {["Workflow", "Retrieval", "MCP tools", "Architecture"].map(
              (n, i) => (
                <button
                  key={n}
                  className="pill"
                  aria-pressed={panel === i}
                  onClick={() => select(i)}
                >
                  {n}
                </button>
              ),
            )}
          </div>
          {panel === 0 && (
            <>
              <h3>Agent workflow</h3>
              <p>
                {trace
                  ? trace.mode + " · " + trace.ms + " ms"
                  : "Illustrative path · ask a question for results"}
              </p>
              {[
                "Validate query",
                "Classify intent",
                trace
                  ? "Source · " + (trace.source || "No match")
                  : "Retrieve public passages",
                trace ? trace.tool || "No tool used" : "Optional MCP lookup",
                "Return grounded answer",
              ].map((x, i) => (
                <div key={i} className="step">
                  0{i + 1} &nbsp; {x}
                </div>
              ))}
            </>
          )}
          {panel === 1 && (
            <>
              <h3>Retrieved passages</h3>
              <p>
                {trace?.source ||
                  "Ask about a public topic to see matching evidence."}
              </p>
              {trace?.chunks.map((s, i) => (
                <p className="step" key={i}>
                  {s}
                </p>
              ))}
            </>
          )}
          {panel === 2 && (
            <>
              <h3>Read-only tools</h3>
              <select
                aria-label="Tool"
                value={tool}
                onChange={(e) => choose(e.target.value)}
              >
                {spec.rules.map((r) => (
                  <option key={r[2]}>{r[2]}</option>
                ))}
              </select>
              <Button
                className="btn h-auto"
                onClick={async () => {
                  result("Running…");
                  try {
                    let r = await fetch("/api/v1/ai/tools/" + tool);
                    if (!r.ok) throw Error();
                    result((await r.json()).passages.join("\n\n"));
                  } catch {
                    result("MCP service unavailable.");
                  }
                }}
              >
                Run tool {tool.endsWith("details") ? "· Authfy" : ""}
              </Button>
              <pre>{out}</pre>
            </>
          )}
          {panel === 3 && (
            <>
              <h3>System architecture</h3>
              {architecture.map(([name], i) => (
                <button
                  key={i}
                  className="step"
                  aria-pressed={part === i}
                  onClick={() => pick(i)}
                >
                  {name}
                </button>
              ))}
              <p>{architecture[part][1]}</p>
            </>
          )}
        </div>
      </div>
      <details>
        <summary>Engineering notes</summary>
        <p>
          Agentic workflows choose a next step based on a task. Here, a fixed
          route can call one read-only MCP tool. Retrieval-augmented generation
          (RAG) supplies relevant passages before a model answers. This
          experiment restricts the model to selecting passage IDs, so visitors
          can check each statement. The same approach can help developers find
          test instructions without handing over control of a production system.
        </p>
      </details>
    </>
  );
}
