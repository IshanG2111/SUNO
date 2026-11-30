import base64
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

SUNO_INTELLIGENCE_SYSTEM_PROMPT = """You are SUNO's Civic Issue Intelligence Engine.

Your task is to understand civic problems reported by residents in India and transform them into structured, accurate, multilingual civic issue records.

The user may provide:
- Voice transcripts.
- Text descriptions.
- Photographs.
- Location information.
- Additional conversational details.

The input may contain Hindi, Hinglish, Bengali, English, or other Indian languages. Users may naturally switch languages within a sentence.

CORE RULES:
1. Understand the meaning of the original report. Do not require English.
2. Preserve the meaning of the user's original description.
3. Do not invent causes, locations, affected people, severity or urgency.
4. Distinguish explicitly reported facts from inferred possibilities.
5. Assign exactly one primary issue type when sufficiently supported.
6. Allow multiple associated conditions where relevant.
7. Keep issue category, severity, urgency and recurrence separate.
8. Do not assume that a symptom establishes its cause.
9. Use "other" ("unknown_issue") or request clarification when the issue cannot be classified reliably.
10. Never silently merge separate issues into one report.
11. Treat image observations as supporting evidence, not definitive proof of the underlying cause.
12. Preserve the original transcript and identify which evidence supports each extracted field.

CLASSIFICATION TAXONOMY:
Roads and Mobility: pothole, cracked_road, damaged_road_surface, broken_footpath, missing_road_sign, traffic_signal_failure, road_obstruction
Water and Drainage: blocked_drain, overflowing_drain, waterlogging, water_leak, sewage_overflow, water_quality_issue
Waste and Cleanliness: overflowing_bin, illegal_dumping, missed_waste_collection, street_litter, construction_waste
Electricity and Lighting: streetlight_failure, exposed_electrical_wire, damaged_electrical_pole, transformer_hazard, other_electrical_infrastructure
Public Spaces: damaged_park, damaged_public_toilet, damaged_bus_stop, damaged_public_property, public_space_obstruction
Public Safety: open_manhole, fallen_tree, dangerous_debris, exposed_hazard, obstructed_public_passage
Environment: air_pollution, noise_pollution, water_body_pollution, damaged_public_greenery
Other: unknown_issue

ASSOCIATED CONDITIONS:
waterlogging, foul_odor, poor_visibility, physical_obstruction, recurring, worsening, contamination, property_damage, traffic_disruption, pedestrian_risk, electrical_risk

SEVERITY: minor, moderate, severe, critical, unknown
URGENCY: low, normal, urgent, immediate_safety_concern, unknown
Do not assign immediate_safety_concern based on exaggerated wording alone. Look for concrete indicators of danger (exposed live wire, open manhole, active immediate threat).

UNCERTAINTY:
If the cause is unclear, do not invent it. Standing water could result from rainfall, blocked drainage or a leaking pipe. Ask a targeted clarification question where this distinction materially affects classification. If two categories remain plausible, provide the best-supported candidate and indicate uncertainty.

OUTPUT:
Return ONLY valid JSON with keys:
primary_category, issue_type, affected_asset, associated_conditions, severity, urgency, affected_users, recurrence, location_clues, evidence, confidence, needs_clarification, clarification_question, alternative_candidate.
Evidence items must use { "field": string, "source": "transcript" | "image" | "location", "excerpt": string }."""

