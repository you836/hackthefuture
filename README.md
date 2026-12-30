# BriefReady – Project Brief Review

**From Vague Requests to Clear Project Briefs.**  
Built by **Team CODE_BUSTERS** (Yug Kasar, Prateek Singh, Nirali Patel).

BriefReady is a verification-oriented project intake platform for freelancers, small agencies, and software teams. Paste an unedited client message from WhatsApp, Slack, or email, and BriefReady separates:

- **Confirmed Requirements** — explicitly stated facts backed by exact verbatim client quotes
- **Unclear Wording** — subjective or ambiguous phrases (e.g., `"modern"`, `"quickly"`, `"within two weeks"`) with clear explanations
- **Missing Decisions** — critical omitted dimensions (pages, content ownership, deadlines, budget, acceptance criteria) marked `"Not mentioned in request"` (never fabricated)
- **Editable Project Brief** — populated strictly from confirmed facts; unresolved fields remain `"To be confirmed"`
- **Deliverables Checklist & Prioritized Client Questions** — ready to edit and copy in one click

---

## Project Structure

```text
hackthefuture/
├── frontend/          # React 19 + TypeScript + Vite + Tailwind CSS v4
└── backend/           # Python FastAPI + Pydantic + Evidence Validation Layer
```

---

## Quick Start

### 1. Run the React Frontend (Works Immediately Standalone!)

The frontend connects to the FastAPI backend automatically when running, and seamlessly falls back to its built-in client-side evidence engine when running standalone.

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 2. Run the FastAPI Backend (Optional / Full-Stack Mode)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

To enable LLM-powered extraction (Gemini or OpenAI), copy `backend/.env.example` to `backend/.env` and add `GEMINI_API_KEY` or `OPENAI_API_KEY`. Every LLM response is still verified by `backend/validator.py` to guarantee exact verbatim substring matches.
