import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  CheckCircleIcon,
  EyeIcon,
  FloppyDiskIcon,
  LockSimpleIcon,
  PlusCircleIcon,
  ShieldWarningIcon,
  WarningIcon,
  WifiSlashIcon,
  XIcon,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { getAuthorityRoutingSuggestion } from '../lib/authorityRouting';
import {
  CONDITION_LABELS,
  ISSUE_SUBTYPE_LABELS,
  SEVERITY_LABELS,
  mapUiCategoryToDefaultSubType,
} from '../lib/civicTaxonomy';
import {
  DEFAULT_NEIGHBOURHOOD_CENTER,
  findNearbyDuplicates,
  formatDistanceLabel,
  resolveAreaName,
} from '../lib/geo';
import {
  CATEGORY_META,
  CORROBORATION_SIGNAL_META,
  LANGUAGE_LABELS,
  buildConversationalConfirmation,
  getCategoryLabel,
  getUrgencyLabel,
} from '../lib/i18n';
import { applyLocationPrecision, sanitizePhotoList } from '../lib/privacy';
import { speakText, stopSpeaking } from '../lib/speechService';
import { generateClientRequestId, generateReportId } from '../lib/storage';
import { getUiText } from '../lib/translations';
import type {
  CivicCategory,
  CivicReport,
  CorroborationSignal,
  DraftReport,
  GeoLocation,
  PrivacyPreferences,
  UiLanguageCode,
  UrgencyLevel,
  VoiceAnalysis,
} from '../types/suno';
import { IndianSkylineAccent } from './IndianSkylineAccent';
import { CategoryIcon } from './CategoryIcon';
import { LocationPicker } from './LocationPicker';
import { PhotoEvidenceGallery } from './PhotoEvidenceGallery';

const ALL_CATEGORIES: CivicCategory[] = [
  'pothole',
  'garbage',
  'blocked_drain',
  'water_leak',
  'streetlight',
  'footpath',
  'public_hazard',
  'other',
];

interface ReportPreviewProps {
  analysis: VoiceAnalysis;
  usedCloudAi: boolean;
  uiLang: UiLanguageCode;
  voiceReadbackEnabled: boolean;
  privacyPrefs: PrivacyPreferences;
  darkMode: boolean;
  isOffline: boolean;
  existingReports: CivicReport[];
  initialDraft?: DraftReport | null;
  initialPhotos?: string[];
  quickSnapMode?: boolean;
  onClose: () => void;
  onPublishReport: (report: CivicReport) => Promise<{
    syncedToBackend: boolean;
    savedReport: CivicReport;
  }>;
  onSaveDraft: (draft: DraftReport) => void;
  onViewExistingReport: (report: CivicReport) => void;
  onAddEvidenceToExisting: (
    reportId: string,
    signal: CorroborationSignal,
    note?: string,
    photoUrl?: string,
  ) => void;
}

