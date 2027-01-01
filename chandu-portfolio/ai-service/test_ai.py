import pytest, asyncio, json, os
from fastapi.testclient import TestClient
import app, knowledge
from pathlib import Path


@pytest.fixture(scope="module")
def http():
    with TestClient(app.app) as c:
        yield c


@pytest.mark.parametrize(
    "q,src,expected",
    [line.split("\t") for line in Path("eval.tsv").read_text().splitlines()],
)
def test_eval(http, q, src, expected):
    r = http.post("/api/v1/ai/chat", json={"question": q})
    assert r.status_code == 200
    events = [json.loads(t[6:]) for t in r.text.strip().split("\n\n")]
    trace = events[0]["trace"]
    assert (trace["source"] or "-") == src
    answer = "".join(e["text"] for e in events[1:])
    assert expected in answer
    if src != "-":
        assert trace["tool"] == knowledge.intent(q)[1]
        assert all(t in knowledge.passages(src) for t in answer.split("\n\n"))
    else:
        assert not trace["tool"]


def test_mcp(http):
    for tool in knowledge.tools:
        assert http.get("/api/v1/ai/tools/" + tool).json()["passages"]
    assert http.get("/api/v1/ai/tools/exec").status_code == 404


def test_guard(http, monkeypatch):
    assert http.post("/api/v1/ai/chat", json={"question": " "}).status_code == 422
    monkeypatch.setenv("AI_PER_MINUTE", "0")
    assert http.post("/api/v1/ai/chat", json={"question": "Hello"}).status_code == 429


def test_mock(monkeypatch):
    monkeypatch.delenv("LLM_MODEL", raising=False)
    assert not app.enabled()
    monkeypatch.setattr(app, "enabled", lambda: True)
    monkeypatch.setattr(app, "budget", lambda: True)
    monkeypatch.setattr(app, "choose", lambda q, i: [1])
    s = dict(
        q="awards",
        src="achievements",
        mode="local",
        evidence=knowledge.passages("achievements"),
    )
    assert app.generate(s)["answer"] == s["evidence"][1]
    monkeypatch.setattr(app, "choose", lambda q, i: [-1, 999])
    assert app.generate(s)["mode"] == "local"


@pytest.mark.skipif(
    not os.getenv("AI_DATABASE_URL") or os.getenv("TEST_DATABASE") != "1",
    reason="isolated test database required",
)
def test_ingest(monkeypatch):
    monkeypatch.setattr(knowledge, "embed", lambda lines: ["[1,0,0]"] * len(lines))
    assert knowledge.ingest() == knowledge.ingest()
    assert knowledge.retrieve("AWS", "skills", 1)[0].startswith("Cloud")
