# AI Job Tracker - Project Explanation Prompt for ChatGPT

Please create a comprehensive explanation of the following project:

## Project Overview
I built a full-stack **AI-powered Job Tracker** web application that helps job seekers manage applications and automatically score job fit using Claude AI.

## Technology Stack
- **Frontend**: React with Vite, Recharts for analytics, Axios for API calls
- **Backend**: FastAPI (Python), SQLAlchemy 2.0 ORM, PostgreSQL/SQLite
- **AI Integration**: Anthropic Claude API (claude-3-opus-20240229)
- **Authentication**: JWT tokens with bcrypt password hashing
- **Database**: PostgreSQL (production) with SQLite fallback (development)
- **HTTP Client**: httpx 0.28.1, Anthropic SDK 0.28.0

## Core Features

### 1. Job Management
- Create, read, update, delete job listings
- Store job details: title, company, location, URL, description, status
- Track application status (saved, applied, interview, offer, rejected)
- Add personal notes for each job

### 2. AI-Powered Fit Scoring
- Upload resume (stored locally in browser)
- Claude AI analyzes resume against job description
- Generates fit score (0-100) with reasoning
- Extracts strengths, gaps, and improvement tips
- Stores scores in database for analytics

### 3. AI Assistance Features
- **Fit Score Analysis**: Structured scoring with detailed breakdown
- **Cover Letter Generation**: AI-tailored cover letters per job
- **Job Description Analysis**: Extracts key requirements, skills, experience level, red flags

### 4. Analytics Dashboard
- Total job count tracking
- Average fit score calculation
- High-fit job percentage (≥70%)
- Interview conversion rate
- Visual charts: applications by status, status breakdown pie chart, fit scores bar chart

### 5. User Authentication
- Secure registration/login with JWT
- Password hashing with bcrypt
- Protected API endpoints
- Session management

## Architecture Highlights

### Backend Structure
```
routes/
  - jobs.py: Job CRUD endpoints
  - auth.py: Authentication & user management
  - ai.py: AI service endpoints (score, cover letter, analyze)
services/
  - claude_service.py: Claude API integration, prompt engineering, response parsing
models/
  - database.py: SQLAlchemy models (User, Job), session management, fallback logic
```

### Frontend Structure
```
pages/
  - Dashboard.jsx: Job list & search
  - JobDetail.jsx: Job editing & AI panel
  - Analytics.jsx: Charts & statistics
  - Login.jsx: Authentication UI
components/
  - Navbar.jsx: Navigation & user menu
api/
  - jobs.js: API wrapper functions
context/
  - AuthContext.jsx: Global auth state
```

## Key Technical Achievements

1. **Robust AI Integration**
   - Custom httpx client for compatibility with Anthropic SDK 0.28.0
   - Regex-based response parsing with fallback scoring
   - Error handling for AI API failures

2. **Database Flexibility**
   - PostgreSQL for production deployments
   - Automatic SQLite fallback for local development
   - Proper connection pooling and error handling

3. **Full Authentication Flow**
   - Secure JWT token management
   - Protected routes and endpoints
   - User-specific data isolation

4. **Responsive UI**
   - Real-time job list updates
   - Modal-based AI interactions
   - Interactive analytics charts

5. **Performance & Reliability**
   - Debounced searches
   - Optimized database queries
   - Graceful degradation on failures

## Data Models

### User Model
- id, email, hashed_password, created_at

### Job Model
- id, user_id, title, company, location, job_url, description, status, fit_score, cover_letter, notes, applied_date, created_at, updated_at

## How the AI Fit Score Works
1. User provides resume (plain text)
2. System sends resume + job description to Claude
3. Claude evaluates alignment and generates:
   - Numerical score (0-100)
   - Detailed strengths
   - Identified gaps
   - Actionable improvement tips
4. Score extracted via regex parsing with fallback keyword overlap logic
5. Score stored in database and displayed in Analytics

## Problem Solving During Development
- Fixed Anthropic SDK/httpx compatibility issue by using custom httpx.Client
- Implemented robust response parsing to handle AI output variations
- Added fallback scoring logic when AI parsing fails
- Handled database URL fallback for flexible deployments

## Use Case
Perfect for job seekers who want to:
- Centralize job applications in one place
- Get AI-powered insights on fit before applying
- Generate customized cover letters quickly
- Track progress and conversion rates
- Make data-driven decisions about applications

Please provide a clear, professional explanation suitable for an interview setting.
