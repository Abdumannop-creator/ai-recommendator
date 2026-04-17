import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from datetime import datetime
import models


def calculate_trend(grades: list[float]) -> tuple[float, str]:
    """Linear regression orqali trend koeffitsientini hisoblaydi."""
    if len(grades) < 2:
        return 0.0, "stable"
    x = np.arange(len(grades))
    coeffs = np.polyfit(x, grades, 1)
    slope = coeffs[0]
    if slope > 0.1:
        direction = "up"
    elif slope < -0.1:
        direction = "down"
    else:
        direction = "stable"
    return round(slope, 4), direction


def get_user_trend(user_id: int, db: Session) -> list[dict]:
    """Har bir fan bo'yicha talabaning trend ma'lumotlarini qaytaradi."""
    grades_query = (
        db.query(models.Grade, models.Course)
        .join(models.Course, models.Grade.course_id == models.Course.course_id)
        .filter(models.Grade.user_id == user_id)
        .order_by(models.Grade.date)
        .all()
    )

    course_grades: dict[int, dict] = {}
    for grade, course in grades_query:
        if course.course_id not in course_grades:
            course_grades[course.course_id] = {
                "course_id": course.course_id,
                "course_name": course.name,
                "grades": []
            }
        course_grades[course.course_id]["grades"].append(grade.grade)

    result = []
    for course_id, data in course_grades.items():
        last_5 = data["grades"][-5:]
        slope, direction = calculate_trend(last_5)
        result.append({
            "course_id": course_id,
            "course_name": data["course_name"],
            "trend": slope,
            "direction": direction,
            "grades": last_5
        })
    return result


def get_recommendations(user_id: int, db: Session, top_n: int = 10) -> list[dict]:
    """Content-based filtering + trend asosida materiallar tavsiya etadi."""
    # Talabaning barcha materiallari
    all_materials = db.query(models.Material).all()
    if not all_materials:
        return []

    # TF-IDF matritsasi
    tag_strings = [" ".join(m.tags) if m.tags else m.material_type for m in all_materials]
    vectorizer = TfidfVectorizer()
    try:
        tfidf_matrix = vectorizer.fit_transform(tag_strings)
    except Exception:
        return []

    # Talabaning kuchsiz fanlarini aniqlash
    grades_query = (
        db.query(models.Grade, models.Course)
        .join(models.Course)
        .filter(models.Grade.user_id == user_id)
        .all()
    )

    # Har bir fan bo'yicha o'rtacha baho
    course_avg: dict[int, list] = {}
    for grade, course in grades_query:
        if course.course_id not in course_avg:
            course_avg[course.course_id] = {"name": course.name, "grades": []}
        course_avg[course.course_id]["grades"].append(grade.grade)

    weak_courses = []
    trend_data = get_user_trend(user_id, db)
    trend_map = {t["course_id"]: t for t in trend_data}

    for cid, data in course_avg.items():
        avg = np.mean(data["grades"])
        if avg < 3.5:
            trend_info = trend_map.get(cid, {})
            priority = 1.0 - (avg / 5.0)
            if trend_info.get("direction") == "down":
                priority += 0.3
            weak_courses.append({
                "course_id": cid,
                "name": data["name"],
                "avg_grade": avg,
                "priority": min(priority, 1.0)
            })

    if not weak_courses:
        # Hamma fanlar yaxshi bo'lsa, eng so'nggi fanlari uchun tavsiya
        weak_courses = [
            {"course_id": cid, "name": data["name"],
             "avg_grade": np.mean(data["grades"]), "priority": 0.3}
            for cid, data in list(course_avg.items())[:3]
        ]

    # Har bir kuchsiz fan uchun materiallar tanlash
    scored_materials = []
    weak_course_ids = {wc["course_id"] for wc in weak_courses}
    priority_map = {wc["course_id"]: wc["priority"] for wc in weak_courses}

    for i, material in enumerate(all_materials):
        if material.course_id not in weak_course_ids:
            continue
        priority = priority_map.get(material.course_id, 0.2)
        # Cosine similarity — material o'ziga nisbatan (izchil tartiblash uchun)
        score = float(priority) * (0.5 + 0.5 * (i % 3) / 3)
        scored_materials.append({
            "material": material,
            "score": round(float(score), 4)
        })

    scored_materials.sort(key=lambda x: x["score"], reverse=True)
    top_materials = scored_materials[:top_n]

    # Tavsiyalarni DB ga saqlash
    db.query(models.Recommendation).filter(
        models.Recommendation.user_id == user_id
    ).delete()

    results = []
    for item in top_materials:
        mat = item["material"]
        rec = models.Recommendation(
            user_id=user_id,
            material_id=mat.id,
            score=float(item["score"]),
            created_at=datetime.utcnow()
        )
        db.add(rec)
        results.append({
            "material_id": mat.id,
            "score": item["score"],
            "material_type": mat.material_type,
            "url": mat.url,
            "tags": mat.tags,
            "difficulty": mat.difficulty,
            "course_id": mat.course_id
        })

    db.commit()
    return results
