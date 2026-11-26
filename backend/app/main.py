from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, SessionLocal, engine
from app.models import Resume, User
from app.routes.api import router
from app.utils.security import hash_password

Base.metadata.create_all(bind=engine)

app = FastAPI(title="ResumeCraft AI API", version="0.3.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)

SAMPLE_CONTENT = {
    "personal": {"full_name": "Sample Student", "email": "sample@example.com", "phone": "+91 00000 00000", "location": "Hyderabad, India", "linkedin": "", "github": "", "portfolio": ""},
    "education": {"degree": "B.Tech", "department": "Computer Science Engineering (CSE)", "college": "Sample Institute of Technology", "year": "2026", "score": "8.1 CGPA"},
    "career": {"target_role": "Software Developer", "experience_level": "Fresher", "objective": "Motivated CSE graduate seeking a software developer role to apply strong programming fundamentals."},
    "summary": "",
    "skills": ["Python", "Java", "SQL", "Git"],
    "projects": [{"title": "Library Management System", "tech": "Python, SQLite", "description": "Console app to manage books and members with search and issue tracking."}],
    "internships": [],
    "certifications": [],
    "achievements": [],
    "languages": ["English", "Telugu"],
}


def seed_demo_data() -> None:
    """Creates one demo account with SAMPLE data (not real user data) on first run."""
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            demo = User(name="Demo Student", email="demo@resumecraft.local", password_hash=hash_password("Demo@12345"))
            db.add(demo)
            db.flush()
            db.add(Resume(user_id=demo.id, title="Sample CSE Resume", template="modern", content=SAMPLE_CONTENT))
            db.commit()
    finally:
        db.close()


seed_demo_data()


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "ResumeCraft AI API"}
