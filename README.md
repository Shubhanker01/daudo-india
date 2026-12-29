# daudo India 🏃‍♂️

**daudo India** is an AI-powered running coach and training companion built with Next.js, Supabase (Auth + Postgres), and Sarvam AI. It helps runners across India generate structured training plans from 1600m to the full marathon (42.2K), track daily consistency, and turn post-run screenshots or race timing PDFs into actionable coaching feedback.

---

## Core Features

### 1. Plan Generator (`/generate`)
- Generates structured weekly race training blocks for distances ranging from **1600m to 42.2K**.
- Supports voice-first goal intake via **Sarvam Speech-to-Text (`saaras` / Dictate)** alongside standard form controls.
- Synthesizes personalized, structured JSON plans using **Sarvam 105B (`sarvam-105b`)** and reads out spoken coaching summaries via **Sarvam Text-to-Speech (`bulbul:v4-flash`)**.
- Supports saving plans for signed-in athletes and exporting clean training sheets to PDF.

### 2. Consistency Tracker (`/consistency`)
- Interactive **365-day activity heatmap** (`react-activity-calendar`) mapping rest days, recovery days, easy runs, tempo/long runs, threshold runs, and interval runs across intensity levels `0–5`.
- Signed-in athletes can record one activity per date. Entries are cached in the browser and saved to Supabase Postgres (`public.consistency_logs`).
- Generate a seven-day adaptive plan from up to the **10 most recent activity logs** using the button below the “Log a day” form. The plan includes a readiness note, weekly focus, daily activity and duration. 
- Plan generation applies conservative starts when activity is sparse or there has been a break, spaces hard days apart, and emphasizes recovery when at least three recent sessions were hard. Activity logs stay within the app and are not sent to an external model.

### 3. Post-Run Analysis (`/run-analysis`)
- Upload Strava/watch workout screenshots or race timing certificates (PNG, JPEG, WebP, or PDF).
- **Multi-stage AI validation & coaching pipeline:**
  1. **Document Classification (`POST /api/run-analysis/classify`):** Verifies the upload is a running screenshot or race timing document and rejects unrelated images or non-running activities early.
  2. **Metric Extraction (`POST /api/run-analysis/extract`):** Extracts distance, duration, average pace, elevation, heart rate, and per-kilometer splits with confidence flags.
  3. **Coaching Synthesis (`sarvam-105b`):** Evaluates pacing consistency, handles partial split tables without inventing data, and generates next-session adjustments plus a spoken summary.

---

## Sarvam AI Stack Used

| Sarvam Product / Model | Role in daudo India |
| :--- | :--- |
| **Sarvam 105B (`sarvam-105b`)** | Generates structured weekly race plans and post-run coaching verdicts |
| **Document AI — Classify** | Gates uploads on `/run-analysis` to separate running documents from unrelated photos |
| **Document AI — Extract (`sarvam-vision-v1`)** | Extracts distance, moving time, pace, and lap splits from screenshots and PDFs |
| **Speech-to-Text (`saaras` / Dictate)** | Voice intake for runner goals, target distances, and weekly availability |
| **Text-to-Speech (`bulbul:v4-flash`)** | Hands-free audio playback for plan overviews and post-run recaps |

---

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **3D & UI:** Three.js (elevation contour mesh landing background), Lucide Icons, `react-activity-calendar`, `jsPDF`
- **Authentication & Database:** Supabase Auth (Google One Tap / PKCE flow) + Supabase Postgres with Row Level Security (RLS)
- **Deployment:** Vercel

---

## Architecture Highlights

- **API Authentication (`proxy.ts`):** Rejects API requests without a Supabase session cookie before reaching the route handler. API handlers verify supplied sessions server-side, while feature pages render without a separate sign-in lookup.
- **Row Level Security (RLS):** Both `running_plans` and `consistency_logs` enforce per-user access via `(select auth.uid()) = user_id`, with composite primary keys `(user_id, log_date)` on consistency logs for conflict-free daily updates.
- **Server-Side API Proxying:** All Sarvam AI and Document AI calls run inside Next.js Route Handlers so API keys remain strictly server-side.

---

## Local Setup

### 1. Clone & Install
```bash
git clone [https://github.com/Shubhanker01/daudo-india.git](https://github.com/Shubhanker01/daudo-india.git)
cd daudo-india
npm install