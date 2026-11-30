export type UiLanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'mr'
  | 'ta'
  | 'te'
  | 'kn'
  | 'gu'
  | 'ml'
  | 'pa'
  | 'or';

export type CivicCategory =
  | 'pothole'
  | 'garbage'
  | 'blocked_drain'
  | 'water_leak'
  | 'streetlight'
  | 'footpath'
  | 'public_hazard'
  | 'other';

export type MarkerDomain =
  | 'infrastructure'
  | 'water'
  | 'waste'
  | 'electricity'
  | 'hazard'
  | 'other';

export type UrgencyLevel = 'normal' | 'elevated' | 'urgent';

export type DetectedLanguage =
  | 'hinglish'
  | 'hindi'
  | 'english'
  | 'marathi'
  | 'tamil'
  | 'telugu'
  | 'bengali'
  | 'kannada'
  | 'gujarati'
  | 'malayalam'
  | 'punjabi'
  | 'odia';

export type ReportStatus =
  | 'added_to_suno'
  | 'community_confirmed'
  | 'ready_to_submit'
  | 'submitted_to_authority'
  | 'in_progress'
  | 'resolution_verified';

export type ResolutionVerificationState =
  | 'open'
  | 'resolution_suggested'
  | 'verification_pending'
  | 'community_verified'
  | 'resolution_evidence_confirmed';

export type CorroborationSignal =
  | 'still_exists'
  | 'getting_worse'
  | 'added_evidence'
  | 'report_changed'
  | 'suggest_fixed';

export type DataProvenance =
  | 'real_submission'
  | 'demo_seed'
  | 'simulated_update';

export type SyncState = 'draft' | 'pending_sync' | 'synced' | 'failed';

export type LocationPrecision = 'exact_spot' | 'approximate_80m';

export interface GeoLocation {
  lat: number;
  lng: number;
  areaName: string;
  landmarkClue?: string;
  accuracyMeters?: number;
  precision: LocationPrecision;
  source: 'gps' | 'manual_pin' | 'search' | 'default_neighbourhood';
}

export interface EvidenceMedia {
  id: string;
  url: string;
  evidenceType: 'initial_report' | 'follow_up' | 'repair_proof';
  capturedAt: string;
  exifStripped: boolean;
  privacyBlurred: boolean;
  provenance: DataProvenance;
  caption?: string;
}

export interface StatusHistoryEntry {
  id: string;
  status: ReportStatus;
  label: string;
  note: string;
  timestamp: string;
  provenance: DataProvenance;
  verified: boolean;
}

export interface ReportContribution {
  id: string;
  signal: CorroborationSignal;
  note?: string;
  photoUrl?: string;
  timestamp: string;
  provenance: DataProvenance;
  contributorLabel: 'Anonymous neighbour';
}

export interface CorroborationSignalCounts {
  still_exists: number;
  getting_worse: number;
  added_evidence: number;
  report_changed: number;
  suggest_fixed: number;
}

export interface UncertainWordSpan {
  text: string;
  uncertain: boolean;
}

export type SpeechMode =
  | 'live_mic'
  | 'wispr_desktop'
  | 'wispr_api'
  | 'sample_demo'
  | 'manual_text';

export type VoiceInputPreference = 'wispr_desktop' | 'browser_mic';

export type PrimaryCategoryDomain =
  | 'Roads and Mobility'
  | 'Water and Drainage'
  | 'Waste and Cleanliness'
  | 'Electricity and Lighting'
  | 'Public Spaces'
  | 'Public Safety'
  | 'Environment'
  | 'Other';

export type IssueSubType =
  | 'pothole'
  | 'cracked_road'
  | 'damaged_road_surface'
  | 'broken_footpath'
  | 'missing_road_sign'
  | 'traffic_signal_failure'
  | 'road_obstruction'
  | 'blocked_drain'
  | 'overflowing_drain'
  | 'waterlogging'
  | 'water_leak'
  | 'sewage_overflow'
  | 'water_quality_issue'
  | 'overflowing_bin'
  | 'illegal_dumping'
  | 'missed_waste_collection'
  | 'street_litter'
  | 'construction_waste'
  | 'streetlight_failure'
  | 'exposed_electrical_wire'
  | 'damaged_electrical_pole'
  | 'transformer_hazard'
  | 'other_electrical_infrastructure'
  | 'damaged_park'
  | 'damaged_public_toilet'
  | 'damaged_bus_stop'
  | 'damaged_public_property'
  | 'public_space_obstruction'
  | 'open_manhole'
  | 'fallen_tree'
  | 'dangerous_debris'
  | 'exposed_hazard'
  | 'obstructed_public_passage'
  | 'air_pollution'
  | 'noise_pollution'
  | 'water_body_pollution'
  | 'damaged_public_greenery'
  | 'unknown_issue';

export type AssociatedCondition =
  | 'waterlogging'
  | 'foul_odor'
  | 'poor_visibility'
  | 'physical_obstruction'
  | 'recurring'
  | 'worsening'
  | 'contamination'
  | 'property_damage'
  | 'traffic_disruption'
  | 'pedestrian_risk'
  | 'electrical_risk';

