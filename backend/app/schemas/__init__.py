from datetime import datetime
from typing import Any

from pydantic import BaseModel, EmailStr, Field


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    token: str
    user: UserOut


class ResumeIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    template: str = "modern"
    content: dict[str, Any]


class ResumeOut(BaseModel):
    id: int
    title: str
    template: str
    content: dict[str, Any]
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}


class AiIn(BaseModel):
    task: str = Field(max_length=30)
    context: dict[str, Any] = {}