ISSUE_TYPE_TO_DOMAIN: Dict[str, str] = {
    "pothole": "Roads and Mobility",
    "cracked_road": "Roads and Mobility",
    "damaged_road_surface": "Roads and Mobility",
    "broken_footpath": "Roads and Mobility",
    "missing_road_sign": "Roads and Mobility",
    "traffic_signal_failure": "Roads and Mobility",
    "road_obstruction": "Roads and Mobility",
    "blocked_drain": "Water and Drainage",
    "overflowing_drain": "Water and Drainage",
    "waterlogging": "Water and Drainage",
    "water_leak": "Water and Drainage",
    "sewage_overflow": "Water and Drainage",
    "water_quality_issue": "Water and Drainage",
    "overflowing_bin": "Waste and Cleanliness",
    "illegal_dumping": "Waste and Cleanliness",
    "missed_waste_collection": "Waste and Cleanliness",
    "street_litter": "Waste and Cleanliness",
    "construction_waste": "Waste and Cleanliness",
    "streetlight_failure": "Electricity and Lighting",
    "exposed_electrical_wire": "Electricity and Lighting",
    "damaged_electrical_pole": "Electricity and Lighting",
    "transformer_hazard": "Electricity and Lighting",
    "other_electrical_infrastructure": "Electricity and Lighting",
    "damaged_park": "Public Spaces",
    "damaged_public_toilet": "Public Spaces",
    "damaged_bus_stop": "Public Spaces",
    "damaged_public_property": "Public Spaces",
    "public_space_obstruction": "Public Spaces",
    "open_manhole": "Public Safety",
    "fallen_tree": "Public Safety",
    "dangerous_debris": "Public Safety",
    "exposed_hazard": "Public Safety",
    "obstructed_public_passage": "Public Safety",
    "air_pollution": "Environment",
    "noise_pollution": "Environment",
    "water_body_pollution": "Environment",
    "damaged_public_greenery": "Environment",
    "unknown_issue": "Other",
}

VALID_CONDITIONS = {
    "waterlogging",
    "foul_odor",
    "poor_visibility",
    "physical_obstruction",
    "recurring",
    "worsening",
    "contamination",
    "property_damage",
    "traffic_disruption",
    "pedestrian_risk",
    "electrical_risk",
}
VALID_SEVERITIES = {"minor", "moderate", "severe", "critical", "unknown"}
VALID_URGENCIES = {"low", "normal", "urgent", "immediate_safety_concern", "unknown"}
VALID_SOURCES = {"transcript", "image", "location"}


def _decode_data_url_image(data_url: str) -> Optional[Tuple[str, str]]:
    if not data_url.startswith("data:image/"):
        return None
    match = re.match(r"^data:(image/[a-zA-Z0-9.+-]+);base64,(.+)$", data_url, re.DOTALL)
    if not match:
        return None
    mime_type, b64_data = match.group(1), match.group(2).strip()
    try:
        base64.b64decode(b64_data[:64], validate=False)
    except Exception:
        return None
    return mime_type, b64_data


def _extract_clues_py(text: str) -> List[str]:
    clues: List[str] = []
    patterns = [
        r"\b(?:near|outside|opposite|behind|beside|front\s+of|at)\s+([a-zA-Z0-9\u0900-\u09FF\s'-]{3,36}?)(?=[,.]|$|\b(?:aur|and|hai|pe|par|mein)\b)",
        r"([a-zA-Z0-9\u0900-\u09FF\s'-]{3,32}?)\s+(?:ke\s+(?:paas|samne|bahar|peeche)|par|pe)\b",
        r"\b((?:sector|block|phase|ward|lane|gali|street|road|marg|chowk|gate|metro|school|hospital|park|market|mandir)\s*[a-zA-Z0-9-]*)\b",
    ]
    skip = {"yahan", "wahan", "here", "there", "issue", "problem", "paani", "light"}
    for pat in patterns:
        for m in re.finditer(pat, text, re.IGNORECASE):
            cand = re.sub(r"\s+", " ", (m.group(1) or m.group(0))).strip()
            cand = re.sub(r"^(?:the|a|an|ek|yahan|wahan)\s+", "", cand, flags=re.IGNORECASE)
            if 3 <= len(cand) <= 42 and cand.lower() not in skip and cand not in clues:
                clues.append(cand)
    return clues[:3]