export type IssueSeverity =
  | 'minor'
  | 'moderate'
  | 'severe'
  | 'critical'
  | 'unknown';

export type IntelligenceUrgency =
  | 'low'
  | 'normal'
  | 'urgent'
  | 'immediate_safety_concern'
  | 'unknown';

export type EvidenceSource = 'transcript' | 'image' | 'location';

export interface IntelligenceFieldEvidence {
  field: string;
  source: EvidenceSource;
  excerpt: string;
}

export interface ClarificationChoice {
  label: string;
  appendNote: string;
  suggestedCategory?: CivicCategory;
  suggestedIssueType?: IssueSubType;
}

export interface CivicIssueIntelligenceRecord {
  primary_category: PrimaryCategoryDomain;
  issue_type: IssueSubType;
  affected_asset: string | null;
  associated_conditions: AssociatedCondition[];
  severity: IssueSeverity;
  urgency: IntelligenceUrgency;
  affected_users: string[];
  recurrence: 'one_time' | 'recurring' | 'unknown';
  location_clues: string[];
  evidence: IntelligenceFieldEvidence[];
  confidence: number;
  needs_clarification: boolean;
  clarification_question: string | null;
  alternative_candidate?: {
    primary_category: PrimaryCategoryDomain;
    issue_type: IssueSubType;
    reason: string;
  } | null;
  clarification_choices?: ClarificationChoice[];
}

export interface VoiceAnalysis {
  rawTranscript: string;
  sanitizedTranscript: string;
  redactedItems: string[];
  uncertainSpans: UncertainWordSpan[];
  cleanedSummary: string;
  extractedProblem: string;
  detectedLanguage: DetectedLanguage;
  confidence: number;
  isNoisyOrUnclear: boolean;
  aiNeedsConfirmation: boolean;
  unclearReason?: string;
  unclearPrompt?: string;
  followUpQuestion?: string;
  missingProblem: boolean;
  missingLocationHint: boolean;
  category: CivicCategory;
  categoryConfidence: number;
  locationClues: string[];
  environmentalContext: string[];
  temporalClues: string[];
  recurringHint: boolean;
  safetyNotice?: string;
  urgency: UrgencyLevel;
  urgencyReasons: string[];
  speechMode: SpeechMode;
  intelligence?: CivicIssueIntelligenceRecord;
}

export interface CivicReport {
  id: string;
  clientRequestId?: string;
  category: CivicCategory;
  title: string;
  summary: string;
  sanitizedTranscript: string;
  detectedLanguage: DetectedLanguage;
  urgency: UrgencyLevel;
  urgencyReasons: string[];
  environmentalContext: string[];
  temporalClues: string[];
  isRecurring: boolean;
  safetyNotice?: string;
  location: GeoLocation;
  evidence: EvidenceMedia[];
  intelligence?: CivicIssueIntelligenceRecord;
  createdAt: string;
  updatedAt: string;
  status: ReportStatus;
  resolutionState: ResolutionVerificationState;
  provenance: DataProvenance;
  syncState: SyncState;
  corroborationCount: number;
  signalCounts: CorroborationSignalCounts;
  mySignals: CorroborationSignal[];
  followedByMe?: boolean;
  createdByMe?: boolean;
  contributions: ReportContribution[];
  statusHistory: StatusHistoryEntry[];
  reporterDisplay: 'Anonymous reporter';
}

export interface DraftReport {
  id: string;
  updatedAt: string;
  transcript: string;
  summary: string;
  category: CivicCategory;
  urgency: UrgencyLevel;
  photos: string[];
  location: GeoLocation;
}

export interface RecurringHotspot {
  id: string;
  title: string;
  category: CivicCategory;
  areaName: string;
  lat: number;
  lng: number;
  reportIds: string[];
  reportCount: number;
  windowLabel: string;
  explanation: string;
}

export interface NeighbourhoodPulseStats {
  activeIssues: CivicReport[];
  newlyReportedThisWeek: CivicReport[];
  recurringHotspots: RecurringHotspot[];
  recentlyUpdated: CivicReport[];
  verifiedResolutions: CivicReport[];
  awaitingVerification: CivicReport[];
}

export interface AuthorityRoutingSuggestion {
  civicBody: string;
  department: string;
  reason: string;
  channelLabel: string;
  channelReference: string;
  directIntegrationAvailable: boolean;
  honestStateNote: string;
}

export interface PrivacyPreferences {
  stripExif: boolean;
  autoRedactPii: boolean;
  blurFacesAndPlates: boolean;
  defaultPrecision: LocationPrecision;
}

export interface AccessibilityPreferences {
  textScale: 'standard' | 'large' | 'xl';
  voiceReadback: boolean;
}

export interface NearbyDuplicateMatch {
  report: CivicReport;
  distanceMeters: number;
  similarityScore: number;
  matchReason: string;
}
