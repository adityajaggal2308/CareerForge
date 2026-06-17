from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from models.database import get_db, Job
from routes.auth import get_current_user, User
from services.claude_service import score_fit, generate_cover_letter, analyze_job_description

router = APIRouter()


class ResumePayload(BaseModel):
    resume: str


class CoverLetterPayload(BaseModel):
    resume: str


@router.post("/score/{job_id}")
def get_fit_score(
    job_id: str,
    payload: ResumePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    job = db.query(Job).filter(Job.id == job_id, Job.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if not job.description:
        raise HTTPException(status_code=400, detail="Job has no description to score against")

    result = score_fit(payload.resume, job.description)

    job.fit_score = result["score"]
    db.commit()

    return result


@router.post("/cover-letter/{job_id}")
def get_cover_letter(
    job_id: str,
    payload: CoverLetterPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    job = db.query(Job).filter(Job.id == job_id, Job.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if not job.description:
        raise HTTPException(status_code=400, detail="Job has no description")

    letter = generate_cover_letter(payload.resume, job.description, job.company, job.title)

    job.cover_letter = letter
    db.commit()

    return {"cover_letter": letter}


@router.post("/analyze/{job_id}")
def analyze_job(
    job_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    job = db.query(Job).filter(Job.id == job_id, Job.user_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if not job.description:
        raise HTTPException(status_code=400, detail="Job has no description to analyze")

    result = analyze_job_description(job.description)
    return result