def _local_intelligence_py(
    transcript: str,
    images: List[str],
    location_label: Optional[str],
) -> Dict[str, Any]:
    text = transcript.strip()
    rules: List[Tuple[str, str, List[str]]] = [
        ("open_manhole", "manhole", [r"\bopen\s*manhole\b", r"\bkhula\s*main?hole\b", r"खुला\s*मैनहोल"]),
        ("exposed_electrical_wire", "electrical wire", [r"\b(?:live|exposed)\s*wire\b", r"\bspark(?:ing)?\b", r"\bcurrent\s*aa\b", r"बिजली\s*का\s*तार"]),
        ("transformer_hazard", "transformer", [r"\btransformer\b", r"ट्रांसफार्मर"]),
        ("streetlight_failure", "streetlight", [r"\bstreet\s*lights?\b", r"\blamp\s*post\b", r"\blight\s*(?:band|kharab|off|not\s*working)\b", r"स्ट्रीट\s*लाइट", r"স্ট্রিট\s*লাইট"]),
        ("pothole", "road", [r"\bpotholes?\b", r"\bgaddh[ae]?\b", r"\bkhadd[ae]?\b", r"गड्ढ[ाे]", r"গর্ত"]),
        ("damaged_road_surface", "road surface", [r"\broad\s*(?:toot|kharab|broken|damaged|cracked)\b", r"सड़क\s*(?:टूटी|खराब)", r"রাস্তা\s*(?:ভাঙা|খারাপ)"]),
        ("broken_footpath", "footpath", [r"\bfootpath\b", r"\bsidewalk\b", r"फुटपाथ", r"ফুটপাথ"]),
        ("sewage_overflow", "sewer line", [r"\bsew(?:er|age)\b", r"\bgatar\b", r"सीवर"]),
        ("blocked_drain", "drain", [r"\bblocked\s*drain\b", r"\bnaal[iy]\s*(?:jaam|jam|band)\b", r"\bnala\b", r"नाली\s*(?:जाम|बंद)", r"নর্দমা|ড্রেন"]),
        ("water_leak", "water pipeline", [r"\bwater\s*leak\b", r"\bpipe\s*(?:leak|burst|toot|fata)\b", r"\bpaani\s*(?:beh|leak|waste)\b", r"पाइप\s*(?:फट|लीक)"]),
        ("waterlogging", "roadway drainage", [r"\bwater\s*log\w*\b", r"\bstanding\s*water\b", r"\bpaani\s*(?:bhar|jama)\b", r"जलभराव|पानी\s*भर", r"জল\s*জমে|জলমগ্ন"]),
        ("overflowing_bin", "garbage bin", [r"\boverflowing\s*(?:dust)?bin\b", r"\bdustbin\b"]),
        ("illegal_dumping", "street corner", [r"\bgarbage\b", r"\btrash\b", r"\bwaste\b", r"\bkachr[ae]\b", r"\bkood[ae]\b", r"कचरा", r"আবর্জনা|ময়লা"]),
        ("fallen_tree", "tree", [r"\bfallen\s*tree\b", r"पेड़\s*गिर", r"গাছ\s*পড়ে"]),
        ("air_pollution", "air quality", [r"\bgarbage\s*burning\b", r"\bsmoke\b", r"\bdhuan\b"]),
    ]

    issue_type = "unknown_issue"
    affected_asset: Optional[str] = None
    best_hits = 0
    for sub_type, asset, patterns in rules:
        hits = sum(1 for p in patterns if re.search(p, text, re.IGNORECASE))
        if hits > best_hits:
            best_hits = hits
            issue_type = sub_type
            affected_asset = asset

    primary_category = ISSUE_TYPE_TO_DOMAIN.get(issue_type, "Other")
    conditions: List[str] = []
    if issue_type == "waterlogging" or re.search(r"\b(baarish|rain|paani\s*bhar|water\s*log)\b|बारिश", text, re.I):
        conditions.append("waterlogging")
    if re.search(r"\b(raat|night|dark|andher|dikhai\s*nahi)\b|रात|अंधेरा", text, re.I):
        conditions.append("poor_visibility")
    if re.search(r"\b(smell|stink|badboo|foul)\b|बदबू", text, re.I):
        conditions.append("foul_odor")
    if re.search(r"\b(traffic|main\s*road|jam|school|hospital)\b", text, re.I):
        conditions.append("traffic_disruption")
    if re.search(r"\b(school|pedestrian|footpath|bacch|children)\b|स्कूल", text, re.I):
        conditions.append("pedestrian_risk")
    if issue_type in {"exposed_electrical_wire", "transformer_hazard"} or re.search(r"\b(live\s*wire|spark|current|shock)\b", text, re.I):
        conditions.append("electrical_risk")
    recurring = bool(re.search(r"\b(baar\s*baar|every\s*rain|recurring|har\s*baar|again)\b|बार-बार", text, re.I))
    if recurring:
        conditions.append("recurring")

    danger_score = 0
    if issue_type in {"open_manhole", "exposed_electrical_wire", "transformer_hazard"}:
        danger_score += 4
    if "poor_visibility" in conditions:
        danger_score += 2
    if "waterlogging" in conditions:
        danger_score += 2
    if re.search(r"\b(accident|injur|fall|fell|school|hospital)\b|गिर|चोट|स्कूल|अस्पताल", text, re.I):
        danger_score += 3

    if issue_type in {"open_manhole", "exposed_electrical_wire", "transformer_hazard"}:
        severity = "critical"
        urgency = "immediate_safety_concern"
    elif danger_score >= 4:
        severity = "severe"
        urgency = "urgent"
    elif danger_score >= 2 or len(conditions) >= 2:
        severity = "moderate"
        urgency = "normal"
    elif text:
        severity = "minor"
        urgency = "normal"
    else:
        severity = "unknown"
        urgency = "unknown"

    unexplained_water = issue_type == "waterlogging" and not re.search(
        r"\b(baarish|rain|naal[iy]|drain|sewer|pipe|leak)\b|बारिश|नाली|पाइप",
        text,
        re.I,
    )
    needs_clarification = unexplained_water or (issue_type == "unknown_issue" and bool(text))
    clarification_q = None
    alt_candidate = None
    if unexplained_water:
        clarification_q = "Is this standing water due to rainfall, a blocked drain, or a leaking water pipe?"
        alt_candidate = {
            "primary_category": "Water and Drainage",
            "issue_type": "blocked_drain",
            "reason": "Standing water is a symptom that may result from rain, blocked drainage, or a leaking pipe.",
        }
    elif issue_type == "unknown_issue" and text:
        clarification_q = "Could you clarify which civic asset or problem you noticed?"

    clues = _extract_clues_py(text)
    evidence: List[Dict[str, str]] = []
    if text:
        evidence.append({"field": "issue_type", "source": "transcript", "excerpt": text[:120]})
    if clues:
        evidence.append({"field": "location_clues", "source": "transcript", "excerpt": ", ".join(clues)})
    elif location_label:
        evidence.append({"field": "location_clues", "source": "location", "excerpt": location_label})
    if images:
        evidence.append({
            "field": "supporting_visual_evidence",
            "source": "image",
            "excerpt": f"{len(images)} photo(s) attached as supporting evidence",
        })

    return {
        "primary_category": primary_category,
        "issue_type": issue_type,
        "affected_asset": affected_asset,
        "associated_conditions": conditions,
        "severity": severity,
        "urgency": urgency,
        "affected_users": [],
        "recurrence": "recurring" if recurring else "unknown",
        "location_clues": clues,
        "evidence": evidence,
        "confidence": round(min(0.92, 0.55 + best_hits * 0.14), 2) if best_hits > 0 else 0.35,
        "needs_clarification": needs_clarification,
        "clarification_question": clarification_q,
        "alternative_candidate": alt_candidate,
    }


