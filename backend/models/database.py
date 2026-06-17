from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Integer, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, sessionmaker
from datetime import datetime, timezone
import os
import warnings
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

local_sqlite_path = os.path.join(os.path.dirname(__file__), "..", "jobtracker.db")
DEFAULT_SQLITE_URL = f"sqlite:///{os.path.abspath(local_sqlite_path)}"

if not DATABASE_URL:
    DATABASE_URL = DEFAULT_SQLITE_URL
    warnings.warn(
        f"DATABASE_URL is not set. Falling back to local SQLite at {DATABASE_URL}.",
        RuntimeWarning,
    )


def make_engine(database_url: str):
    connect_args = {}
    if database_url.startswith("sqlite"):
        connect_args["check_same_thread"] = False
    else:
        connect_args["sslmode"] = "require"

    engine = create_engine(database_url, connect_args=connect_args, pool_pre_ping=True)
    if not database_url.startswith("sqlite"):
        with engine.connect() as conn:
            pass
    return engine


try:
    engine = make_engine(DATABASE_URL)
except Exception as exc:
    if DATABASE_URL and not DATABASE_URL.startswith("sqlite"):
        warnings.warn(
            f"Unable to connect to DATABASE_URL; falling back to SQLite at {DEFAULT_SQLITE_URL}. Error: {exc}",
            RuntimeWarning,
        )
        DATABASE_URL = DEFAULT_SQLITE_URL
        engine = make_engine(DATABASE_URL)
    else:
        raise

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def utcnow():
    return datetime.now(timezone.utc)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Job(Base):
    __tablename__ = "jobs"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    company = Column(String, nullable=False)
    location = Column(String)
    job_url = Column(String)
    description = Column(Text)
    status = Column(String, default="saved")
    fit_score = Column(Integer)
    cover_letter = Column(Text)
    notes = Column(Text)
    applied_date = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="jobs")


User.jobs = relationship("Job", back_populates="user")