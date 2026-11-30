# SUNO Pitch Deck (Text-First Deck Copy)

---

## Slide 1: Title & Overview

**SUNO: Multilingual Civic Memory for Indian Neighbourhoods**
Speak. Capture. Map. Resolve.

- Voice-first, Snapchat-style camera and mic civic reporting in 11 Indian languages.
- Structured multilingual Civic Issue Intelligence Engine with privacy-by-design safeguards.
- Offline-first Progressive Web architecture powered by React, FastAPI, SQLite, and Docker Compose.

---

## Slide 2: Problem & Solution

### Who Has the Problem
1. **Everyday urban and semi-urban residents in India:** Commuters on two-wheelers, pedestrians, parents near schools, shopkeepers, and senior citizens facing potholes, open manholes, waterlogging, leaking pipes, overflowing garbage, and broken streetlights.
2. **Resident Welfare Associations (RWAs) and Ward Engineers:** RWAs struggle to assemble scattered complaints into documented patterns; ward offices receive duplicate, unverified, English-only tickets with poor location context and zero before/after repair proof.

### Why Existing Tools Fail
- Complex English web forms exclude non-English speakers and mixed-language (Hinglish/Bengali/regional) residents.
- Mandatory personal logins or unredacted transcripts expose residents' phone numbers, apartment numbers, and identity publicly.
- Isolated complaint tickets lose neighbourhood memory, so recurring monsoon waterlogging or dark-street hazards get re-reported from scratch every season.

### How SUNO Solves It
- **One-Tap Camera + Mic Capture:** Pressing **Report an issue** opens a live camera viewfinder with simultaneous live speech dictation (browser mic, Wispr Flow hotkey `Ctrl + Win`, or phone keyboard mic). Residents capture a frame and speak naturally without filling tedious fields first.
- **Civic Issue Intelligence Engine:** Understands Hindi, Hinglish, Bengali, English, Marathi, Tamil, Telugu, Kannada, Gujarati, Malayalam, Punjabi, and Odia across 8 domains and 37 issue sub-types. Separates issue type, severity, urgency, and recurrence, and asks targeted cause questions instead of guessing (for example, distinguishing rainfall vs blocked drain vs leaking pipe for standing water).
- **Privacy & Collective Memory:** Automatically strips EXIF/GPS photo metadata, redacts phone numbers and private residence numbers, clusters nearby duplicates within 180m so residents add evidence to existing reports, and compiles exportable Evidence Briefs with Before/After verification.

---

## Slide 3: Product Workflow & Core Safeguards

1. **Capture (10 seconds):** Tap **Report an issue**, frame hazard on live camera, speak or dictate, tap the shutter.
2. **One Quick Check:** Review extracted sub-type, conditions (`waterlogging`, `poor_visibility`, `pedestrian_risk`), source provenance (`transcript`, `image`, `location`), duplicate match check, and optional 80m privacy fuzzing.
3. **Public Map & Corroboration:** Published anonymously as `"Anonymous reporter"` on the Leaflet neighbourhood map with live filters, heatmap, and recurring hotspot rings.
4. **Honest Resolution Verification:** Reports never jump silently to fixed; neighbours contribute `Still exists`, `Getting worse`, follow-up photos, and `Suggest fixed` leading to before/after verified resolution.

---

## Slide 4: Who It Is For & Market Opportunity

### Target User Segments
- **Primary Reporters:** Smartphone-owning residents and daily commuters reporting street hazards in their spoken language.
- **Community Multipliers (Power Users):** Resident Welfare Associations (RWAs), apartment managing committees, and local civic volunteer groups using SUNO's Collective Evidence Briefs and Neighbourhood Pulse metrics to coordinate ward follow-ups.
- **Civic Consumers:** Municipal ward supervisors, corporators' offices, and local journalists reviewing deduplicated hotspot clusters and photo-backed repair history.

### Market Size
- **Broad Digital Base:** 500M+ urban and semi-urban Indian smartphone/internet users across 4,000+ cities and 7,900+ urban local bodies; regional-language and voice-preferred internet users make up the majority of new civic technology adopters.
- **Serviceable Beachhead:** ~15M+ smartphone-connected households across Metro Tier-1 RWA colonies and transit corridors (Delhi NCR, Bengaluru, Mumbai, Pune, Kolkata, Hyderabad, Chennai) dealing with daily road, drainage, waste, and lighting complaints.
- **Initial Pilot Footprint:** 2,500+ active ward residents across 5 dense pilot wards (~500 active reporters per ward unlocks high-signal hotspot clustering, duplicate deduplication, and neighbourhood verification).

