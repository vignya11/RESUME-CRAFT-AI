import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'resumecraft.db'}")
SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-me-in-production")
TOKEN_HOURS = int(os.getenv("TOKEN_HOURS", "24"))
AI_PROVIDER = os.getenv("AI_PROVIDER", "ollama")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")
