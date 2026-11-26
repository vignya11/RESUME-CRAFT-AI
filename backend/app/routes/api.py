import re

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Resume, User
from app.schemas import AiIn, LoginIn, RegisterIn, ResumeIn, ResumeOut, TokenOut, UserOut
from app.services.ai_service import generate_text
from app.services.pdf_service import TEMPLATE_KEYS, build_pdf
from app.utils.security import create_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/api")


def _owned(db: Session, user: User, rid: int) -> Resume:
    resume = db.get(Resume, rid)
    if resume is None or resume.user_id != user.id:
        raise HTTPException(404, "Resume not found.")
    return resume


def _check_template(key: str) -> None:
    if key not in TEMPLATE_KEYS:
        raise HTTPException(422, f"Unknown template '{key}'.")


@router.post("/auth/register", response_model=TokenOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(409, "An account with this email already exists.")
    user = User(name=data.name.strip(), email=email, password_hash=hash_password(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"token": create_token(user.id), "user": UserOut.model_validate(user)}


@router.post("/auth/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Incorrect email or password.")
    return {"token": create_token(user.id), "user": UserOut.model_validate(user)}


@router.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.get("/resumes", response_model=list[ResumeOut])
def list_resumes(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Resume).filter(Resume.user_id == user.id).order_by(Resume.updated_at.desc()).all()


@router.post("/resumes", response_model=ResumeOut, status_code=201)
def create_resume(data: ResumeIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _check_template(data.template)
    resume = Resume(user_id=user.id, title=data.title.strip(), template=data.template, content=data.content)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.get("/resumes/{rid}", response_model=ResumeOut)
def get_resume(rid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _owned(db, user, rid)


@router.put("/resumes/{rid}", response_model=ResumeOut)
def update_resume(rid: int, data: ResumeIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _check_template(data.template)
    resume = _owned(db, user, rid)
    resume.title = data.title.strip()
    resume.template = data.template
    resume.content = data.content
    db.commit()
    db.refresh(resume)
    return resume


@router.post("/resumes/{rid}/duplicate", response_model=ResumeOut, status_code=201)
def duplicate_resume(rid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    source = _owned(db, user, rid)
    copy = Resume(user_id=user.id, title=f"{source.title} (copy)"[:200], template=source.template, content=dict(source.content))
    db.add(copy)
    db.commit()
    db.refresh(copy)
    return copy


@router.delete("/resumes/{rid}", status_code=204)
def delete_resume(rid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(_owned(db, user, rid))
    db.commit()
    return Response(status_code=204)


@router.get("/resumes/{rid}/pdf")
def download_pdf(rid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume = _owned(db, user, rid)
    pdf = build_pdf(resume.content, resume.template)
    filename = re.sub(r"[^A-Za-z0-9_-]+", "_", resume.title).strip("_") or "resume"
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}.pdf"'},
    )


@router.post("/ai/generate")
def ai_generate(data: AiIn, _user: User = Depends(get_current_user)):
    try:
        return generate_text(data.task, data.context)
    except ValueError as exc:
        raise HTTPException(400, str(exc))
