from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import jobs, auth
from models.database import Base, engine

app = FastAPI(title="AI Job Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["jobs"])

@app.get("/")
def root():
    return {"message": "AI Job Tracker API running"}

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)