export function ReportPreview({
  analysis,
  usedCloudAi,
  uiLang,
  voiceReadbackEnabled,
  privacyPrefs,
  darkMode,
  isOffline,
  existingReports,
  initialDraft,
  initialPhotos,
  quickSnapMode = false,
  onClose,
  onPublishReport,
  onSaveDraft,
  onViewExistingReport,
  onAddEvidenceToExisting,
}: ReportPreviewProps) {
  const reduce = useReducedMotion();
  const uiText = getUiText(uiLang);

  const [category, setCategory] = useState<CivicCategory>(
    initialDraft?.category ?? analysis.category,
  );
  const [transcript, setTranscript] = useState(
    initialDraft?.transcript ?? analysis.sanitizedTranscript,
  );
  const [summary, setSummary] = useState(
    initialDraft?.summary ??
      (analysis.cleanedSummary || analysis.sanitizedTranscript),
  );
  const [urgency, setUrgency] = useState<UrgencyLevel>(
    initialDraft?.urgency ?? analysis.urgency,
  );
  const [photos, setPhotos] = useState<string[]>(
    initialDraft?.photos ?? initialPhotos ?? [],
  );
  const [photoBusy, setPhotoBusy] = useState(false);
  const [intelligence, setIntelligence] = useState(analysis.intelligence);

  const [location, setLocation] = useState<GeoLocation>(
    initialDraft?.location ?? {
      lat: DEFAULT_NEIGHBOURHOOD_CENTER.lat,
      lng: DEFAULT_NEIGHBOURHOOD_CENTER.lng,
      areaName: resolveAreaName(
        DEFAULT_NEIGHBOURHOOD_CENTER.lat,
        DEFAULT_NEIGHBOURHOOD_CENTER.lng,
        analysis.locationClues[0],
      ),
      landmarkClue: analysis.locationClues[0],
      precision: privacyPrefs.defaultPrecision,
      source: 'default_neighbourhood',
    },
  );
  const [gpsStatus, setGpsStatus] = useState<
    'idle' | 'requesting' | 'granted' | 'denied'
  >('idle');
  const [landmarkInput, setLandmarkInput] = useState(
    initialDraft?.location.landmarkClue ??
      (analysis.locationClues[0] &&
      !analysis.locationClues[0].startsWith('Roadside')
        ? analysis.locationClues[0]
        : ''),
  );
  const [dismissedDuplicateIds, setDismissedDuplicateIds] = useState<string[]>(
    [],
  );
  const [addingEvidenceToId, setAddingEvidenceToId] = useState<string | null>(
    null,
  );
  const [evidenceSignal, setEvidenceSignal] =
    useState<CorroborationSignal>('still_exists');
  const [submitting, setSubmitting] = useState(false);
  const [submittedState, setSubmittedState] = useState<{
    mode: 'new' | 'joined';
    reportId: string;
    syncedToBackend: boolean;
    areaName: string;
  } | null>(null);

  const conversationalPrompt = useMemo(
    () =>
      buildConversationalConfirmation(
        category,
        analysis.environmentalContext.some((c) => /rain/i.test(c)),
        analysis.environmentalContext.some((c) => /night/i.test(c)),
        uiLang,
      ),
    [category, analysis.environmentalContext, uiLang],
  );

  const nearbyDuplicates = useMemo(() => {
    return findNearbyDuplicates(
      existingReports,
      location.lat,
      location.lng,
      category,
      180,
      summary,
    ).filter((m) => !dismissedDuplicateIds.includes(m.report.id));
  }, [
    existingReports,
    location.lat,
    location.lng,
    category,
    summary,
    dismissedDuplicateIds,
  ]);

  const highlightedDuplicateId = nearbyDuplicates[0]?.report.id ?? null;
  const routingSuggestion = useMemo(
    () => getAuthorityRoutingSuggestion(category, location.areaName),
    [category, location.areaName],
  );

  useEffect(() => {
    if (voiceReadbackEnabled && !submittedState && !quickSnapMode) {
      speakText(conversationalPrompt, uiLang);
    }
    return () => stopSpeaking();
  }, [voiceReadbackEnabled, conversationalPrompt, uiLang, submittedState, quickSnapMode]);

  const requestGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }
    setGpsStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const snapped = applyLocationPrecision(
          pos.coords.latitude,
          pos.coords.longitude,
          location.precision,
        );
        setGpsStatus('granted');
        setLocation((prev) => ({
          ...prev,
          lat: snapped.lat,
          lng: snapped.lng,
          accuracyMeters: Math.round(pos.coords.accuracy),
          landmarkClue: landmarkInput.trim() || undefined,
          areaName: resolveAreaName(
            snapped.lat,
            snapped.lng,
            landmarkInput.trim() || undefined,
          ),
          source: 'gps',
        }));
      },
      () => setGpsStatus('denied'),
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 },
    );
  };

  const handlePinMove = (lat: number, lng: number) => {
    const snapped = applyLocationPrecision(lat, lng, location.precision);
    setLocation((prev) => ({
      ...prev,
      lat: snapped.lat,
      lng: snapped.lng,
      landmarkClue: landmarkInput.trim() || undefined,
      areaName: resolveAreaName(
        snapped.lat,
        snapped.lng,
        landmarkInput.trim() || undefined,
      ),
      source: 'manual_pin',
    }));
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setPhotoBusy(true);
    try {
      const urls = await sanitizePhotoList(files, {
        blurPrivacyZones: privacyPrefs.blurFacesAndPlates,
        maxPhotos: 3,
      });
      setPhotos((prev) => [...prev, ...urls].slice(0, 3));
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  };

  const handleSaveAsDraft = () => {
    const draft: DraftReport = {
      id: initialDraft?.id ?? `DRAFT-${Date.now().toString().slice(-4)}`,
      updatedAt: new Date().toISOString(),
      transcript,
      summary,
      category,
      urgency,
      photos,
      location,
    };
    onSaveDraft(draft);
    onClose();
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      const catMeta = CATEGORY_META[category];
      const areaLabel = resolveAreaName(
        location.lat,
        location.lng,
        landmarkInput.trim() || undefined,
      );

      const resolvedSummary =
        summary.trim() ||
        transcript.trim() ||
        `${catMeta.shortLabel.en} issue reported near ${areaLabel}`;
      const resolvedTranscript = transcript.trim() || resolvedSummary;

      const baseEvidence = [...(intelligence?.evidence ?? [])];
      if (
        photos.length > 0 &&
        !baseEvidence.some((item) => item.source === 'image')
      ) {
        baseEvidence.push({
          field: 'supporting_visual_evidence',
          source: 'image',
          excerpt: `${photos.length} resident photo(s) attached as supporting evidence`,
        });
      }
      if (
        (location.source === 'gps' || location.source === 'manual_pin') &&
        !baseEvidence.some((item) => item.source === 'location')
      ) {
        baseEvidence.push({
          field: 'location',
          source: 'location',
          excerpt: areaLabel,
        });
      }

      const finalIntelligence = intelligence
        ? {
            ...intelligence,
            evidence: baseEvidence,
          }
        : undefined;

      const newReport: CivicReport = {
        id: generateReportId(),
        clientRequestId: generateClientRequestId(),
        category,
        title: `${catMeta.shortLabel.en} - ${
          landmarkInput.trim() || areaLabel.replace(/^Near\s+/i, '')
        }`,
        summary: resolvedSummary,
        sanitizedTranscript: resolvedTranscript,
        detectedLanguage: analysis.detectedLanguage,
        urgency,
        urgencyReasons: analysis.urgencyReasons,
        environmentalContext: analysis.environmentalContext,
        temporalClues: analysis.temporalClues,
        isRecurring: analysis.recurringHint,
        safetyNotice: analysis.safetyNotice,
        location: {
          ...location,
          landmarkClue: landmarkInput.trim() || undefined,
          areaName: areaLabel,
        },
        evidence: photos.map((url, idx) => ({
          id: `ev-${Date.now()}-${idx}`,
          url,
          evidenceType: 'initial_report',
          capturedAt: nowIso,
          exifStripped: privacyPrefs.stripExif,
          privacyBlurred: privacyPrefs.blurFacesAndPlates,
          provenance: 'real_submission',
          caption: 'Resident submitted initial evidence',
        })),
        intelligence: finalIntelligence,
        createdAt: nowIso,
        updatedAt: nowIso,
        status: 'added_to_suno',
        resolutionState: 'open',
        provenance: 'real_submission',
        syncState: isOffline ? 'pending_sync' : 'synced',
        corroborationCount: 1,
        signalCounts: {
          still_exists: 1,
          getting_worse: 0,
          added_evidence: photos.length > 0 ? 1 : 0,
          report_changed: 0,
          suggest_fixed: 0,
        },
        mySignals: ['still_exists'],
        createdByMe: true,
        followedByMe: true,
        contributions: [],
        statusHistory: [
          {
            id: `sh-${Date.now()}`,
            status: 'added_to_suno',
            label: 'Added to SUNO',
            note: isOffline
              ? 'Saved locally as Pending Sync while offline.'
              : photos.length > 0
                ? `Published anonymously with ${photos.length} EXIF-stripped photo(s).`
                : 'Published anonymously without photo.',
            timestamp: nowIso,
            provenance: 'real_submission',
            verified: true,
          },
        ],
        reporterDisplay: 'Anonymous reporter',
      };

      const { syncedToBackend, savedReport } = await onPublishReport(newReport);
      setSubmittedState({
        mode: 'new',
        reportId: savedReport.id,
        syncedToBackend,
        areaName: savedReport.location.areaName,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinDuplicate = (reportId: string) => {
    const chosenSignal: CorroborationSignal =
      photos.length > 0 && evidenceSignal === 'still_exists'
        ? 'added_evidence'
        : evidenceSignal;
    onAddEvidenceToExisting(
      reportId,
      chosenSignal,
      summary.trim() || transcript.trim(),
      photos[0],
    );
    setSubmittedState({
      mode: 'joined',
      reportId,
      syncedToBackend: !isOffline,
      areaName: location.areaName,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C241E]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Report review screen"
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 250, damping: 26 }}
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] shadow-2xl sm:rounded-[22px]"
      >
        <div className="suno-kantha-strip" />
        <div className="p-5">
        {submittedState ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4 pt-3 text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1E6F36]/15 text-[#1E6F36]">
              <CheckCircleIcon size={44} weight="fill" />
            </div>
            <h2 className="font-[var(--font-display)] text-2xl font-bold text-[var(--suno-ink)]">
              {submittedState.mode === 'joined'
                ? 'Evidence linked to existing shared report.'
                : submittedState.syncedToBackend
                  ? uiText.submittedMsg
                  : uiText.pendingOfflineSaved}
            </h2>
            <p className="text-xs text-[var(--suno-ink-muted)]">
              Your report has been added anonymously. Track privately under Activity.
            </p>
            <div className="mx-auto max-w-xs rounded-[14px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-4 py-3 text-left">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
                Report ID
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-[var(--suno-ink)]">
                {submittedState.reportId}
              </p>
              <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
                {submittedState.areaName}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[52px] w-full rounded-[14px] bg-[#DF5F16] px-6 text-sm font-semibold text-white shadow-md transition hover:bg-[#C54F0D]"
            >
              {uiText.doneBackToMapBtn}
            </button>
            <IndianSkylineAccent className="pt-2 opacity-85" />
          </motion.div>
        ) : (
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                {quickSnapMode && (
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--suno-green)]">
                    {uiText.quickSnapEyebrow}
                  </p>
                )}
                <h2 className="font-[var(--font-display)] text-[17px] font-bold leading-tight text-[var(--suno-ink)]">
                  {uiText.reviewTitle}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
                  {quickSnapMode
                    ? uiText.quickSnapSub
                    : `${LANGUAGE_LABELS[analysis.detectedLanguage]}${usedCloudAi ? ' + AI' : ''}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSaveAsDraft}
                  title="Save draft locally"
                  className="inline-flex h-10 items-center gap-1 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)]/70 px-3 text-xs font-semibold text-[var(--suno-ink)]"
                >
                  <FloppyDiskIcon size={15} weight="bold" />
                  <span>{uiText.draftBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close review"
                  className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)]/70 text-[var(--suno-ink)]"
                >
                  <XIcon size={17} weight="bold" />
                </button>
              </div>
            </div>

            {quickSnapMode ? (
              <div className="space-y-2 rounded-[14px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--suno-ink)]">
                    Captured photo evidence ({photos.length})
                  </p>
                  <span className="text-[11px] text-[var(--suno-ink-muted)]">
                    EXIF stripped automatically
                  </span>
                </div>
                <PhotoEvidenceGallery
                  photos={photos}
                  editable
                  busy={photoBusy}
                  onAddPhotos={handlePhotoUpload}
                  onRemovePhoto={(idx) =>
                    setPhotos((p) => p.filter((_, i) => i !== idx))
                  }
                />
              </div>
            ) : (
              /* Conversational Confirmation */
              <div className="rounded-[14px] border border-[#DF5F16]/35 bg-[var(--suno-accent-soft)] p-3.5">
                <p className="font-[var(--font-display)] text-base font-semibold leading-snug text-[var(--suno-ink)]">
                  &ldquo;{conversationalPrompt}&rdquo;
                </p>
                {analysis.followUpQuestion && (
                  <p className="mt-1.5 text-xs font-semibold text-[var(--suno-accent-text)]">
                    {analysis.followUpQuestion}
                  </p>
                )}
                {intelligence?.needs_clarification &&
                  intelligence.clarification_choices &&
                  intelligence.clarification_choices.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {intelligence.clarification_choices.map((choice) => (
                        <button
                          key={choice.label}
                          type="button"
                          onClick={() => {
                            if (choice.suggestedCategory) {
                              setCategory(choice.suggestedCategory);
                            }
                            setSummary((prev) =>
                              prev.includes(choice.appendNote)
                                ? prev
                                : prev
                                  ? `${prev.replace(/[.\s]+$/, '')}. ${choice.appendNote}.`
                                  : choice.appendNote,
                            );
                            setIntelligence((prev) => {
                              if (!prev) return prev;
                              const fallbackMapped = choice.suggestedCategory
                                ? mapUiCategoryToDefaultSubType(
                                    choice.suggestedCategory,
                                  )
                                : null;
                              return {
                                ...prev,
                                issue_type:
                                  choice.suggestedIssueType ??
                                  fallbackMapped?.issue_type ??
                                  prev.issue_type,
                                primary_category:
                                  fallbackMapped?.primary_category ??
                                  prev.primary_category,
                                needs_clarification: false,
                                clarification_question: null,
                              };
                            });
                          }}
                          className="min-h-[34px] rounded-[8px] border border-[#E06324]/45 bg-[var(--suno-surface)] px-2.5 text-xs font-semibold text-[var(--suno-ink)] transition hover:border-[#E06324]"
                        >
                          {choice.label}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            )}

            {/* Structured Civic Intelligence Ledger */}
            {intelligence && (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-y border-[var(--suno-border)] py-2 text-[11px] leading-snug text-[var(--suno-ink-muted)]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--suno-green)]">
                  <span
                    className="h-1.5 w-1.5 rounded-[1px] bg-[var(--suno-green)]"
                    aria-hidden="true"
                  />
                  {ISSUE_SUBTYPE_LABELS[intelligence.issue_type]}
                </span>
                <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
                <span className="font-medium text-[var(--suno-ink)]">
                  {SEVERITY_LABELS[intelligence.severity]}
                </span>
                {intelligence.associated_conditions.length > 0 && (
                  <>
                    <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
                    <span>
                      {intelligence.associated_conditions
                        .slice(0, 3)
                        .map((c) => CONDITION_LABELS[c])
                        .join(', ')}
                    </span>
                  </>
                )}
                {intelligence.evidence.length > 0 && (
                  <>
                    <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider">
                      {Array.from(
                        new Set(intelligence.evidence.map((e) => e.source)),
                      ).join(' + ')}
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Conservative Safety Notice for Electrical/Open Manhole */}
            {analysis.safetyNotice && (
              <div className="flex items-start gap-2 rounded-[12px] border border-[#B84722]/40 bg-red-50 p-3 text-xs font-medium text-red-950 dark:bg-red-950/50 dark:text-red-100">
                <ShieldWarningIcon size={18} weight="fill" className="mt-0.5 shrink-0 text-[#B84722]" />
                <span>{analysis.safetyNotice}</span>
              </div>
            )}

            {isOffline && (
              <div className="flex items-center gap-2 rounded-[12px] border border-[#D68A18]/50 bg-[#D68A18]/15 p-3 text-xs font-medium text-[var(--suno-ink)]">
                <WifiSlashIcon size={18} weight="bold" className="text-[#D68A18]" />
                <span>Offline mode: report will save locally as Pending Sync.</span>
              </div>
            )}

            {/* Multimodal Duplicate Alert */}
            {nearbyDuplicates.length > 0 && (
              <div
                role="region"
                aria-label="Duplicate issue alert"
                className="rounded-[20px] border-2 border-[#DF5F16] bg-[var(--suno-accent-soft)] p-4"
              >
                <p className="text-sm font-semibold text-[var(--suno-ink)]">
                  There&apos;s already a report near this location. Is this the same problem?
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--suno-accent-text)]">
                  {nearbyDuplicates[0].report.corroborationCount} people reported{' '}
                  {getCategoryLabel(
                    nearbyDuplicates[0].report.category,
                    uiLang,
                    true,
                  ).toLowerCase()}{' '}
                  {formatDistanceLabel(nearbyDuplicates[0].distanceMeters)} away.
                </p>
                <p className="mt-1 text-xs text-[var(--suno-ink-muted)]">
                  {nearbyDuplicates[0].report.title}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setAddingEvidenceToId((cur) =>
                        cur === nearbyDuplicates[0].report.id
                          ? null
                          : nearbyDuplicates[0].report.id,
                      )
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-[#DF5F16] px-4 text-xs font-semibold text-white"
                  >
                    <PlusCircleIcon size={16} weight="fill" />
                    <span>Add my evidence to existing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewExistingReport(nearbyDuplicates[0].report)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3.5 text-xs font-semibold text-[var(--suno-ink)]"
                  >
                    <EyeIcon size={15} weight="bold" />
                    <span>View existing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDismissedDuplicateIds((prev) => [
                        ...prev,
                        nearbyDuplicates[0].report.id,
                      ])
                    }
                    className="min-h-[44px] px-2 text-xs font-semibold text-[var(--suno-ink-muted)] underline"
                  >
                    Create separate report
                  </button>
                </div>

                {addingEvidenceToId === nearbyDuplicates[0].report.id && (
                  <div className="mt-3 space-y-2.5 border-t border-[var(--suno-border)] pt-3">
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          'still_exists',
                          'getting_worse',
                          'added_evidence',
                          'report_changed',
                        ] as CorroborationSignal[]
                      ).map((sig) => (
                        <button
                          key={sig}
                          type="button"
                          onClick={() => setEvidenceSignal(sig)}
                          className={`min-h-[40px] rounded-[12px] border px-2.5 text-xs font-medium ${
                            evidenceSignal === sig
                              ? 'border-[#1C241E] bg-[#1C241E] text-[#FAF4E8]'
                              : 'border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)]'
                          }`}
                        >
                          {CORROBORATION_SIGNAL_META[sig].label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleJoinDuplicate(nearbyDuplicates[0].report.id)
                      }
                      className="min-h-[46px] w-full rounded-[12px] bg-[#17592B] px-4 text-xs font-semibold text-white"
                    >
                      Confirm &amp; Join Existing Issue
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Category */}
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[var(--suno-ink)]">
                  {uiText.categoryHeading} ({getCategoryLabel(category, uiLang)})
                </p>
                {analysis.aiNeedsConfirmation && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D68A18]">
                    <WarningIcon size={14} weight="fill" />
                    {uiText.aiUnsurePrompt}
                  </span>
                )}
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ALL_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategory(cat);
                        setIntelligence((prev) =>
                          prev
                            ? {
                                ...prev,
                                ...mapUiCategoryToDefaultSubType(cat),
                                needs_clarification: false,
                              }
                            : prev,
                        );
                      }}
                      className={`flex min-h-[44px] items-center gap-2 rounded-[12px] border px-2.5 text-left text-xs font-semibold transition ${
                        active
                          ? 'border-[#17592B] bg-[#17592B] text-white dark:border-[#2E8B4A] dark:bg-[#2E8B4A]'
                          : 'border-[var(--suno-border)] bg-[var(--suno-canvas)] text-[var(--suno-ink)]'
                      }`}
                    >
                      <CategoryIcon
                        category={cat}
                        size={16}
                        weight={active ? 'fill' : 'duotone'}
                      />
                      <span className="truncate">
                        {getCategoryLabel(cat, uiLang, true)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editable Note / Summary */}
            <div className="space-y-1.5">
              <label
                htmlFor="review-summary-input"
                className="block text-xs font-semibold text-[var(--suno-ink)]"
              >
                {quickSnapMode
                  ? uiText.quickNoteLabel
                  : uiText.summaryLabel}
              </label>
              <textarea
                id="review-summary-input"
                rows={2}
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  setTranscript(e.target.value);
                }}
                placeholder={
                  quickSnapMode
                    ? uiText.summaryPlaceholder
                    : undefined
                }
                className="w-full rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3 text-sm text-[var(--suno-ink)] placeholder:text-[var(--suno-ink-muted)]"
              />
              {analysis.redactedItems.length > 0 && (
                <p className="text-[11px] font-medium text-[#1E6F36]">
                  Privacy safeguard: redacted {analysis.redactedItems.join(', ')} automatically.
                </p>
              )}
            </div>

            {/* Urgency */}
            <div className="grid grid-cols-3 gap-2">
              {(['normal', 'elevated', 'urgent'] as UrgencyLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setUrgency(lvl)}
                  className={`min-h-[40px] rounded-[12px] border px-2 text-xs font-semibold ${
                    urgency === lvl
                      ? 'border-[#1C241E] bg-[#1C241E] text-[#FAF4E8] dark:border-[#F5F0E4] dark:bg-[#F5F0E4] dark:text-[#1C241E]'
                      : 'border-[var(--suno-border)] bg-[var(--suno-canvas)] text-[var(--suno-ink-muted)]'
                  }`}
                >
                  {getUrgencyLabel(lvl, uiLang)}
                </button>
              ))}
            </div>

            {/* Evidence Capture: Photos */}
            {!quickSnapMode && (
              <div className="space-y-2 rounded-[16px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--suno-ink)]">
                    {uiText.photoPrompt}
                  </p>
                  <span className="text-[11px] text-[var(--suno-ink-muted)]">
                    {uiText.exifStrippedNote}
                  </span>
                </div>
                <PhotoEvidenceGallery
                  photos={photos}
                  editable
                  busy={photoBusy}
                  onAddPhotos={handlePhotoUpload}
                  onRemovePhoto={(idx) =>
                    setPhotos((p) => p.filter((_, i) => i !== idx))
                  }
                />
              </div>
            )}

            {/* Location Picker + Privacy Precision */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <span className="text-xs font-semibold text-[var(--suno-ink)]">
                  {uiText.locationPrivacyLabel}
                </span>
                <div className="inline-flex rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() =>
                      setLocation((p) => ({ ...p, precision: 'exact_spot' }))
                    }
                    className={`rounded-[10px] px-2.5 py-1 ${
                      location.precision === 'exact_spot'
                        ? 'bg-[#1C241E] text-[#FAF4E8]'
                        : 'text-[var(--suno-ink-muted)]'
                    }`}
                  >
                    {uiText.exactSpot}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const snapped = applyLocationPrecision(
                        location.lat,
                        location.lng,
                        'approximate_80m',
                      );
                      setLocation((p) => ({
                        ...p,
                        lat: snapped.lat,
                        lng: snapped.lng,
                        precision: 'approximate_80m',
                      }));
                    }}
                    className={`rounded-[10px] px-2.5 py-1 ${
                      location.precision === 'approximate_80m'
                        ? 'bg-[#1C241E] text-[#FAF4E8]'
                        : 'text-[var(--suno-ink-muted)]'
                    }`}
                  >
                    {uiText.privacyZone80m}
                  </button>
                </div>
              </div>

              <LocationPicker
                location={location}
                landmarkInput={landmarkInput}
                gpsStatus={gpsStatus}
                existingReports={existingReports}
                highlightedDuplicateId={highlightedDuplicateId}
                darkMode={darkMode}
                onRequestGps={requestGps}
                onPinMove={handlePinMove}
                onLandmarkChange={(v) => {
                  setLandmarkInput(v);
                  setLocation((prev) => ({
                    ...prev,
                    landmarkClue: v.trim() || undefined,
                    areaName: resolveAreaName(
                      prev.lat,
                      prev.lng,
                      v.trim() || undefined,
                    ),
                  }));
                }}
              />
            </div>

            {/* Privacy & Authority Transparency */}
            <div className="space-y-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)]/60 p-3 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--suno-ink)]">
                <LockSimpleIcon size={14} weight="bold" className="text-[#1E6F36]" />
                <span>
                  {uiText.anonymousBadge}
                </span>
              </div>
              <p className="text-[11px] text-[var(--suno-ink-muted)]">
                {routingSuggestion.civicBody}. {routingSuggestion.honestStateNote}
              </p>
            </div>

            {/* Sticky Pre-Submit Action */}
            <div className="sticky bottom-0 z-10 -mx-5 -mb-5 border-t border-[var(--suno-border)] bg-[var(--suno-surface)]/95 px-5 py-3.5 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => void handleConfirmSubmit()}
                disabled={(!summary.trim() && photos.length === 0) || submitting}
                className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#DF5F16] px-5 text-sm font-semibold text-white shadow-md transition hover:bg-[#C54F0D] active:scale-[0.98] disabled:opacity-50"
              >
                <CheckCircleIcon size={20} weight="fill" />
                <span>{submitting ? uiText.publishingBtn : uiText.confirmReportBtn}</span>
              </button>
            </div>
          </div>
        )}
        </div>
      </motion.div>
    </div>
  );
}
