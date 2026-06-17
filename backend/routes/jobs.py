from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from models.database import get_db, Job
from routes.auth import get_current_user, User
import uuid

router = APIRouter()


class JobCreate(BaseModel):
    title: str
    company: str
    location: Optional[str] = None
    job_url: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = "saved"
    notes: Optional[str] = None
    applied_date: Optional[datetime] = None
    fit_score: Optional[int] = None

class JobUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    job_url: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None
    applied_date: Optional[datetime] = None
    fit_score: Optional[int] = None
    cover_letter: Optional[str] = None


def job_to_dict(job: Job):
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "job_url": job.job_url,
        "description": job.description,
        "status": job.status,
        "fit_score": job.fit_score,
        "cover_letter": job.cover_letter,
        "notes": job.notes,
        "applied_date": job.applied_date,
        "created_at": job.created_at,
        "updated_at": job.updated_at,
    }


@router.get("/")
def list_jobs(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    jobs = db.query(Job).filter(Job.user_id == current_user.id).order_by(Job.created_at.desc()).all()
    return [job_to_dict(j) for j in jobs]


@router.post("/")
def create_job(payload: JobCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    job = Job(id=str(uuid.uuid4()), user_id=current_user.id, **payload.dict())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job_to_dict(job)


@router.get("/{job_id}")
def get_job(job_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    job = db.query(Job).filter(Job.id == job_id, Job.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job_to_dict(job)


@router.put("/{job_id}")
def update_job(job_id: str, payload: JobUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    job = db.query(Job).filter(Job.id == job_id, Job.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(job, field, value)
    db.commit()
    db.refresh(job)
    return job_to_dict(job)


@router.delete("/{job_id}")
def delete_job(job_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    job = db.query(Job).filter(Job.id == job_id, Job.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"message": "Job deleted"}
