# CoachAI

Full-stack basketball academy and coaching management platform built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **FastAPI**, and **Supabase**.

## Features

- **Roster, Attendance & Monthly Billing (/roster)**
  - Division-based player management (U8, U10, U12 (B), U12 (A), U14-16) with search, add/edit/delete modals, and coach role gating.
  - Session roll-call tracking (Present / Absent) with one-click **All Present / All Absent** toggle.
  - Monthly player payment tracking (Paid / Unpaid, persisted per YYYY-MM billing cycle across sessions and refreshes) with one-click **All Paid / All Unpaid** toggle.
  - Formatted .xlsx attendance and payment report exports via exceljs and xlsx, synced to Supabase with local JSON fallback.
- **Live Practice Runner (/live-session)**
  - Real-time session execution, drill timers, checklists, and post-session report submission.
- **Basketball & Fitness Programs (/basketball-program, /fitness-program, /exercise-library)**
  - Structured multi-week youth basketball curricula, conditioning plans, and filterable drill/exercise library.
- **AI Coach & Session Generator (/ai-coach, /session-generator)**
  - RAG-assisted coaching Q&A and custom practice plan generation powered by the FastAPI backend.
- **Schedule & Calendar (/calendar, /settings)**
  - Weekly training schedule overview and workspace/account configuration.

## Tech Stack

- **Frontend:** Next.js 16.4.6 (App Router, Turbopack), React 19.3.0, TypeScript, Tailwind CSS 4.3.3, shadcn/base-ui, Lucide Icons, Motion, ExcelJS
- **Backend:** Python, FastAPI, Uvicorn, Pydantic
- **Database & Auth:** Supabase (PostgreSQL + jsonb session records) with local JSON store fallback (backend/*_store.json)

## Project Structure

```text
coach-ai/
├── backend/                  # FastAPI server, Supabase client, RAG & local JSON fallbacks
│   ├── main.py               # API routes (auth, roster, attendance, checklists, reports, AI coach)
│   ├── roster_store.py       # Player & session attendance/payment persistence
│   ├── checklist_store.py    # Live session checklist persistence
│   ├── auth.py               # Coach authentication & role verification
│   ├── db.py                 # Supabase client initialization
│   ├── rag.py                # Coaching knowledge retrieval
│   ├── schemas.py            # Pydantic request/response models
│   └── requirements.txt      # Python dependencies
├── public/images/            # Court banners & division category imagery
├── scripts/                  # Program & exercise filter validation scripts
├── src/
│   ├── app/                  # Next.js App Router pages (/roster, /live-session, /ai-coach, etc.)
│   ├── components/           # Feature views, layout shell, providers, and UI primitives
│   ├── data/                 # Basketball/fitness curricula, exercises, and navigation config
│   ├── lib/                  # Client stores (attendance/monthly payments), session builder, filters
│   └── types/                # TypeScript domain definitions
├── start-dev.ps1             # Launches FastAPI (port 8000) & Next.js (port 3000) in PowerShell
└── stop-dev.ps1              # Stops running dev server processes
```

## Getting Started

### 1. Environment Variables

Configure `.env` in the project root and `backend/.env` (see `backend/.env.example`) with your API and Supabase credentials before starting the servers.

### 2. Install Dependencies

**Frontend:**

```powershell
npm install
```

**Backend:**

```powershell
pip install -r backend/requirements.txt
```

### 3. Run the Application (Windows PowerShell)

Start both the FastAPI backend (`http://127.0.0.1:8000`) and Next.js frontend (`http://localhost:3000`):

```powershell
.\start-dev.ps1
```

Stop both development servers:

```powershell
.\stop-dev.ps1
```

### Manual Startup (Alternative)

```powershell
# Terminal 1 — Backend
cd backend
uvicorn main:app --reload --host 127.0.0.1 --port 8000

# Terminal 2 — Frontend
npm run dev
```

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server on `http://localhost:3000` |
| `npm run build` | Create optimized production build and run TypeScript checks |
| `npm run start` | Serve production Next.js build |
| `npm run lint` | Run ESLint across the frontend codebase |
