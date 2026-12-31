# CareerPilot AI

A full-stack, candidate-side career workspace for organizing job applications, comparing CV evidence with role requirements, preparing cover letters and getting ready for interviews.

**Portfolio project 02 · HR / Career Technology**

**[Live demo](https://careerpilot-ai-oluwaferanmi18.onrender.com/)** — free hosting may take a moment to wake up.

## Features

- Responsive dashboard, application pipeline, recent jobs and status filters.
- Public demo with fictional data stored in your browser; no account needed.
- Private registration, login, logout, and persistent application CRUD.
- CV review with explicit skill overlap, missing keywords and actionable suggestions. The match percentage measures recognized keyword overlap, not an ATS score, hiring probability or a judgment about the candidate.
- Authenticated PDF, DOCX and TXT extraction (2 MB; text PDFs only). CV text lives in the active browser session, not in database records.
- Guided cover-letter drafts and interview question/STAR preparation, with editable, copyable and downloadable output.
- Optional OpenAI-powered review and generation via server-side Responses API, enabled only when configured. Explicit consent is required to send text. Otherwise the free guided tools work without an AI API key.

## Stack

React 19 + Vite + Tailwind CSS + Lucide icons · FastAPI (Python) · SQLite locally / PostgreSQL in production · Docker · Render · Neon · GitHub Actions.

## Run locally (Windows PowerShell)

Install Node.js 22+ and Python 3.12, then clone:

```powershell
git clone https://github.com/Oluwaferanmi18/CareerPilot-AI.git
cd CareerPilot-AI
npm.cmd ci
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Terminal 1 — keep running:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Terminal 2 — keep running:

```powershell
npm.cmd run dev
```

Open http://localhost:5173. The Vite proxy routes /api requests to port 8000. If you stop either terminal, the corresponding local server stops.

For a production-style local run, run `npm.cmd run build` and visit http://127.0.0.1:8000 while FastAPI is running. It serves the built frontend and API together.

## Testing

```sh
npm ci
npm test
npm run build
python -m pip install -r backend/requirements.txt
python -m unittest backend.test_api -v
```

GitHub Actions runs the frontend tests/build and backend tests on pushes and pull requests. Tests cover keyword analysis, drafts, pipeline calculations, account isolation, CRUD, validation, document extraction, session authentication, origin checks and AI consent/configuration.

## Cloud deployment

1. Create a PostgreSQL database (e.g. Neon), and use a TLS connection string.
2. Create a Render Docker web service from this repository. Use the Dockerfile default command, health path `/api/health`, port 8000.
3. Set environment variables in Render, not in Git:
   - `DATABASE_URL`: PostgreSQL connection string (secret)
   - `REQUIRE_DATABASE=true`
   - `SECURE_COOKIE=true`
   - `PORT=8000`
   - `ALLOWED_ORIGINS`: exact HTTPS origin if needed; Render's external URL is also recognized.
4. Optional: configure `OPENAI_API_KEY` (secret) and `OPENAI_MODEL` for a supported Responses API model. This requires a separately funded API account and may incur usage charges. Never expose keys in the frontend or repository.

The free guided mode uses transparent rules, not a language model. No AI key is necessary for the demo or core features.

## Architecture and learning guide

- `src/App.jsx`: view components, navigation, state, forms and account workflows.
- `src/career.js`: pure analysis and draft-generation functions; start learning here.
- `src/api.js`: authenticated HTTP client.
- `src/styles.css`: responsive visual system and accessibility states.
- `backend/main.py`: FastAPI endpoints, validation, session hashing, database access and optional AI integration.
- `tests/` and `backend/test_api.py`: automated tests.
- `Dockerfile`: build React once and serve the generated assets through FastAPI.

## Privacy and limitations

This is a portfolio MVP, not a production hiring platform. It does not rank applicants for employers or predict hiring results. Use fictional or redacted CV content when demonstrating publicly. Signed-in applications and account records are stored in the database; uploaded CV files are extracted in memory and not saved. Optional AI sends text to the configured provider only after explicit consent. Review drafts for accuracy and replace placeholders with truthful evidence. Scanned PDFs need OCR outside the app. Account recovery, self-service account deletion, comprehensive security review and distributed rate limiting are future improvements. Free infrastructure may sleep or hit quotas.

