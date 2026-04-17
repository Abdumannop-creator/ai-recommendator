from sqlalchemy import Column, Integer, String, Float, Date, Text, TIMESTAMP, ARRAY, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(Text, nullable=False)
    role = Column(String(20), default="student")
    created_at = Column(TIMESTAMP, server_default=func.now())

    grades = relationship("Grade", back_populates="user")
    recommendations = relationship("Recommendation", back_populates="user")


class Course(Base):
    __tablename__ = "courses"

    course_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    credits = Column(Integer, default=3)
    semester = Column(Integer, default=1)
    description = Column(Text)

    grades = relationship("Grade", back_populates="course")
    materials = relationship("Material", back_populates="course")


class Grade(Base):
    __tablename__ = "grades"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.course_id"), nullable=False)
    grade = Column(Float, nullable=False)
    date = Column(Date, nullable=False)

    user = relationship("User", back_populates="grades")
    course = relationship("Course", back_populates="grades")


class Material(Base):
    __tablename__ = "materials"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.course_id"), nullable=False)
    material_type = Column(String(50), nullable=False)
    url = Column(Text, nullable=False)
    tags = Column(ARRAY(Text), default=[])
    difficulty = Column(String(20), default="medium")

    course = relationship("Course", back_populates="materials")
    recommendations = relationship("Recommendation", back_populates="material")


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("materials.id"), nullable=False)
    score = Column(Float, default=0.0)
    created_at = Column(TIMESTAMP, server_default=func.now())

    user = relationship("User", back_populates="recommendations")
    material = relationship("Material", back_populates="recommendations")
