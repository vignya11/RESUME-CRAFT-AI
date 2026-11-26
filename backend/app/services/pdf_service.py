from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate

ACCENTS = {"modern": "#1e3a8a", "minimal": "#111827", "technical": "#0f766e", "business": "#7c2d12"}
TEMPLATE_KEYS = set(ACCENTS)


def _e(value) -> str:
    return escape(str(value or "").strip())


def _join(parts, sep=" | ") -> str:
    return sep.join(_e(p) for p in parts if p and str(p).strip())


def _title(main, sub="", meta="") -> str:
    text = f"<b>{_e(main)}</b>"
    if sub:
        text += f" &mdash; <i>{_e(sub)}</i>"
    if meta:
        text += f" ({_e(meta)})"
    return text


def _split(text) -> list[str]:
    return [line.strip().lstrip("-").strip() for line in str(text or "").splitlines() if line.strip()]


def build_pdf(c: dict, template: str) -> bytes:
    accent = colors.HexColor(ACCENTS.get(template, ACCENTS["modern"]))
    base = getSampleStyleSheet()
    name_s = ParagraphStyle("name", parent=base["Normal"], fontName="Helvetica-Bold", fontSize=20, leading=24, textColor=accent)
    contact_s = ParagraphStyle("contact", parent=base["Normal"], fontSize=9, leading=12, textColor=colors.HexColor("#374151"))
    head_s = ParagraphStyle("head", parent=base["Normal"], fontName="Helvetica-Bold", fontSize=10.5, leading=14, textColor=accent, spaceBefore=9, spaceAfter=3)
    body_s = ParagraphStyle("body", parent=base["Normal"], fontName="Helvetica", fontSize=9.5, leading=13)

    p, e, car = c.get("personal", {}), c.get("education", {}), c.get("career", {})
    story = [Paragraph(_e(p.get("full_name")) or "Your Name", name_s)]
    story.append(Paragraph(_join([p.get("email"), p.get("phone"), p.get("location"), p.get("linkedin"), p.get("github"), p.get("portfolio")]), contact_s))
    story.append(HRFlowable(width="100%", thickness=1.2, color=accent, spaceBefore=4, spaceAfter=2))

    def section(title):
        story.append(Paragraph(title.upper(), head_s))

    def para(text):
        if text:
            story.append(Paragraph(_e(text), body_s))

    def bullets(items):
        for item in items:
            if item:
                story.append(Paragraph("&bull;&nbsp;&nbsp;" + _e(item), body_s))

    if car.get("objective"):
        section("Career Objective")
        para(car["objective"])
    if c.get("summary"):
        section("Professional Summary")
        para(c["summary"])
    edu_line = _join([e.get("degree"), e.get("department"), e.get("college"), e.get("year"), e.get("score")])
    if edu_line:
        section("Education")
        story.append(Paragraph(edu_line, body_s))
    if c.get("skills"):
        section("Skills")
        para(", ".join(c["skills"]))
    if c.get("projects"):
        section("Projects")
        for pr in c["projects"]:
            story.append(Paragraph(_title(pr.get("title"), pr.get("tech")), body_s))
            bullets(_split(pr.get("description")))
    if c.get("internships"):
        section("Internships")
        for it in c["internships"]:
            story.append(Paragraph(_title(it.get("role"), it.get("organization"), it.get("duration")), body_s))
            bullets(_split(it.get("description")))
    if c.get("certifications"):
        section("Certifications")
        bullets([_join([x.get("name"), x.get("issuer"), x.get("date")], " - ") for x in c["certifications"]])
    if c.get("achievements"):
        section("Achievements")
        bullets(c["achievements"])
    if c.get("languages"):
        section("Languages")
        para(", ".join(c["languages"]))

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=16 * mm, title=str(p.get("full_name") or "Resume"))
    doc.build(story)
    return buffer.getvalue()
