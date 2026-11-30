import type {
  AssociatedCondition,
  CivicCategory,
  CivicIssueIntelligenceRecord,
  EvidenceSource,
  IntelligenceFieldEvidence,
  IntelligenceUrgency,
  IssueSeverity,
  IssueSubType,
  PrimaryCategoryDomain,
  UrgencyLevel,
} from '../types/suno';

export const SUNO_INTELLIGENCE_SYSTEM_PROMPT = `You are SUNO's Civic Issue Intelligence Engine.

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
{
  "primary_category": PrimaryCategoryDomain,
  "issue_type": IssueSubType,
  "affected_asset": string | null,
  "associated_conditions": AssociatedCondition[],
  "severity": "minor" | "moderate" | "severe" | "critical" | "unknown",
  "urgency": "low" | "normal" | "urgent" | "immediate_safety_concern" | "unknown",
  "affected_users": string[],
  "recurrence": "one_time" | "recurring" | "unknown",
  "location_clues": string[],
  "evidence": [{ "field": string, "source": "transcript" | "image" | "location", "excerpt": string }],
  "confidence": number,
  "needs_clarification": boolean,
  "clarification_question": string | null,
  "alternative_candidate": { "primary_category": PrimaryCategoryDomain, "issue_type": IssueSubType, "reason": string } | null
}`;

export const ISSUE_TYPES_BY_DOMAIN: Record<PrimaryCategoryDomain, IssueSubType[]> = {
  'Roads and Mobility': [
    'pothole',
    'cracked_road',
    'damaged_road_surface',
    'broken_footpath',
    'missing_road_sign',
    'traffic_signal_failure',
    'road_obstruction',
  ],
  'Water and Drainage': [
    'blocked_drain',
    'overflowing_drain',
    'waterlogging',
    'water_leak',
    'sewage_overflow',
    'water_quality_issue',
  ],
  'Waste and Cleanliness': [
    'overflowing_bin',
    'illegal_dumping',
    'missed_waste_collection',
    'street_litter',
    'construction_waste',
  ],
  'Electricity and Lighting': [
    'streetlight_failure',
    'exposed_electrical_wire',
    'damaged_electrical_pole',
    'transformer_hazard',
    'other_electrical_infrastructure',
  ],
  'Public Spaces': [
    'damaged_park',
    'damaged_public_toilet',
    'damaged_bus_stop',
    'damaged_public_property',
    'public_space_obstruction',
  ],
  'Public Safety': [
    'open_manhole',
    'fallen_tree',
    'dangerous_debris',
    'exposed_hazard',
    'obstructed_public_passage',
  ],
  Environment: [
    'air_pollution',
    'noise_pollution',
    'water_body_pollution',
    'damaged_public_greenery',
  ],
  Other: ['unknown_issue'],
};

const VALID_DOMAINS = new Set<PrimaryCategoryDomain>(
  Object.keys(ISSUE_TYPES_BY_DOMAIN) as PrimaryCategoryDomain[],
);

const DOMAIN_FOR_SUBTYPE = new Map<IssueSubType, PrimaryCategoryDomain>(
  (Object.entries(ISSUE_TYPES_BY_DOMAIN) as Array<[PrimaryCategoryDomain, IssueSubType[]]>).flatMap(
    ([domain, types]) => types.map((t) => [t, domain] as const),
  ),
);

const VALID_CONDITIONS = new Set<AssociatedCondition>([
  'waterlogging',
  'foul_odor',
  'poor_visibility',
  'physical_obstruction',
  'recurring',
  'worsening',
  'contamination',
  'property_damage',
  'traffic_disruption',
  'pedestrian_risk',
  'electrical_risk',
]);

const VALID_SEVERITIES = new Set<IssueSeverity>([
  'minor',
  'moderate',
  'severe',
  'critical',
  'unknown',
]);

const VALID_URGENCIES = new Set<IntelligenceUrgency>([
  'low',
  'normal',
  'urgent',
  'immediate_safety_concern',
  'unknown',
]);

const VALID_EVIDENCE_SOURCES = new Set<EvidenceSource>([
  'transcript',
  'image',
  'location',
]);

