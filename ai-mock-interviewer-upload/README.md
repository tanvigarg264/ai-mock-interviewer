# InterviewAI — AI Mock Interviewer

A full-stack interview practice app powered by Claude AI. Pick a role and experience level, get real interview questions, receive scored feedback on every answer, and end each session with a hiring signal and recommended resources.

---

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router v6, Vite |
| Backend | Node.js, Express |
| Database | SQLite (sql.js — pure JS, zero native deps) |
| AI | Anthropic Claude (claude-sonnet-4-6) |
| Styling | Custom CSS design system (no UI library) |

---

## Features

- **5 role tracks** — Software Engineer, Frontend, Backend, Data Engineer, Product Manager
- **5 experience levels** — Intern through Staff/Principal
- **Adaptive questioning** — questions build on previous answers within a session
- **Per-answer scoring** — score (1–10), verdict, strengths, improvements, ideal answer hint, optional follow-up
- **Session debrief** — overall score, hire signal (Strong Hire → No Hire), top strength, growth area, 3 recommended resources
- **Full history** — every past session saved and reviewable

---

## Project structure

```
ai-mock-interviewer/
├── backend/
│   ├── server.js          # Express API (all routes)
│   ├── db/
│   │   └── init.js        # SQLite setup with sql.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── pages/
    │   │   ├── Home.jsx       # Landing page
    │   │   ├── Setup.jsx      # Role/level/focus selection
    │   │   ├── Interview.jsx  # Core interview session
    │   │   ├── Results.jsx    # Session debrief + Q breakdown
    │   │   └── History.jsx    # Past sessions list
    │   ├── components/
    │   │   ├── Nav.jsx
    │   │   └── FeedbackCard.jsx
    │   ├── lib/
    │   │   └── api.js         # All fetch calls
    │   └── index.css          # Design system tokens + global styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Setup

### 1. Clone / download

```bash
git clone <your-repo>
cd ai-mock-interviewer
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Add your Anthropic API key to .env
npm install
npm start
# → Server running on http://localhost:3001
```

### 3. Frontend

```bash
cd ../frontend
npm install
npm run dev
# → App running on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/roles` | All available roles and focuses |
| POST | `/api/sessions` | Create a new session |
| POST | `/api/sessions/:id/question` | Generate the next question |
| POST | `/api/sessions/:id/answer` | Submit an answer + get feedback |
| POST | `/api/sessions/:id/end` | End session + generate debrief |
| GET | `/api/sessions/:id` | Full session with all Q&A |
| GET | `/api/history` | Last 20 sessions |

---

## How it works

1. **Session creation** — role + level + focus stored in SQLite
2. **Question generation** — Claude receives the full conversation history and generates one adaptive question at a time
3. **Answer evaluation** — Claude scores the answer 1–10 and returns structured JSON feedback
4. **Debrief** — after all questions, Claude synthesizes a hire signal and actionable recommendations
5. **Persistence** — sql.js writes the SQLite DB to disk on every mutation; reads it fresh on every request (safe for single-instance use)

---

## Deploying

**Quick deploy (Railway / Render):**
- Backend: set `ANTHROPIC_API_KEY` env var, deploy `backend/` as a Node service
- Frontend: build with `npm run build`, deploy `dist/` as static, set API base URL

**Docker:**
Both services can be containerized separately. The backend has zero native dependencies (sql.js is pure JS), so the Docker build is straightforward.

---

## Resume talking points

- Built a full-stack AI-powered application end-to-end: REST API, persistent storage, React SPA
- Integrated LLM (Claude) for structured JSON output — question generation, answer scoring, and session summarization
- Designed a stateless backend pattern: SQLite persisted to disk via sql.js with no ORM dependency
- Implemented adaptive interview flow — each question is contextually aware of previous answers in the session
- Zero UI framework — hand-rolled design system with CSS custom properties, dark mode, and responsive layout
