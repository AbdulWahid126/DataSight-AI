# DataSight AI

Intelligent CSV Data Analysis platform powered by **Next.js 16 (Frontend)** + **FastAPI (Python Backend)** + **Supabase (Auth, Postgres, Storage)** + **Google Gemini AI**.

## Project Structure

```text
DataSight-AI/
├── frontend/              # Next.js 16 + TypeScript + Tailwind CSS + Supabase Auth SSR
├── backend/               # FastAPI + Pandas + NumPy + Matplotlib + google-genai
│   └── .env.example       # Copy to backend/.env
├── supabase/
│   └── schema.sql         # Tables, RLS policies & private Storage buckets
└── _legacy_flask/         # Archived previous Flask version (gitignored)
```

## Setup (One-Time)

1. **Run Supabase SQL Schema**
   - Open Supabase Dashboard → **SQL Editor** → paste `supabase/schema.sql` → click **Run**.
   - *(Optional for quick local testing)*: Disable email confirmation under **Authentication → Providers → Email**.

2. **Configure Environment Variables**
   - `backend/.env`:
     ```env
     SUPABASE_URL=https://your-project-ref.supabase.co
     SUPABASE_ANON_KEY=your-supabase-anon-key
     SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
     GEMINI_API_KEY=your-gemini-api-key
     GEMINI_MODEL=gemini-3.5-flash-lite
     PORT=8000
     CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
     ```
   - `frontend/.env.local`:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
     NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
     ```

## Run Locally

Open two terminals in the project root:

**Terminal 1 — FastAPI Backend (`http://127.0.0.1:8000`)**
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Next.js Frontend (`http://localhost:3000`)**
```powershell
cd frontend
npm.cmd run dev
```

*(Use `npm.cmd` in Windows PowerShell if `npm.ps1` is blocked by execution policy.)*

## Verify & Test

- **Frontend UI:** `http://localhost:3000`
- **Backend Health:** `http://127.0.0.1:8000/health`
- **Swagger API Docs:** `http://127.0.0.1:8000/docs`
- **Backend Unit Tests:**
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pytest -v
  ```
- **Frontend Production Build:**
  ```powershell
  cd frontend
  npm.cmd run build
  ```
