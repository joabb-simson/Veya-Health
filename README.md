# Veya — Voice-first healthcare companion

Mobile-first web app for patients, families, and doctors. Helps elderly patients in India understand and follow post-consultation care instructions in **English, Tamil, and Hindi**.

## Hackathon demo (≈3 minutes)

1. Open the app → choose **English** → **Patient**
2. **Start Consultation** → consent → **Demo mode** → English or Tamil-English sample
3. Review care plan (**Awaiting Doctor Approval**)
4. Switch role → **Doctor** → edit if needed → **Approve plan**
5. Switch role → **Patient** → **Ask Veya** (mic or quick questions)
6. Open **Reminders** and **Family access**

Demo mode is clearly labelled. Live microphone uses the browser Speech API when available.

## Stack (free)

- Next.js + TypeScript + Tailwind + Framer Motion
- Local persistence (works offline for the full demo journey)
- Optional Supabase (your own project only) — schema in `supabase/migrations/`
- Optional Groq free API for extraction / Q&A

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Run with Docker (hackathon requirement)

```bash
docker compose up --build
```

App listens on **http://localhost:3000** (`3000:3000`).  
Optional keys go in a local `.env` (never commit secrets). See `.env.example`.

## Deploy to Vercel

```bash
npx vercel
```

Add optional env vars from `.env.example` in the Vercel project settings.

## Submission checklist

- [x] Original app code (7000+ lines in `src/`)
- [x] `.env.example` (no hardcoded secrets)
- [x] `docker-compose.yml` + `Dockerfile` → port `3000:3000`
- [x] Public GitHub repository — https://github.com/joabb-simson/Veya-Health
- [x] Pitch deck PDF — `pitch/Veya-Pitch-Deck.pdf`
- [x] Live link (optional bonus) — https://veya-health-ai.vercel.app/
- [ ] YouTube demo ≤ 3 minutes (public or unlisted) — paste URL in the submission form

## Supabase (optional, your project only)

1. Create a **new** free Supabase project named e.g. `veya-health`
2. Run `supabase/migrations/001_veya_schema.sql` in the SQL editor
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Do **not** reuse unrelated projects.

## Safety

- Consent required before recording
- Care plans are drafts until doctor approval
- Ask Veya answers only from the approved plan
- Never invents medicines or dosages
- Original transcript kept for review

## Scripts

- `npm run dev` — development
- `npm run build` — production build
- `npm run start` — start production server
