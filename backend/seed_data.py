"""
Bazaga soxta ma'lumotlar yuklaydi:
  - 1 admin
  - 50 talaba
  - 10 fan
  - Har talabaga 6 semestrlik baholar
  - Har fanga 20 ta material
"""
import random
from datetime import date, timedelta
from database import SessionLocal, engine
import models
from auth import hash_password

models.Base.metadata.create_all(bind=engine)

COURSES = [
    {"name": "Matematika", "credits": 4, "semester": 1, "description": "Oliy matematika kursi"},
    {"name": "Fizika", "credits": 3, "semester": 1, "description": "Umumiy fizika kursi"},
    {"name": "Algoritmlar va ma'lumotlar tuzilmasi", "credits": 4, "semester": 2, "description": "Asosiy algoritmlar"},
    {"name": "Ma'lumotlar bazasi", "credits": 3, "semester": 2, "description": "SQL va NoSQL"},
    {"name": "OOP (Ob'ektga yo'naltirilgan dasturlash)", "credits": 3, "semester": 2, "description": "Python OOP"},
    {"name": "Tarmoqlar", "credits": 3, "semester": 3, "description": "Kompyuter tarmoqlari"},
    {"name": "Operatsion tizimlar", "credits": 3, "semester": 3, "description": "OS asoslari"},
    {"name": "Veb dasturlash", "credits": 4, "semester": 3, "description": "HTML, CSS, JS, React"},
    {"name": "Sun'iy intellekt", "credits": 4, "semester": 4, "description": "ML va AI asoslari"},
    {"name": "Kiberxavfsizlik", "credits": 3, "semester": 4, "description": "Axborot xavfsizligi"},
]

MATERIAL_TAGS = {
    "Matematika": ["integral", "differensial", "limit", "funksiya", "matritsa"],
    "Fizika": ["mexanika", "elektr", "magnit", "optika", "termodinamika"],
    "Algoritmlar va ma'lumotlar tuzilmasi": ["sorting", "graph", "tree", "dynamic-programming", "complexity"],
    "Ma'lumotlar bazasi": ["sql", "join", "index", "normalizatsiya", "transaction"],
    "OOP (Ob'ektga yo'naltirilgan dasturlash)": ["class", "inheritance", "polymorphism", "encapsulation", "design-pattern"],
    "Tarmoqlar": ["tcp-ip", "dns", "http", "routing", "firewall"],
    "Operatsion tizimlar": ["process", "thread", "memory", "filesystem", "scheduling"],
    "Veb dasturlash": ["html", "css", "javascript", "react", "api"],
    "Sun'iy intellekt": ["machine-learning", "neural-network", "nlp", "regression", "classification"],
    "Kiberxavfsizlik": ["encryption", "vulnerability", "authentication", "penetration", "firewall"],
}

FIRST_NAMES = [
    "Alibek", "Jasur", "Bobur", "Dilshod", "Eldor", "Farrux", "Hamza", "Ibrohim",
    "Javlon", "Kamol", "Laziz", "Mansur", "Nodir", "Otabek", "Pulat", "Qodir",
    "Ravshan", "Sardor", "Timur", "Ulugbek", "Vohid", "Xurshid", "Yorqin", "Zafar",
    "Asilbek", "Behruz", "Doniyor", "Elbek", "Firdavs", "Husan",
    "Aziza", "Barno", "Charos", "Dilnoza", "Ezgulik", "Feruza", "Gulnora",
    "Hulkar", "Iroda", "Jamila", "Kamola", "Lobar", "Malika", "Nilufar",
    "Oydin", "Parizod", "Rohila", "Sarvinoz", "Tabassum", "Umida",
]

LAST_NAMES = [
    "Karimov", "Rahimov", "Toshmatov", "Yusupov", "Mirzayev", "Hasanov",
    "Qodirov", "Normatov", "Ismoilov", "Xolmatov", "Abdullayev", "Botirov",
    "Ergashev", "Jurayev", "Sultonov", "Nazarov", "Rашидов", "Umarov",
    "Choriyev", "Davlatov", "Fayzullayev", "Holiqov", "Ibragimov", "Latipov",
]


def seed():
    db = SessionLocal()
    try:
        # Oldingi ma'lumotlarni tozalash
        db.query(models.Recommendation).delete()
        db.query(models.Grade).delete()
        db.query(models.Material).delete()
        db.query(models.Course).delete()
        db.query(models.User).delete()
        db.commit()

        # Admin yaratish
        admin = models.User(
            first_name="Admin",
            last_name="Sistem",
            email="admin@aiedu.uz",
            password_hash=hash_password("admin123"),
            role="admin"
        )
        db.add(admin)
        db.commit()
        print("Admin yaratildi: admin@aiedu.uz / admin123")

        # Fanlarni yaratish
        courses = []
        for c in COURSES:
            course = models.Course(**c)
            db.add(course)
            courses.append(course)
        db.commit()
        print(f"{len(courses)} ta fan yaratildi")

        # Materiallari yaratish
        material_types = ["video", "pdf", "test"]
        difficulties = ["easy", "medium", "hard"]
        for course in courses:
            tags_pool = MATERIAL_TAGS.get(course.name, ["general"])
            for i in range(20):
                material = models.Material(
                    course_id=course.course_id,
                    material_type=random.choice(material_types),
                    url=f"https://edu.example.com/{course.name.lower().replace(' ', '-')}/material-{i+1}",
                    tags=random.sample(tags_pool, k=min(3, len(tags_pool))),
                    difficulty=random.choice(difficulties)
                )
                db.add(material)
        db.commit()
        print("200 ta material yaratildi")

        # Talabalarni va baholarni yaratish
        used_emails = set()
        students = []
        for i in range(50):
            fn = random.choice(FIRST_NAMES)
            ln = random.choice(LAST_NAMES)
            email = f"{fn.lower()}.{ln.lower()}{i}@student.uz"
            if email in used_emails:
                email = f"{fn.lower()}{i}@student.uz"
            used_emails.add(email)

            student = models.User(
                first_name=fn,
                last_name=ln,
                email=email,
                password_hash=hash_password("student123"),
                role="student"
            )
            db.add(student)
            students.append(student)
        db.commit()
        print(f"{len(students)} ta talaba yaratildi")

        # Demo uchun alohida talaba
        demo = models.User(
            first_name="Demo",
            last_name="Talaba",
            email="demo@student.uz",
            password_hash=hash_password("demo123"),
            role="student"
        )
        db.add(demo)
        db.commit()
        students.append(demo)
        print("Demo talaba: demo@student.uz / demo123")

        # Baholar yaratish
        base_date = date(2023, 9, 1)
        grade_count = 0
        for student in students:
            for semester_num in range(1, 7):
                semester_courses = [c for c in courses if c.semester <= semester_num]
                for course in random.sample(semester_courses, k=min(3, len(semester_courses))):
                    num_grades = random.randint(2, 4)
                    for j in range(num_grades):
                        grade_val = round(random.uniform(1.5, 5.0), 1)
                        grade_date = base_date + timedelta(days=semester_num * 60 + j * 10)
                        grade = models.Grade(
                            user_id=student.id,
                            course_id=course.course_id,
                            grade=grade_val,
                            date=grade_date
                        )
                        db.add(grade)
                        grade_count += 1

        db.commit()
        print(f"{grade_count} ta baho yozuvi yaratildi")
        print("\nSeed muvaffaqiyatli tugadi!")
        print("Login: demo@student.uz / demo123")
        print("Admin: admin@aiedu.uz / admin123")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