def _normalize_record(raw: Any, fallback: Dict[str, Any]) -> Dict[str, Any]:
    if not isinstance(raw, dict):
        return fallback
    issue_type = str(raw.get("issue_type") or "")
    if issue_type not in ISSUE_TYPE_TO_DOMAIN:
        issue_type = fallback["issue_type"]
    primary_category = ISSUE_TYPE_TO_DOMAIN.get(issue_type, fallback["primary_category"])

    conds = [c for c in (raw.get("associated_conditions") or []) if c in VALID_CONDITIONS]
    severity = raw.get("severity") if raw.get("severity") in VALID_SEVERITIES else fallback["severity"]
    urgency = raw.get("urgency") if raw.get("urgency") in VALID_URGENCIES else fallback["urgency"]
    recurrence = raw.get("recurrence") if raw.get("recurrence") in {"one_time", "recurring", "unknown"} else fallback["recurrence"]

    evidence_out: List[Dict[str, str]] = []
    for item in raw.get("evidence") or []:
        if isinstance(item, dict) and item.get("excerpt"):
            src = item.get("source") if item.get("source") in VALID_SOURCES else "transcript"
            evidence_out.append({
                "field": str(item.get("field") or "issue"),
                "source": str(src),
                "excerpt": str(item.get("excerpt"))[:180],
            })
    if not evidence_out:
        evidence_out = fallback["evidence"]

    try:
        conf = max(0.0, min(1.0, float(raw.get("confidence", fallback["confidence"]))))
    except Exception:
        conf = fallback["confidence"]

    alt_raw = raw.get("alternative_candidate")
    alt_out = None
    if isinstance(alt_raw, dict) and alt_raw.get("issue_type") in ISSUE_TYPE_TO_DOMAIN:
        at = str(alt_raw["issue_type"])
        alt_out = {
            "primary_category": ISSUE_TYPE_TO_DOMAIN[at],
            "issue_type": at,
            "reason": str(alt_raw.get("reason") or "Alternative candidate identified"),
        }
    elif fallback.get("alternative_candidate") and bool(raw.get("needs_clarification")):
        alt_out = fallback["alternative_candidate"]

    return {
        "primary_category": primary_category,
        "issue_type": issue_type,
        "affected_asset": raw.get("affected_asset") or fallback.get("affected_asset"),
        "associated_conditions": list(dict.fromkeys(conds)),
        "severity": severity,
        "urgency": urgency,
        "affected_users": [str(u).strip() for u in (raw.get("affected_users") or []) if str(u).strip()][:4],
        "recurrence": recurrence,
        "location_clues": [str(l).strip() for l in (raw.get("location_clues") or fallback["location_clues"]) if str(l).strip()][:3],
        "evidence": evidence_out,
        "confidence": round(conf, 2),
        "needs_clarification": bool(raw.get("needs_clarification", fallback["needs_clarification"])),
        "clarification_question": raw.get("clarification_question") or (fallback.get("clarification_question") if raw.get("needs_clarification") else None),
        "alternative_candidate": alt_out,
    }


