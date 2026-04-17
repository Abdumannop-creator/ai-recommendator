from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    password: str
    role: Optional[str] = "student"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: str
    role: str
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ── Courses ───────────────────────────────────────────────────────────────────

class CourseCreate(BaseModel):
    name: str
    credits: Optional[int] = 3
    semester: Optional[int] = 1
    description: Optional[str] = None


class CourseResponse(BaseModel):
    course_id: int
    name: str
    credits: int
    semester: int
    description: Optional[str]

    class Config:
        from_attributes = True


# ── Grades ────────────────────────────────────────────────────────────────────

class GradeCreate(BaseModel):
    user_id: int
    course_id: int
    grade: float
    date: date


class GradeResponse(BaseModel):
    id: int
    user_id: int
    course_id: int
    grade: float
    date: date
    course: Optional[CourseResponse]

    class Config:
        from_attributes = True


# ── Materials ─────────────────────────────────────────────────────────────────

class MaterialCreate(BaseModel):
    course_id: int
    material_type: str
    url: str
    tags: Optional[List[str]] = []
    difficulty: Optional[str] = "medium"


class MaterialResponse(BaseModel):
    id: int
    course_id: int
    material_type: str
    url: str
    tags: Optional[List[str]]
    difficulty: str
    course: Optional[CourseResponse]

    class Config:
        from_attributes = True


# ── Recommendations ───────────────────────────────────────────────────────────

class RecommendationResponse(BaseModel):
    id: int
    user_id: int
    material_id: int
    score: float
    created_at: Optional[datetime]
    material: Optional[MaterialResponse]

    class Config:
        from_attributes = True


# ── Analytics ─────────────────────────────────────────────────────────────────

class TrendData(BaseModel):
    course_id: int
    course_name: str
    trend: float
    direction: str
    grades: List[float]


class GPAResponse(BaseModel):
    user_id: int
    gpa: float
    total_courses: int


# ── Profile ───────────────────────────────────────────────────────────────────

class ProfileUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
