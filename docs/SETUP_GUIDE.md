# Setup Guide — Running CreatorOS AI Employee in VS Code (Beginner Friendly)

This walks you through running the Phase-1 scaffold on your own computer,
step by step, assuming you've never set up a project like this before.

## What you'll need installed first

1. **VS Code** — https://code.visualstudio.com/
2. **Node.js (LTS version)** — https://nodejs.org/ (this gives you `node` and `npm`)
3. **Python 3.11 or 3.12** — https://www.python.org/downloads/ (check "Add to PATH" during install on Windows)
4. **Docker Desktop** — https://www.docker.com/products/docker-desktop/ (runs the database for you)
5. A free **Supabase** account — https://supabase.com/ (this is your database + login system)
6. A free/paid **Anthropic API key** — https://console.anthropic.com/ (this powers the AI agents)

Check everything installed correctly by opening a terminal (in VS Code:
`Terminal > New Terminal`) and running:

```bash
node -v
python3 --version
docker --version
```

Each should print a version number, not an error.

## Step 1 — Open the project in VS Code

1. Unzip the project folder you downloaded.
2. Open VS Code.
3. `File > Open Folder…` and select the `creatoros-ai-employee` folder.
4. When VS Code asks to install recommended extensions, accept — it'll suggest the Python and ESLint/Prettier extensions.

## Step 2 — Create your Supabase project

1. Go to supabase.com → **New project**. Name it anything (e.g. `creatoros`).
2. Wait ~2 minutes for it to provision.
3. In the Supabase dashboard, open **SQL Editor** → **New query**.
4. Open `docs/schema.sql` in VS Code, copy its entire contents, paste into the Supabase SQL editor, and click **Run**. This creates every table the app needs.
5. Go to **Project Settings > API**. You'll need three values in a minute:
   - `Project URL`
   - `anon public` key
   - `service_role` key (keep this one secret — never put it in the frontend)
6. Go to **Project Settings > API > JWT Settings** and copy the `JWT Secret`.

## Step 3 — Configure the backend

In the VS Code terminal:

```bash
cd backend
cp .env.example .env
```

Open the new `backend/.env` file and fill in:
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET` from Step 2
- `ANTHROPIC_API_KEY` from console.anthropic.com
- `FLUX_API_KEY` from bfl.ai (needed only for the Designer AI screen — everything else works without it)

Now create a Python virtual environment and install dependencies:

```bash
python3 -m venv venv
source venv/bin/activate        # on Windows: venv\Scripts\activate
pip install -r requirements.txt
```

In VS Code, press `Cmd/Ctrl+Shift+P` → "Python: Select Interpreter" → choose the `venv` you just created, so VS Code's linting/autocomplete uses the right environment.

## Step 4 — Start the database and backend

From the project root (not inside `backend/`):

```bash
cd ..
docker compose up -d postgres redis
```

This starts Postgres and Redis in the background. Then run the backend directly (easier for development than through Docker, since you get live-reload):

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload
```

Open **http://localhost:8000/docs** in your browser — you should see the FastAPI interactive docs (Swagger UI) with a `/agents/caption-writer` endpoint listed. If you see this, the backend is working.

## Step 5 — Configure and start the frontend

Open a **second terminal** in VS Code (`Terminal > Split Terminal`), keeping the backend running in the first one.

```bash
cd frontend
cp .env.local.example .env.local
```

Fill in `.env.local` with your Supabase `Project URL` and `anon public` key from Step 2, and leave `NEXT_PUBLIC_API_URL=http://localhost:8000` as is.

Then install and run:

```bash
npm install
npm run dev
```

Open **http://localhost:3000** — you should see the CreatorOS landing page.

## Step 6 — Try the whole flow

1. Click **Hire your team** → create an account with your email. Supabase will send you a confirmation email — click the link in it.
2. Log in.
3. You'll land on `/dashboard`. Click **Trend Research**.
4. Enter a niche (e.g. "sustainable skincare") and click **Research trends**. This one takes 10-20 seconds because it runs live web searches before answering — you should get back 3-6 real trends, each with a source link you can click to verify it.
5. Click **Captions**, fill in a topic (e.g. "Launching a new candle scent"), and click **Generate caption**.
6. Click **Scripts**, fill in a topic and adjust the length slider, and click **Generate script** — you'll get a hook, a scene-by-scene shot list, and a CTA.
7. Click **Designer**, describe a graphic, and click **Generate design** — this one needs `FLUX_API_KEY` set and can take 15-30 seconds per image.
8. If everything is wired correctly, all four screens return real AI-generated results — each request goes from your browser → FastAPI backend → the relevant AI provider and back.

## Troubleshooting

| Problem | Likely cause |
|---|---|
| `/docs` page won't load | Backend isn't running, or Postgres/Redis containers aren't up (`docker compose ps` to check) |
| "Missing bearer token" error | You're not logged in, or `.env.local`'s Supabase keys don't match your project |
| 401 from `/agents/caption-writer` | `SUPABASE_JWT_SECRET` in `backend/.env` doesn't match your Supabase project's JWT secret |
| AI request fails / empty response | `ANTHROPIC_API_KEY` missing or invalid in `backend/.env` — restart uvicorn after editing `.env` |
| Designer AI request fails or times out | `FLUX_API_KEY` missing/invalid, or `FLUX_MODEL` in `.env` no longer matches a current model slug — check docs.bfl.ai for the current list |
| `npm install` errors about Node version | Make sure you installed the Node.js **LTS** version, not an old one |

## What to do next

This scaffold gives you one fully working AI employee (Caption Writer) end
to end so you can see the whole pattern: frontend → auth → backend → AI
provider → database. From here, come back and we'll build out the next
module together — tell me which you want first: the remaining AI employees,
real social account connections (Instagram/TikTok/etc.), the publishing
scheduler, or billing.
