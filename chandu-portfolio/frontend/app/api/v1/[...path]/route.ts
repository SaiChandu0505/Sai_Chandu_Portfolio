import { NextRequest } from "next/server";
import spec from "../../../../../shared/search.json";
const count = new Map<string, number>();
let epoch = 0;
async function proxy(
  r: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join("/"),
    post = r.method === "POST",
    id = crypto.randomUUID();
  const error = (status: number) =>
    Response.json({ error: "Request unavailable", id }, { status });
  const allowed = [
    "profile",
    "experience",
    "skills",
    "projects",
    "achievements",
    "education",
    "github",
    "ai/status",
    "ai/suggestions",
    ...spec.rules.map((a) => "ai/tools/" + a[2]),
  ];
  if (
    post
      ? !["contact", "ai/chat"].includes(path)
      : !allowed.includes(path) && !/^projects\/[a-z-]{1,60}$/.test(path)
  )
    return error(404);
  if (post && r.headers.has("origin")) {
    try {
      if (new URL(r.headers.get("origin")!).host !== r.headers.get("host"))
        return error(403);
    } catch {
      return error(403);
    }
  }
  const now = Math.floor(Date.now() / 60000);
  if (now !== epoch) {
    epoch = now;
    count.clear();
  }
  const key =
    (process.env.TRUST_PROXY === "1" ? r.headers.get("x-real-ip") : "local") +
    ":" +
    path;
  const used = (count.get(key) || 0) + 1;
  if (used > (path === "contact" ? 5 : 40) || count.size > 10000)
    return error(429);
  count.set(key, used);
  let body: string | undefined;
  if (post) {
    if (!r.headers.get("content-type")?.startsWith("application/json"))
      return error(415);
    const size = Number(r.headers.get("content-length"));
    if (!size || size > 12500) return error(413);
    body = await r.text();
    if (body.length > 12500) return error(413);
  }
  const host = path.startsWith("ai/")
    ? process.env.AI_URL || "http://127.0.0.1:8000"
    : process.env.API_URL || "http://127.0.0.1:8080";
  try {
    const res = await fetch(host + "/api/v1/" + path, {
      body,
      method: r.method,
      headers: { "Content-Type": "application/json", "X-Request-ID": id },
      cache: "no-store",
      signal: AbortSignal.timeout(28000),
    });
    if (!res.ok) return error(res.status);
    return new Response(res.body, {
      status: res.status,
      headers: {
        "Content-Type":
          path === "ai/chat" ? "text/event-stream" : "application/json",
        "X-Request-ID": id,
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    return error(503);
  }
}
export { proxy as GET, proxy as POST };