export const ISSUE_SUBTYPE_LABELS: Record<IssueSubType, string> = {
  pothole: 'Pothole',
  cracked_road: 'Cracked Road',
  damaged_road_surface: 'Damaged Road Surface',
  broken_footpath: 'Broken Footpath',
  missing_road_sign: 'Missing Road Sign',
  traffic_signal_failure: 'Traffic Signal Failure',
  road_obstruction: 'Road Obstruction',
  blocked_drain: 'Blocked Drain',
  overflowing_drain: 'Overflowing Drain',
  waterlogging: 'Waterlogging',
  water_leak: 'Water Leak',
  sewage_overflow: 'Sewage Overflow',
  water_quality_issue: 'Water Quality Issue',
  overflowing_bin: 'Overflowing Bin',
  illegal_dumping: 'Illegal Dumping',
  missed_waste_collection: 'Missed Waste Collection',
  street_litter: 'Street Litter',
  construction_waste: 'Construction Waste',
  streetlight_failure: 'Streetlight Failure',
  exposed_electrical_wire: 'Exposed Electrical Wire',
  damaged_electrical_pole: 'Damaged Electrical Pole',
  transformer_hazard: 'Transformer Hazard',
  other_electrical_infrastructure: 'Electrical Infrastructure Issue',
  damaged_park: 'Damaged Park',
  damaged_public_toilet: 'Damaged Public Toilet',
  damaged_bus_stop: 'Damaged Bus Stop',
  damaged_public_property: 'Damaged Public Property',
  public_space_obstruction: 'Public Space Obstruction',
  open_manhole: 'Open Manhole',
  fallen_tree: 'Fallen Tree',
  dangerous_debris: 'Dangerous Debris',
  exposed_hazard: 'Exposed Hazard',
  obstructed_public_passage: 'Obstructed Public Passage',
  air_pollution: 'Air Pollution / Burning',
  noise_pollution: 'Noise Pollution',
  water_body_pollution: 'Water Body Pollution',
  damaged_public_greenery: 'Damaged Public Greenery',
  unknown_issue: 'Needs Clarification',
};

export const CONDITION_LABELS: Record<AssociatedCondition, string> = {
  waterlogging: 'Waterlogging',
  foul_odor: 'Foul odor',
  poor_visibility: 'Poor visibility',
  physical_obstruction: 'Physical obstruction',
  recurring: 'Recurring',
  worsening: 'Worsening',
  contamination: 'Contamination',
  property_damage: 'Property damage',
  traffic_disruption: 'Traffic disruption',
  pedestrian_risk: 'Pedestrian risk',
  electrical_risk: 'Electrical risk',
};

export const SEVERITY_LABELS: Record<IssueSeverity, string> = {
  minor: 'Minor',
  moderate: 'Moderate',
  severe: 'Severe',
  critical: 'Critical',
  unknown: 'Unknown severity',
};

export const INTELLIGENCE_URGENCY_LABELS: Record<IntelligenceUrgency, string> = {
  low: 'Low urgency',
  normal: 'Normal',
  urgent: 'Urgent',
  immediate_safety_concern: 'Immediate safety concern',
  unknown: 'Unassessed urgency',
};

export function mapIssueTypeToUiCategory(
  issueType: IssueSubType,
  primaryCategory?: PrimaryCategoryDomain,
): CivicCategory {
  switch (issueType) {
    case 'pothole':
    case 'cracked_road':
    case 'damaged_road_surface':
      return 'pothole';
    case 'broken_footpath':
    case 'damaged_park':
    case 'damaged_public_toilet':
    case 'damaged_bus_stop':
    case 'damaged_public_property':
    case 'public_space_obstruction':
      return 'footpath';
    case 'blocked_drain':
    case 'overflowing_drain':
    case 'waterlogging':
    case 'sewage_overflow':
      return 'blocked_drain';
    case 'water_leak':
    case 'water_quality_issue':
      return 'water_leak';
    case 'overflowing_bin':
    case 'illegal_dumping':
    case 'missed_waste_collection':
    case 'street_litter':
    case 'construction_waste':
    case 'water_body_pollution':
      return 'garbage';
    case 'streetlight_failure':
    case 'damaged_electrical_pole':
    case 'other_electrical_infrastructure':
    case 'traffic_signal_failure':
      return 'streetlight';
    case 'exposed_electrical_wire':
    case 'transformer_hazard':
    case 'open_manhole':
    case 'fallen_tree':
    case 'dangerous_debris':
    case 'exposed_hazard':
    case 'obstructed_public_passage':
    case 'road_obstruction':
    case 'missing_road_sign':
      return 'public_hazard';
    case 'unknown_issue':
    case 'air_pollution':
    case 'noise_pollution':
    case 'damaged_public_greenery':
    default:
      if (primaryCategory === 'Roads and Mobility') return 'pothole';
      if (primaryCategory === 'Water and Drainage') return 'blocked_drain';
      if (primaryCategory === 'Waste and Cleanliness') return 'garbage';
      if (primaryCategory === 'Electricity and Lighting') return 'streetlight';
      if (primaryCategory === 'Public Safety') return 'public_hazard';
      return 'other';
  }
}

export function mapUiCategoryToDefaultSubType(category: CivicCategory): {
  primary_category: PrimaryCategoryDomain;
  issue_type: IssueSubType;
} {
  switch (category) {
    case 'pothole':
      return { primary_category: 'Roads and Mobility', issue_type: 'pothole' };
    case 'garbage':
      return { primary_category: 'Waste and Cleanliness', issue_type: 'illegal_dumping' };
    case 'blocked_drain':
      return { primary_category: 'Water and Drainage', issue_type: 'blocked_drain' };
    case 'water_leak':
      return { primary_category: 'Water and Drainage', issue_type: 'water_leak' };
    case 'streetlight':
      return {
        primary_category: 'Electricity and Lighting',
        issue_type: 'streetlight_failure',
      };
    case 'footpath':
      return { primary_category: 'Roads and Mobility', issue_type: 'broken_footpath' };
    case 'public_hazard':
      return { primary_category: 'Public Safety', issue_type: 'exposed_hazard' };
    case 'other':
    default:
      return { primary_category: 'Other', issue_type: 'unknown_issue' };
  }
}

