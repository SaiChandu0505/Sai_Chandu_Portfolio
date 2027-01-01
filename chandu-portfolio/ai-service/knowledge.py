import json, re, os, hashlib
from pathlib import Path
from typing import Literal
from pydantic import BaseModel, Field

here = Path(__file__).resolve().parent
shared = here.parent / "shared"
d, spec = [
    json.loads((shared / (name + ".json")).read_text())
    for name in ("profile", "search")
]
tools = {tool: section for _, section, tool in spec["rules"]}


class Result(BaseModel):
    section: str
    passages: list[str]


def passages(section, slug=None):
    item = d[section]
    if section == "profile":
        return [" · ".join(item.values())]
    if section == "journey":
        return [a["title"] + " — " + a["summary"] for a in item]
    if section == "experience":
        return [
            f"{x['company']} · {x['role']} · {x['from']} to {x['to'] or 'Present'}. {s}"
            for x in item
            for s in x["details"]
        ]
    if section == "skills":
        return [a + " — " + c for a, b, c in item]
    if section == "projects":
        return [
            x["title"] + " — " + x["summary"] + " " + x["features"] + " " + x["tags"]
            for x in item
            if not slug or x["slug"] == slug
        ]
    if section == "achievements":
        return [" — ".join(a) for a in item]
    if section == "contact":
        return [f"[{k}]({v})" if k != "Email" else v[7:] for k, v in item.items()]
    if section == "resume":
        return [f"[Download the public résumé]({item})"]
    return [" · ".join(item.values())]


def intent(q):
    if not re.search(spec["deny"], q, re.I):
        for pattern, src, tool in spec["rules"]:
            if re.search(pattern, q, re.I):
                return src, tool
    return "", ""


def rank(q, items, k=3):
    terms = lambda t: (
        set(re.findall("[a-z0-9]+", t.lower()))
        - set(
            "what is a my his he and the in to with did has of on how who can have does about chandu".split()
        )
    )
    return sorted(items, key=lambda t: -len(terms(q) & terms(t)))[:k]


def digest(t):
    return hashlib.sha256(t.encode()).hexdigest()


def chunks():
    for key in sorted(set(tools.values())):
        for line in passages(key):
            yield key, line


def embed(lines):
    if os.getenv("EMBEDDING_PROVIDER") != "openai":
        return [None] * len(lines)
    from openai import OpenAI

    client = OpenAI(api_key=os.environ["OPENAI_API_KEY"], timeout=5, max_retries=0)
    return [
        str(r.embedding)
        for r in client.embeddings.create(
            input=lines, model=os.environ["EMBEDDING_MODEL"]
        ).data
    ]


def db():
    import psycopg

    return psycopg.connect(
        os.environ["AI_DATABASE_URL"],
        connect_timeout=3,
        options="-c statement_timeout=4000",
    )


def ingest(pdf=False):
    rows = list(chunks())
    if pdf:
        from pypdf import PdfReader

        # Only the generated public PDF. Accept matched canonical passages only.
        txt = " ".join(
            " ".join(
                p.extract_text()
                for p in PdfReader(here.parent / "frontend/public/resume.pdf").pages
            ).split()
        )
        if d["profile"]["name"] not in txt:
            raise ValueError("Unexpected document")
        rows.extend(("resume", v) for s, v in rows.copy() if v in txt)
    rows = list(dict.fromkeys(rows))
    vecs = embed([v for _, v in rows])
    with db() as c:
        c.execute((here / "schema.sql").read_text())
        c.execute("delete from ai.chunk")
        with c.cursor() as cur:
            cur.executemany(
                "insert into ai.chunk values (%s,%s,%s,%s::vector)",
                [(s, digest(v), v, vec) for (s, v), vec in zip(rows, vecs)],
            )
    return len(rows)


def retrieve(q, src, k):
    items = passages(src)
    if not os.getenv("AI_DATABASE_URL"):
        return rank(q, items, k)
    vector = embed([q])[0]
    with db() as c:
        rows = c.execute(
            """select body from ai.chunk where section=%s
        order by embedding <=> %s::vector nulls last, ts_rank(to_tsvector('english',body),plainto_tsquery('english',%s)) desc limit %s""",
            (src, vector, q, k),
        ).fetchall()
    matches = [v for (v,) in rows if v in items]
    return list(dict.fromkeys(matches + rank(q, items, k)))[:k]


if __name__ == "__main__":
    import sys

    print(ingest("--resume" in sys.argv), "approved passages")
