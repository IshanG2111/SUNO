# SUNO: Multilingual Civic Memory & Neighbourhood Intelligence

SUNO is a mobile-first civic reporting and neighbourhood memory web app built for Indian neighbourhoods. Residents open one unified camera and voice capture flow to frame a local issue, dictate in their natural language, review extracted details, and publish anonymously onto an interactive neighbourhood map.

## Core Capabilities

- **Instant Camera + Voice Capture:** Pressing **Report an issue** opens a live camera viewfinder paired with simultaneous microphone speech dictation (Web Speech API, Wispr Flow Desktop dictation `Ctrl + Win`, optional Wispr Flow REST API, or phone keyboard mic). Snapping the shutter grabs an EXIF-stripped still frame alongside your transcript into one quick confirmation sheet.
- **Civic Issue Intelligence Engine:** Classifies reports across 8 macro categories and 37 structured sub-types (`pothole`, `blocked_drain`, `waterlogging`, `water_leak`, `open_manhole`, `exposed_electrical_wire`, `streetlight_failure`, `illegal_dumping`, etc.), extracts 11 associated conditions, separates `severity` from `urgency` (never escalating on exaggerated phrasing alone), distinguishes symptoms from unknown causes (e.g., unexplained standing water prompts targeted cause clarification), and preserves source provenance (`transcript`, `image`, `location`).
- **Multilingual Indian Support (11-Language UI + Voice NLP):** Complete live UI localization (`English`, `Hindi`, `Bengali`, `Marathi`, `Tamil`, `Telugu`, `Kannada`, `Gujarati`, `Malayalam`, `Punjabi`, `Odia`) across navigation, map filters, category labels, capture screen, review prompts, notifications, and settings, paired with mixed-language / code-switched speech parsing.
- **Privacy by Design:** Client and server PII redaction (`[redacted phone]`, `[redacted email]`, `[redacted residence]`), automatic canvas EXIF/GPS stripping on uploaded or snapped photos, optional face/plate horizon softening, optional ~80m location fuzzing, and pseudonymous `"Anonymous reporter"` public attribution.
- **Interactive Neighbourhood Map & Memory:** Leaflet map with category filters, status toggles (`All`, `Open`, `Verified`), density heatmap overlay, recurring hotspot rings, offline tile fallback, Community Witness before/after comparisons, collective Evidence Brief generation, and Neighbourhood Pulse statistics.
- **Offline First & Local Sync:** Saves drafts and offline reports as `Pending Sync` in local storage and automatically syncs with FastAPI + SQLite once connectivity resumes.

## Architecture

- **Frontend (`src/`):** React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet, Motion, Phosphor Icons.
- **Backend (`backend/`):** FastAPI (`backend/main.py`) + Civic Intelligence module (`backend/intelligence.py`) + SQLite (`/data/suno.db`).
- **Reverse Proxy (`docker/nginx.conf`):** Serves built SPA static files on port `80` (mapped to `8080` in Docker Compose) and proxies `/api/*` to `suno-api:8000`.

## Quick Start (Docker Compose)

Docker Compose starts both the FastAPI backend (`suno-api`) and frontend web app (`suno-app`):

```bash
docker compose up -d --build
```

Open in your browser:

- **Desktop:** `http://localhost:8080`
- **Same-Wi-Fi Phone:** `http://<your-computer-lan-ip>:8080`

> **Mobile Camera & Mic Tip:** Mobile browsers only expose live camera (`getUserMedia`) and microphone streams on HTTPS or `localhost`. Over plain LAN HTTP (`http://192.168.x.x:8080`), SUNO falls back cleanly to the native file/camera input (`capture="environment"`) and phone keyboard voice dictation. Use an HTTPS tunnel (such as Cloudflare Tunnel or ngrok) to test live in-browser camera viewfinders directly on a phone.

## Local Development

### Frontend

```bash
npm install
npm run dev
```

Runs Vite dev server at `http://localhost:5173`.

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Tests & Production Build

```bash
npx tsc -b
npm run build
npm test
```

## Optional Environment & API Configuration