export function mapIntelligenceUrgencyToUi(
  urgency: IntelligenceUrgency,
  severity: IssueSeverity,
): UrgencyLevel {
  if (urgency === 'immediate_safety_concern' || urgency === 'urgent') {
    return 'urgent';
  }
  if (severity === 'critical' || severity === 'severe') {
    return 'elevated';
  }
  return 'normal';
}

export function normalizeIntelligenceRecord(
  raw: unknown,
  fallback?: CivicIssueIntelligenceRecord,
): CivicIssueIntelligenceRecord | undefined {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  const rawIssueType = String(obj.issue_type || '') as IssueSubType;
  const mappedDomain = DOMAIN_FOR_SUBTYPE.get(rawIssueType);
  const issue_type: IssueSubType = mappedDomain
    ? rawIssueType
    : (fallback?.issue_type ?? 'unknown_issue');

  const rawDomain = String(obj.primary_category || '') as PrimaryCategoryDomain;
  const primary_category: PrimaryCategoryDomain =
    mappedDomain ??
    (VALID_DOMAINS.has(rawDomain)
      ? rawDomain
      : (fallback?.primary_category ?? 'Other'));

  const associated_conditions = Array.isArray(obj.associated_conditions)
    ? Array.from(
        new Set(
          obj.associated_conditions.filter((c): c is AssociatedCondition =>
            VALID_CONDITIONS.has(c as AssociatedCondition),
          ),
        ),
      )
    : (fallback?.associated_conditions ?? []);

  const severity = VALID_SEVERITIES.has(obj.severity as IssueSeverity)
    ? (obj.severity as IssueSeverity)
    : (fallback?.severity ?? 'unknown');

  const urgency = VALID_URGENCIES.has(obj.urgency as IntelligenceUrgency)
    ? (obj.urgency as IntelligenceUrgency)
    : (fallback?.urgency ?? 'unknown');

  const recurrence =
    obj.recurrence === 'one_time' ||
    obj.recurrence === 'recurring' ||
    obj.recurrence === 'unknown'
      ? obj.recurrence
      : (fallback?.recurrence ?? 'unknown');

  const evidence: IntelligenceFieldEvidence[] = Array.isArray(obj.evidence)
    ? obj.evidence
        .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .map((e) => ({
          field: String(e.field || 'issue'),
          source: VALID_EVIDENCE_SOURCES.has(e.source as EvidenceSource)
            ? (e.source as EvidenceSource)
            : 'transcript',
          excerpt: String(e.excerpt || '').slice(0, 180),
        }))
        .filter((e) => e.excerpt.length > 0)
    : (fallback?.evidence ?? []);

  const rawConf = typeof obj.confidence === 'number' ? obj.confidence : NaN;
  const confidence = Number.isFinite(rawConf)
    ? Number(Math.max(0, Math.min(1, rawConf)).toFixed(2))
    : (fallback?.confidence ?? 0.5);

  const altRaw =
    obj.alternative_candidate && typeof obj.alternative_candidate === 'object'
      ? (obj.alternative_candidate as Record<string, unknown>)
      : null;
  const altType = altRaw?.issue_type as IssueSubType | undefined;
  const altDomain = altType ? DOMAIN_FOR_SUBTYPE.get(altType) : undefined;

  return {
    primary_category,
    issue_type,
    affected_asset:
      typeof obj.affected_asset === 'string' && obj.affected_asset.trim()
        ? obj.affected_asset.trim()
        : (fallback?.affected_asset ?? null),
    associated_conditions,
    severity,
    urgency,
    affected_users: Array.isArray(obj.affected_users)
      ? obj.affected_users.map((u) => String(u).trim()).filter(Boolean).slice(0, 4)
      : (fallback?.affected_users ?? []),
    recurrence,
    location_clues: Array.isArray(obj.location_clues)
      ? obj.location_clues.map((l) => String(l).trim()).filter(Boolean).slice(0, 3)
      : (fallback?.location_clues ?? []),
    evidence,
    confidence,
    needs_clarification:
      typeof obj.needs_clarification === 'boolean'
        ? obj.needs_clarification
        : (fallback?.needs_clarification ?? false),
    clarification_question:
      typeof obj.clarification_question === 'string' && obj.clarification_question.trim()
        ? obj.clarification_question.trim()
        : (fallback?.clarification_question ?? null),
    alternative_candidate:
      altType && altDomain
        ? {
            primary_category: altDomain,
            issue_type: altType,
            reason: String(altRaw?.reason || 'Plausible alternative interpretation'),
          }
        : (fallback?.alternative_candidate ?? null),
    clarification_choices: fallback?.clarification_choices,
  };
}
