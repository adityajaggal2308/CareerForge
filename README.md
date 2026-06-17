# AI Job Tracker

An AI-powered job application tracker built with React, FastAPI, PostgreSQL, and Claude API.

## Features
- Kanban board to track applications by status (Saved → Applied → Interview → Offer → Rejected)
- AI resume fit scoring against job descriptions
- AI cover letter generation
- AI job description analysis
- Analytics dashboard with charts

## Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React + Vite + Recharts |
| Backend | FastAPI (Python) |
| Database | PostgreSQL (Supabase recommended) |
| AI | Anthropic Claude API |
| Auth | JWT |

---

## Setup

### 1. Clone and navigate
```bash
git clone <your-repo>
cd ai-job-tracker
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Copy and fill environment variables
cp .env.example .env
# Edit .env with your API keys

# Run the server
uvicorn main:app --reload --port 8000
```

### 3. Frontend setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open the app
Visit `http://localhost:5173`

---

## Environment Variables (backend/.env)

```
ANTHROPIC_API_KEY=    # From console.anthropic.com
DATABASE_URL=         # PostgreSQL connection string
JWT_SECRET=           # Any random secret string
```

### Getting a free database
1. Go to [supabase.com](https://supabase.com) → New project
2. Go to Settings → Database → Connection string
3. Paste it as `DATABASE_URL` in your `.env`

### Getting Anthropic API key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an API key
3. Paste as `ANTHROPIC_API_KEY`

---

## Project Structure
```
ai-job-tracker/
├── backend/
│   ├── main.py               # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── models/
│   │   └── database.py       # SQLAlchemy models (User, Job)
│   ├── routes/
│   │   ├── auth.py           # Register, login, JWT
│   │   ├── jobs.py           # CRUD for job applications
│   │   └── ai.py             # AI endpoints (score, letter, analyze)
│   └── services/
│       └── claude_service.py # Claude API integration
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── index.css
    │   ├── api/
    │   │   ├── axios.js       # Axios instance with interceptors
    │   │   └── jobs.js        # API call functions
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── components/
    │   │   └── Navbar.jsx
    │   └── pages/
    │       ├── Login.jsx
    │       ├── Dashboard.jsx  # Kanban board
    │       ├── AddJob.jsx
    │       ├── JobDetail.jsx  # Edit + AI panel
    │       └── Analytics.jsx  # Charts
    ├── package.json
    ├── vite.config.js
    └── index.html
```
