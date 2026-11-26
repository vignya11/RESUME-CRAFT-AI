from collections import defaultdict

import httpx

from app.config import AI_PROVIDER, OLLAMA_MODEL, OLLAMA_URL

RULES = (
    "Use ONLY the facts provided. Do not invent degrees, employers, projects, certifications, "
    "numbers or achievements. Output only the final text, with no preamble."
)

TASKS = {
    "objective": "Write a 2-3 sentence career objective for a {experience_level} {degree} graduate "
    "in {department} targeting the role of {target_role}. Facts: {facts}. " + RULES,
    "summary": "Write a 3-4 sentence professional summary for a {experience_level} candidate "
    "targeting {target_role}. Facts: {facts}. " + RULES,
    "skills": "Suggest up to 10 relevant skills for a {department} candidate targeting {target_role}. "
    "Do not repeat these existing skills: {facts}. Output a comma-separated list only.",
    "project": "Rewrite this project description as 2-3 concise ATS-friendly bullet points, each "
    "starting with '- '. Project details: {facts}. " + RULES,
}


def _unavailable(reason: str) -> dict:
    return {
        "available": False,
        "text": "",
        "message": f"{reason} Start Ollama (ollama serve) and run 'ollama pull {OLLAMA_MODEL}', "
        "or write this section manually.",
    }


def generate_text(task: str, context: dict) -> dict:
    if task not in TASKS:
        raise ValueError("Unknown AI task.")
    values = defaultdict(str, {k: str(v) for k, v in context.items()})
    prompt = TASKS[task].format_map(values)
    if AI_PROVIDER != "ollama":
        return _unavailable("The configured AI provider is not supported yet.")
    try:
        response = httpx.post(
            f"{OLLAMA_URL}/api/generate",
            json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
            timeout=90,
        )
        response.raise_for_status()
        text = response.json().get("response", "").strip()
        return {"available": True, "text": text, "message": "AI suggestion ready. Review and edit it before saving."}
    except (httpx.HTTPError, ValueError):
        return _unavailable("Local AI is not reachable.")
