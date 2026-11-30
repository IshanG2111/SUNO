import json
import os
import re
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel
from intelligence import analyze_issue_intelligence

DB_PATH = os.environ.get("SUNO_DB_PATH", "/data/suno.db")

app = FastAPI(title="SUNO Civic Intelligence API", version="1.0.0")


def get_conn() -> sqlite3.Connection:
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_conn()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS public_issues (
                id TEXT PRIMARY KEY,
                client_request_id TEXT UNIQUE,
                payload_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS private_reporter_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                issue_id TEXT NOT NULL,
                device_token TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


init_db()


def redact_pii_server(text: str) -> str:
    text = re.sub(r"(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b|\b\d{10}\b", "[redacted phone]", text)
    text = re.sub(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", "[redacted email]", text)
    text = re.sub(
        r"\b(?:flat|house|makaan|room|apt|apartment)\s*(?:no\.?|number|#)?\s*[A-Za-z0-9-]{1,6}\b",
        "[redacted residence]",
        text,
        flags=re.IGNORECASE,
    )
    return text


def sanitize_public_issue(payload: Dict[str, Any], is_owner: bool = False) -> Dict[str, Any]:
    clean = dict(payload)
    clean["reporterDisplay"] = "Anonymous reporter"
    clean["createdByMe"] = is_owner
    if isinstance(clean.get("summary"), str):
        clean["summary"] = redact_pii_server(clean["summary"])
    if isinstance(clean.get("sanitizedTranscript"), str):
        clean["sanitizedTranscript"] = redact_pii_server(clean["sanitizedTranscript"])
    clean.pop("deviceToken", None)
    clean.pop("privateUserId", None)
    return clean


class ContributionInput(BaseModel):
    signal: str
    note: Optional[str] = None
    photoUrl: Optional[str] = None
    caption: Optional[str] = None


class WisprTranscribeInput(BaseModel):
    audioBase64: str
    languages: Optional[List[str]] = None
    contextHint: Optional[str] = None


class AnalyzeIssueInput(BaseModel):
    transcript: str = ""
    images: Optional[List[str]] = None
    locationLabel: Optional[str] = None


@app.post("/api/analyze")
def analyze_issue(
    body: AnalyzeIssueInput,
    x_gemini_api_key: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    sanitized_text = redact_pii_server(body.transcript or "")
    return analyze_issue_intelligence(
        transcript=sanitized_text,
        images=body.images,
        location_hint=body.locationLabel,
        gemini_api_key=x_gemini_api_key,
    )


WISPR_API_URL = os.environ.get(
    "WISPR_FLOW_API_URL", "https://platform-api.wisprflow.ai/api/v1/api"
)


@app.post("/api/transcribe/wispr")
def transcribe_wispr(
    body: WisprTranscribeInput,
    x_wispr_api_key: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    token = (x_wispr_api_key or os.environ.get("WISPR_FLOW_API_KEY", "")).strip()
    if not token:
        raise HTTPException(
            status_code=400,
            detail=(
                "No Wispr Flow API key set. You can use Wispr Flow Desktop Dictation mode "
                "directly with your system hotkey without an API key, or add a Wispr API key in Settings."
            ),
        )
    if not body.audioBase64:
        raise HTTPException(status_code=400, detail="Missing audio payload")

    req_payload = {
        "audio": body.audioBase64,
        "language": body.languages or ["hi", "en"],
        "context": {
            "app": {"name": "SUNO", "type": "other"},
            "dictionary_context": [
                "pothole",
                "nala",
                "waterlogging",
                "kachra",
                "streetlight",
                "footpath",
                "manhole",
                "chowk",
                "marg",
                "gali",
            ],
        },
    }
    req = urllib.request.Request(
        WISPR_API_URL,
        data=json.dumps(req_payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
            return {
                "text": raw.get("text", ""),
                "detected_language": raw.get("detected_language"),
            }
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="ignore")
        raise HTTPException(
            status_code=502,
            detail=f"Wispr Flow API rejected request ({exc.code}): {err_body[:180]}",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Could not reach Wispr Flow API: {exc}",
        ) from exc


@app.get("/api/health")
def health() -> Dict[str, str]:
    return {"status": "ok", "service": "suno-api"}


@app.get("/api/issues")
def list_issues(x_suno_device_token: Optional[str] = Header(default=None)) -> Dict[str, List[Dict[str, Any]]]:
    conn = get_conn()
    try:
        owner_ids = set()
        if x_suno_device_token:
            rows = conn.execute(
                "SELECT issue_id FROM private_reporter_records WHERE device_token = ?",
                (x_suno_device_token,),
            ).fetchall()
            owner_ids = {r["issue_id"] for r in rows}

        issue_rows = conn.execute(
            "SELECT id, payload_json FROM public_issues ORDER BY created_at DESC"
        ).fetchall()
        issues = []
        for row in issue_rows:
            payload = json.loads(row["payload_json"])
            issues.append(sanitize_public_issue(payload, is_owner=(row["id"] in owner_ids)))
        return {"issues": issues}
    finally:
        conn.close()


@app.post("/api/issues", status_code=201)
def create_issue(
    payload: Dict[str, Any],
    x_suno_device_token: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    issue_id = str(payload.get("id") or "")
    if not issue_id:
        raise HTTPException(status_code=400, detail="Missing report id")

    client_request_id = payload.get("clientRequestId")
    now_iso = datetime.now(timezone.utc).isoformat()

    conn = get_conn()
    try:
        # Duplicate prevention on offline retries via idempotent clientRequestId
        if client_request_id:
            existing = conn.execute(
                "SELECT payload_json FROM public_issues WHERE client_request_id = ?",
                (client_request_id,),
            ).fetchone()
            if existing:
                return {
                    "issue": sanitize_public_issue(
                        json.loads(existing["payload_json"]),
                        is_owner=True,
                    )
                }

        sanitized = sanitize_public_issue(payload, is_owner=False)
        sanitized["syncState"] = "synced"
        sanitized["provenance"] = "real_submission"
        sanitized["createdAt"] = sanitized.get("createdAt") or now_iso
        sanitized["updatedAt"] = now_iso

        conn.execute(
            """
            INSERT OR REPLACE INTO public_issues (id, client_request_id, payload_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                issue_id,
                client_request_id,
                json.dumps(sanitized),
                sanitized["createdAt"],
                sanitized["updatedAt"],
            ),
        )

        if x_suno_device_token:
            conn.execute(
                """
                INSERT INTO private_reporter_records (issue_id, device_token, created_at)
                VALUES (?, ?, ?)
                """,
                (issue_id, x_suno_device_token, now_iso),
            )
        conn.commit()
        return {"issue": sanitize_public_issue(sanitized, is_owner=True)}
    finally:
        conn.close()


@app.post("/api/issues/{issue_id}/contributions")
def add_contribution(
    issue_id: str,
    body: ContributionInput,
    x_suno_device_token: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT payload_json FROM public_issues WHERE id = ?",
            (issue_id,),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Issue not found")

        issue = json.loads(row["payload_json"])
        now_iso = datetime.now(timezone.utc).isoformat()

        counts = issue.setdefault(
            "signalCounts",
            {
                "still_exists": 0,
                "getting_worse": 0,
                "added_evidence": 0,
                "report_changed": 0,
                "suggest_fixed": 0,
            },
        )
        if body.signal in counts:
            counts[body.signal] += 1

        issue["corroborationCount"] = int(issue.get("corroborationCount", 1)) + 1
        issue["updatedAt"] = now_iso

        clean_note = redact_pii_server(body.note) if body.note else None
        issue.setdefault("contributions", []).insert(
            0,
            {
                "id": f"corr-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
                "signal": body.signal,
                "note": clean_note,
                "photoUrl": body.photoUrl,
                "timestamp": now_iso,
                "provenance": "real_submission",
                "contributorLabel": "Anonymous neighbour",
            },
        )

        if body.photoUrl:
            ev_type = "repair_proof" if body.signal == "suggest_fixed" else "follow_up"
            issue.setdefault("evidence", []).append(
                {
                    "id": f"ev-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
                    "url": body.photoUrl,
                    "evidenceType": ev_type,
                    "capturedAt": now_iso,
                    "exifStripped": True,
                    "privacyBlurred": False,
                    "provenance": "real_submission",
                    "caption": body.caption or clean_note or "Community follow-up evidence",
                }
            )

        if body.signal == "suggest_fixed":
            if counts.get("suggest_fixed", 0) >= 2 and body.photoUrl:
                issue["resolutionState"] = "community_verified"
            else:
                issue["resolutionState"] = "verification_pending"

        conn.execute(
            "UPDATE public_issues SET payload_json = ?, updated_at = ? WHERE id = ?",
            (json.dumps(issue), now_iso, issue_id),
        )
        conn.commit()
        owner_row = None
        if x_suno_device_token:
            owner_row = conn.execute(
                "SELECT 1 FROM private_reporter_records WHERE issue_id = ? AND device_token = ?",
                (issue_id, x_suno_device_token),
            ).fetchone()
        return {"issue": sanitize_public_issue(issue, is_owner=bool(owner_row))}
    finally:
        conn.close()


@app.delete("/api/issues/{issue_id}")
def delete_own_issue(
    issue_id: str,
    x_suno_device_token: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    if not x_suno_device_token:
        raise HTTPException(status_code=403, detail="Private device token required")
    conn = get_conn()
    try:
        owner = conn.execute(
            "SELECT 1 FROM private_reporter_records WHERE issue_id = ? AND device_token = ?",
            (issue_id, x_suno_device_token),
        ).fetchone()
        if not owner:
            raise HTTPException(status_code=403, detail="Only the creator device can remove this report")
        conn.execute("DELETE FROM public_issues WHERE id = ?", (issue_id,))
        conn.execute("DELETE FROM private_reporter_records WHERE issue_id = ?", (issue_id,))
        conn.commit()
        return {"deleted": issue_id}
    finally:
        conn.close()
