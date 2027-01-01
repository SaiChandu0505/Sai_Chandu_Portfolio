"""Explicit pre-build opt-in. Run only in a separate public release copy."""

import json, os
from pathlib import Path

root = Path(__file__).resolve().parent
v = json.loads((root / "visibility.json").read_text())
p = root / "profile.json"
s = root / "search.json"
data = json.loads(p.read_text())
rules = json.loads(s.read_text())
if v["publishPhone"]:
    import re

    phone = os.environ["APPROVED_PHONE"]
    if not re.fullmatch(r"\+[1-9][0-9]{7,14}", phone):
        raise ValueError("Use international format")
    data["contact"]["Phone"] = "tel:" + phone
    rules["deny"] = rules["deny"].replace("|phone|mobile", "")
    rules["rules"][1][0] += "|phone|mobile"
if v["publishClientDetails"]:
    rules["deny"] = rules["deny"].replace("|client", "")
    for i, e in enumerate(data["experience"]):
        detail = os.environ["APPROVED_ASSIGNMENT_" + str(i)]
        e["details"][0] += " Client assignment: " + detail
    rules["rules"][-2][0] += "|client"
if v["publishAvailability"]:
    data["profile"]["availability"] = "Available for opportunities"
if any(v.values()):
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2))
    s.write_text(json.dumps(rules, ensure_ascii=False, indent=2))