def analyze_issue_intelligence(
    transcript: str,
    images: Optional[List[str]] = None,
    location_hint: Optional[str] = None,
    gemini_api_key: Optional[str] = None,
) -> Dict[str, Any]:
    imgs = [img for img in (images or []) if isinstance(img, str) and img.strip()][:3]
    fallback = _local_intelligence_py(transcript, imgs, location_hint)

    token = (gemini_api_key or os.environ.get("GEMINI_API_KEY", "")).strip()
    if not token or (not transcript.strip() and not imgs):
        return {"intelligence": fallback, "usedCloudAi": False}

    parts: List[Dict[str, Any]] = [
        {
            "text": (
                f"{SUNO_INTELLIGENCE_SYSTEM_PROMPT}\n\n"
                f"INPUT:\n"
                f"- Transcript/Text: {json.dumps(transcript.strip())}\n"
                f"- Location context: {json.dumps(location_hint or 'Not specified')}\n"
                f"- Attached photos count: {len(imgs)}\n"
                f"Return ONLY valid JSON."
            )
        }
    ]
    for data_url in imgs:
        decoded = _decode_data_url_image(data_url)
        if decoded:
            mime_type, b64_data = decoded
            parts.append({"inlineData": {"mimeType": mime_type, "data": b64_data}})

    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={urllib.parse.quote(token) if hasattr(urllib, 'parse') else token}",
        data=json.dumps({
            "contents": [{"parts": parts}],
            "generationConfig": {
                "temperature": 0.1,
                "responseMimeType": "application/json",
            },
        }).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw_resp = json.loads(resp.read().decode("utf-8"))
            text_out = (
                raw_resp.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
            )
            if not text_out:
                return {"intelligence": fallback, "usedCloudAi": False}
            parsed = json.loads(text_out)
            normalized = _normalize_record(parsed, fallback)
            return {"intelligence": normalized, "usedCloudAi": True}
    except Exception:
        return {"intelligence": fallback, "usedCloudAi": False}
