import httpx
import anthropic
import os
import re
from dotenv import load_dotenv

load_dotenv()

client = anthropic.Anthropic(
    api_key=os.getenv("ANTHROPIC_API_KEY"),
    http_client=httpx.Client(),
)


def _extract_response_text(response) -> str:
    content = getattr(response, "content", "")
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        text_parts = []
        for block in content:
            if getattr(block, "type", None) == "text" and hasattr(block, "text"):
                text_parts.append(block.text)
        return "".join(text_parts).strip()
    if hasattr(content, "text"):
        return content.text.strip()
    return ""


def fallback_score(resume: str, job_description: str) -> int:
    """Fallback score based on simple keyword overlap when AI output is missing or invalid."""
    resume_words = set(re.findall(r"[a-z0-9]{4,}", resume.lower()))
    job_words = set(re.findall(r"[a-z0-9]{4,}", job_description.lower()))
    if not job_words:
        return 50
    match_count = len([word for word in job_words if word in resume_words])
    score = round(match_count / len(job_words) * 100)
    return max(5, min(score, 100))


def score_fit(resume: str, job_description: str) -> dict:
    """Score how well a resume fits a job description (0-100) with reasoning."""
    response = client.messages.create(
        model="claude-3-opus-20240229",
        max_tokens=1000,
        temperature=0.3,
        messages=[
            {
                "role": "user",
                "content": f"""You are a professional recruiter. Analyze how well this resume fits the job description.

RESUME:
{resume}

JOB DESCRIPTION:
{job_description}

Respond in this exact format:
SCORE: [number 0-100]
STRENGTHS: [2-3 bullet points of matching strengths]
GAPS: [2-3 bullet points of missing skills or experience]
TIPS: [1-2 actionable tips to improve the application]""",
            }
        ],
    )
    text = _extract_response_text(response)
    score = 0
    match = re.search(r"SCORE:\s*([0-9]{1,3})", text, re.IGNORECASE)
    if match:
        try:
            score = int(match.group(1))
        except ValueError:
            score = 0
    if score < 1 or score > 100:
        score = fallback_score(resume, job_description)
    return {"score": score, "analysis": text}


def generate_cover_letter(resume: str, job_description: str, company: str, role: str) -> str:
    """Generate a tailored cover letter."""
    response = client.messages.create(
        model="claude-3-opus-20240229",
        max_tokens=1500,
        messages=[
            {
                "role": "user",
                "content": f"""Write a professional, tailored cover letter for this job application.

ROLE: {role} at {company}

RESUME:
{resume}

JOB DESCRIPTION:
{job_description}

Write a compelling 3-paragraph cover letter. Be specific, confident, and avoid clichés. 
Match the tone to the company. Do not include placeholder text.""",
            }
        ],
    )
    return _extract_response_text(response)


def analyze_job_description(job_description: str) -> dict:
    """Extract key info from a job description."""
    response = client.messages.create(
        model="claude-3-opus-20240229",
        max_tokens=800,
        messages=[
            {
                "role": "user",
                "content": f"""Analyze this job description and extract structured information.

JOB DESCRIPTION:
{job_description}

Respond in this exact format:
ROLE: [job title]
COMPANY_TYPE: [startup/enterprise/agency/etc]
REQUIRED_SKILLS: [comma-separated list]
NICE_TO_HAVE: [comma-separated list]
EXPERIENCE_YEARS: [number or range]
SALARY_RANGE: [if mentioned, else "Not specified"]
KEY_RESPONSIBILITIES: [3 bullet points]
RED_FLAGS: [any concerns or "None"]""",
            }
        ],
    )
    return {"analysis": _extract_response_text(response)}