---

## Slide 5: Technical Dependencies & Cost / Outage Resilience

SUNO separates fast offline utility from optional cloud AI so no single external vendor cost spike or outage can break civic reporting.

| Dependency | Primary Usage in SUNO | Optional Paid / Cloud Layer | What Happens If It Becomes Costly or Stops Working |
| :--- | :--- | :--- | :--- |
| **Voice Input** | Browser Web Speech API, native mobile keyboard mic, Wispr Flow Desktop (`Ctrl + Win`) at zero API cost | Wispr Flow REST API (`/api/transcribe/wispr`) for noisy audio transcription | Falls back cleanly to zero-cost local Wispr Flow hotkey dictation, phone Gboard/iOS voice-to-text, or browser Web Speech capture without losing functionality. |
| **Civic Issue Intelligence** | `POST /api/analyze` multimodal structured classification (`backend/intelligence.py`) | Gemini 2.0 Flash (`GEMINI_API_KEY`) for multimodal image + transcript + location extraction | Instantly falls back (<5ms) to SUNO's deterministic local multilingual rule engine in both Python (`backend/intelligence.py`) and TypeScript (`src/lib/nlpEngine.ts`) across all 37 issue types, 11 conditions, PII redaction, and causal clarification rules at zero per-call cost. |
| **Mapping & Geolocation** | Leaflet open-source map engine + OpenStreetMap tiles + browser `navigator.geolocation` | External OSM raster tile servers | Renders an offline Canvas Cartographic Grid Tile Fallback (`createCartographicFallbackLayer`) and lets residents drag the pin manually or pick landmarks offline. |
| **Persistence & Sync** | FastAPI + SQLite (`suno-api`) via Docker Compose + client `localStorage` | Single VPS / municipal host | Client operates offline-first (`Pending Sync` queue with idempotent `clientRequestId`), syncing safely whenever backend connectivity resumes. |

---

## Slide 6: Launch Plan (Reaching First Users & Growing Density)

Civic maps only become valuable when local density is high, so SUNO grows **ward-by-ward** rather than via broad unfocused ads.

### Phase 1 (Weeks 1-4): Seed 3 to 5 High-Density Pilot Wards
- Partner directly with 3 to 5 active RWAs (e.g., South Delhi neighbourhoods like Malviya Nagar / Shivalik / Khirki Extension) and college NSS volunteer groups.
- Host 2-hour "Walk & Speak" civic audits with committee members to map existing potholes, open drains, dark stretches, and waste black spots, establishing a live 100+ issue baseline per ward before opening broadly.

### Phase 2 (Months 2-3): Hyperlocal Physical + WhatsApp Loops
- Place weatherproof QR stickers near chronic street pain points and RWA noticeboards linking straight to that colony's SUNO map (`10-second capture: scan -> camera+voice -> confirm`).
- Drive organic pull through colony WhatsApp groups: every SUNO Collective Evidence Brief formats an anonymous, shareable summary + photo proof that volunteers circulate in RWA chats, turning passive readers into corroborators (`+Still exists` / `+Photo`).

### Phase 3 (Months 4-6): Accountability Flywheel & City Expansion
- Publicize `Verified Resolved` Before/After sliders back to participating wards so residents see visible repair outcomes rather than silent ticket black holes.
- Replicate the RWA + student audit playbook into 10 additional metro wards, adding local NGO partnerships focused on monsoon waterlogging and pedestrian safety ahead of municipal budget cycles.

---

## Slide 7: Architecture & Proof of Implementation

- **Full-Stack Delivery:** Built and running via `docker compose up -d --build` (`suno-api` FastAPI + SQLite backend, `suno-app` Nginx React 19 SPA on port `8080`).
- **Verified Codebase:** Automated `tsc -b`, Vite production bundle, and 14 Vitest unit & end-to-end tests covering Hinglish/Bengali/regional NLP, standing-water uncertainty checks, privacy EXIF/PII guards, Snapchat-style camera+mic capture, offline sync, and live 11-language UI switching.