The app works completely offline and locally with zero API keys required. Optional keys enhance cloud transcription or multimodal vision classification:

- `GEMINI_API_KEY` (server env var or Settings UI `X-Gemini-Api-Key` header): enables multimodal Gemini 2.0 Flash analysis (`transcript` + attached photos + `locationLabel`) in `/api/analyze`.
- `WISPR_FLOW_API_KEY` (server env var or Settings UI `X-Wispr-Api-Key` header): enables cloud speech-to-text transcription via `/api/transcribe/wispr`.
- `SUNO_DB_PATH` (default `/data/suno.db`): path to the SQLite database file used by `backend/main.py`.

## Backend API Endpoints

- `GET /api/health` - Service health status (`{"status": "ok", "service": "suno-api"}`).
- `GET /api/issues` - Lists public sanitized issues (`X-Suno-Device-Token` marks ownership privately).
- `POST /api/issues` - Publishes or idempotently retries (`clientRequestId`) a civic report.
- `POST /api/issues/{issue_id}/contributions` - Adds neighbour corroboration signals or repair evidence photos.
- `DELETE /api/issues/{issue_id}` - Allows the original creator device (`X-Suno-Device-Token`) to remove its own report.
- `POST /api/analyze` - Runs SUNO's structured Civic Issue Intelligence Engine across text, photo frames, and location context with deterministic fallback.
- `POST /api/transcribe/wispr` - Proxies audio dictation payloads to Wispr Flow when configured.

## Pitch Deck & Overview Docs

- **[SUNO_Pitch_Deck.pdf](SUNO_Pitch_Deck.pdf)** - 7-slide text-searchable widescreen pitch deck covering Problem & Solution, User Segments & Scale, Dependencies & Fallbacks, and Density-First Launch Plan.
- **[docs/PITCH_DECK.md](docs/PITCH_DECK.md)** - Plain Markdown copy of all pitch deck slides and dependency resilience notes.

## Project Layout

```text
├── backend/
│   ├── Dockerfile
│   ├── intelligence.py      # Structured taxonomy prompt, Gemini caller & deterministic fallback
│   ├── main.py              # FastAPI API & SQLite persistence
│   └── requirements.txt
├── docker/
│   └── nginx.conf           # SPA static hosting + /api proxy
├── docs/
│   └── PITCH_DECK.md        # Markdown version of the pitch deck
├── src/
│   ├── App.tsx              # Root navigation, Map Home, filters & capture/review orchestration
│   ├── components/
│   │   ├── VoiceCaptureScreen.tsx   # Unified live Camera + Mic capture view
│   │   ├── ReportPreview.tsx        # One-check confirmation, duplicate check & pin adjustment
│   │   ├── NeighbourhoodMap.tsx     # Leaflet map, markers, heatmap & offline tile layer
│   │   ├── CommunityWitnessView.tsx # Neighbour evidence feed & before/after comparisons
│   │   ├── IssueBottomSheet.tsx     # Report details, intelligence ledger & status updates
│   │   ├── PrivateActivityView.tsx  # Local drafts, submitted history & pending sync queue
│   │   └── SettingsView.tsx         # Language, theme, Wispr/Gemini keys, privacy & offline tools
│   ├── lib/
│   │   ├── civicTaxonomy.ts # Shared taxonomy enums, UI mapping & normalizer
│   │   ├── i18n.ts          # Localized category/status/urgency helpers & confirmations
│   │   ├── translations.ts  # 11-language UI dictionaries
│   │   ├── nlpEngine.ts     # Multilingual rules, condition extraction & symptom-vs-cause checks
│   │   ├── geminiEnhancer.ts# /api/analyze + optional Gemini Flash multimodal pipeline
│   │   ├── privacy.ts       # PII redaction, EXIF canvas & video stripping, 80m fuzzing
│   │   └── speechService.ts # Web Speech API + WAV recorder controller
│   └── test/                # Vitest unit & full platform flow tests (14 tests)
├── SUNO_Pitch_Deck.pdf      # Text-first pitch deck PDF
├── docker-compose.yml
├── Dockerfile
└── package.json
```
