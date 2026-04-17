from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from typing import List
import numpy as np
import traceback

import models
import schemas
import auth
import recommendations as rec_engine
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Education Ecosystem", version="1.0.0")

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"detail": traceback.format_exc()})

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Auth ──────────────────────────────────────────────────────────────────────

@app.post("/api/auth/register", response_model=schemas.UserResponse, status_code=201)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu email allaqachon ro'yxatdan o'tgan")
    user = models.User(
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        email=user_data.email,
        password_hash=auth.hash_password(user_data.password),
        role=user_data.role or "student"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.post("/api/auth/login", response_model=schemas.Token)
def login(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == credentials.email).first()
    if not user or not auth.verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email yoki parol noto'g'ri")
    token = auth.create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": user}


# ── Students ──────────────────────────────────────────────────────────────────

@app.get("/api/students/{user_id}/grades", response_model=List[schemas.GradeResponse])
def get_student_grades(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Ruxsat yo'q")
    return db.query(models.Grade).filter(models.Grade.user_id == user_id).all()


@app.put("/api/students/{user_id}/profile", response_model=schemas.UserResponse)
def update_profile(
    user_id: int,
    profile: schemas.ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Ruxsat yo'q")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi")
    if profile.first_name:
        user.first_name = profile.first_name
    if profile.last_name:
        user.last_name = profile.last_name
    if profile.email:
        user.email = profile.email
    db.commit()
    db.refresh(user)
    return user


# ── Grades ────────────────────────────────────────────────────────────────────

@app.post("/api/grades/", response_model=schemas.GradeResponse, status_code=201)
def add_grade(
    grade_data: schemas.GradeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    grade = models.Grade(**grade_data.model_dump())
    db.add(grade)
    db.commit()
    db.refresh(grade)
    return grade


# ── Courses ───────────────────────────────────────────────────────────────────

@app.get("/api/courses/", response_model=List[schemas.CourseResponse])
def get_courses(db: Session = Depends(get_db)):
    return db.query(models.Course).all()


@app.post("/api/courses/", response_model=schemas.CourseResponse, status_code=201)
def create_course(
    course_data: schemas.CourseCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin)
):
    course = models.Course(**course_data.model_dump())
    db.add(course)
    db.commit()
    db.refresh(course)
    return course


# ── Materials ─────────────────────────────────────────────────────────────────

@app.get("/api/materials/{course_id}", response_model=List[schemas.MaterialResponse])
def get_materials(course_id: int, db: Session = Depends(get_db)):
    return db.query(models.Material).filter(models.Material.course_id == course_id).all()


@app.post("/api/materials/", response_model=schemas.MaterialResponse, status_code=201)
def create_material(
    material_data: schemas.MaterialCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin)
):
    material = models.Material(**material_data.model_dump())
    db.add(material)
    db.commit()
    db.refresh(material)
    return material


# ── Recommendations ───────────────────────────────────────────────────────────

@app.get("/api/recommendations/{user_id}")
def get_recommendations(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Ruxsat yo'q")
    results = rec_engine.get_recommendations(user_id, db)
    # Course nomlarini qo'shamiz
    for r in results:
        course = db.query(models.Course).filter(
            models.Course.course_id == r["course_id"]
        ).first()
        r["course_name"] = course.name if course else "Noma'lum"
    return results


# ── Analytics ─────────────────────────────────────────────────────────────────

@app.get("/api/analytics/{user_id}/trend", response_model=List[schemas.TrendData])
def get_trend(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Ruxsat yo'q")
    return rec_engine.get_user_trend(user_id, db)


@app.get("/api/analytics/{user_id}/gpa", response_model=schemas.GPAResponse)
def get_gpa(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Ruxsat yo'q")
    grades = db.query(models.Grade).filter(models.Grade.user_id == user_id).all()
    if not grades:
        return {"user_id": user_id, "gpa": 0.0, "total_courses": 0}
    gpa = round(float(np.mean([g.grade for g in grades])), 2)
    course_ids = {g.course_id for g in grades}
    return {"user_id": user_id, "gpa": gpa, "total_courses": len(course_ids)}


# ── Admin ─────────────────────────────────────────────────────────────────────

@app.get("/api/admin/students", response_model=List[schemas.UserResponse])
def get_all_students(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin)
):
    return db.query(models.User).filter(models.User.role == "student").all()


@app.delete("/api/admin/students/{user_id}", status_code=204)
def delete_student(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi")
    db.delete(user)
    db.commit()


@app.get("/api/admin/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin)
):
    from sqlalchemy import func
    total_students = db.query(models.User).filter(models.User.role == "student").count()
    total_courses = db.query(models.Course).count()
    total_grades = db.query(models.Grade).count()
    total_materials = db.query(models.Material).count()
    avg_gpa = db.query(func.avg(models.Grade.grade)).scalar() or 0
    top_students = (
        db.query(models.User, func.avg(models.Grade.grade).label("avg"))
        .join(models.Grade, models.Grade.user_id == models.User.id)
        .filter(models.User.role == "student")
        .group_by(models.User.id)
        .order_by(func.avg(models.Grade.grade).desc())
        .limit(5)
        .all()
    )
    return {
        "total_students": total_students,
        "total_courses": total_courses,
        "total_grades": total_grades,
        "total_materials": total_materials,
        "avg_gpa": round(float(avg_gpa), 2),
        "top_students": [
            {"name": f"{u.first_name} {u.last_name}", "email": u.email, "avg": round(float(avg), 2)}
            for u, avg in top_students
        ]
    }


@app.get("/")
def root():
    return {"message": "AI Education Ecosystem API ishlayapti", "docs": "/docs"}
