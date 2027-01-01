"""Run against an isolated Compose test deployment only. Submits a test message."""

import json, os
from urllib.request import Request, urlopen
from urllib.error import HTTPError

base = "http://127.0.0.1:3000/api/v1/"


def request(path, body=None, status=200):
    r = Request(
        base + path,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type": "application/json"},
    )
    try:
        with urlopen(r, timeout=30) as res:
            assert res.status == status
            return res.read().decode()
    except HTTPError as e:
        if e.code != status:
            raise


assert os.getenv("ISOLATED_TEST") == "yes"
for route in [
    "profile",
    "experience",
    "projects",
    "projects/authfy",
    "projects/ecommerce-microservices",
    "projects/ai-portfolio",
    "skills",
    "achievements",
    "education",
    "ai/status",
    "ai/suggestions",
    "ai/tools/get_projects",
]:
    assert json.loads(request(route))
request("projects/missing", status=404)
request("ai/tools/unknown", status=404)
request("contact", {}, 400)
message = dict(
    name="Test visitor",
    email="test@example.org",
    subject="Integration",
    message="Temporary message from an isolated test",
    website="",
)
request("contact", dict(message, website="spam"), 400)
assert json.loads(request("contact", message, 201)) == {"status": "stored"}
stream = request("ai/chat", {"question": "Describe Authfy"})
assert "get_project_details" in stream and "JWT" in stream
print("System checks passed")
