"""Run from the repository root with reportlab installed."""

from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor
import json

d = json.load(open("shared/profile.json"))
p = d["profile"]
c = Canvas("frontend/public/resume.pdf", pagesize=A4)
c.setTitle(p["name"] + " | Public resume")
navy = "#172645"
purple = "#5839aa"


def text(s, size=10.6, b=False, color=navy, space=5, indent=0):
    global y
    f = "Helvetica-Bold" if b else "Helvetica"
    c.setFillColor(HexColor(color))
    c.setFont(f, size)
    for line in simpleSplit(s, f, size, 499 - indent):
        c.drawString(48 + indent, y, line)
        y -= size * 1.36
    y -= space


def head(i):
    global y
    y = 788
    text(p["name"], 24, True, space=2)
    text(p["title"] + "    /    " + p["location"], 11, True, purple)
    x = 48
    for label, url in d["contact"].items():
        if label == "Email":
            label = url[7:]
        c.setFont("Helvetica", 10)
        c.drawString(x, y, label)
        width = c.stringWidth(label, "Helvetica", 10)
        c.linkURL(url, (x, y - 3, x + width, y + 11))
        x += width + 21
    y -= 32
    c.setStrokeColor(HexColor("#d7dbe8"))
    c.line(48, y + 16, 547, y + 16)
    c.line(48, 55, 547, 55)
    c.drawString(48, 37, "PUBLIC PROFILE     /     " + str(i) + " of 2")


def section(s):
    text(s, 14, True, purple, 8)


head(1)
section("Summary")
text(p["summary"], space=13)
section("Experience")
for e in d["experience"]:
    text(e["company"], 12, True, space=2)
    text(
        e["role"]
        + "   /   "
        + e["from"]
        + " to "
        + (e["to"] or "Present")
        + "   /   Hyderabad, India",
        10,
        True,
        purple,
    )
    for line in e["details"]:
        text("•   " + line, 10.4, indent=6)
    y -= 11
print(y)
assert y > 49
c.showPage()
head(2)
section("Technical skills")
for title, _, skills in d["skills"][:-1]:
    text(title + "  /  " + skills)
y -= 13
section("Personal projects")
for project in d["projects"][:2]:
    text(project["title"], 11.5, True)
    text(project["summary"] + " " + project["features"])
    text(project["tags"], 10, False, purple, 12)
section("Recognition")
for title, line in d["achievements"]:
    text(title + "  /  " + line)
y -= 12
section("Education")
text(d["education"]["institution"], 11.5, True)
text("   /   ".join(list(d["education"].values())[1:]))
print(y)
assert y > 49
c.save()
