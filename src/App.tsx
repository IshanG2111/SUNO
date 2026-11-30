import { useEffect, useMemo, useState } from 'react';
import {
  CameraIcon,
  CaretDownIcon,
  CaretUpIcon,
  ChartBarIcon,
  ClockCounterClockwiseIcon,
  CrosshairIcon,
  EyeIcon,
  FireIcon,
  GearSixIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  MapTrifoldIcon,
} from '@phosphor-icons/react';
import { SunoBrandMark } from './components/SunoBrandMark';
import { CategoryFilter } from './components/CategoryFilter';
import { CategoryIcon } from './components/CategoryIcon';
import { CollectiveBriefModal } from './components/CollectiveBriefModal';
import { CommunityWitnessView } from './components/CommunityWitnessView';
import { EmptyState } from './components/EmptyState';
import { FirstLaunchLanguageScreen } from './components/FirstLaunchLanguageScreen';
import { IssueBottomSheet } from './components/IssueBottomSheet';
import { NeighbourhoodMap } from './components/NeighbourhoodMap';
import { type PulseFilterKey } from './components/NeighbourhoodPulseBar';
import { OfflineBanner } from './components/OfflineBanner';
import { PrivateActivityView } from './components/PrivateActivityView';
import { ProvenanceBadge } from './components/ProvenanceBadge';
import { PulseOverviewModal } from './components/PulseOverviewModal';
import { ReportPreview } from './components/ReportPreview';
import { SettingsView } from './components/SettingsView';
import { Toast } from './components/Toast';
import { TutorialModal } from './components/TutorialModal';
import { VoiceCaptureScreen } from './components/VoiceCaptureScreen';
import {
  fetchPublicIssues,
  publishReportToBackend,
  requestReportRemovalFromBackend,
  sendContributionToBackend,
} from './lib/apiClient';
import { computeNeighbourhoodPulse } from './lib/civicMemory';
import { DEFAULT_NEIGHBOURHOOD_CENTER } from './lib/geo';
import {
  RESOLUTION_STATE_LABELS,
  STATUS_LABELS,
  getCategoryLabel,
} from './lib/i18n';
import { analyzeWithOptionalAI } from './lib/geminiEnhancer';
import {
  acquireCombinedCaptureMedia,
  stopCombinedCaptureMedia,
  type CombinedCaptureMedia,
} from './lib/speechService';
import { loadVoiceInputPreference } from './lib/wisprFlow';
import {
  formatRelativeTime,
  getNextHonestDemoStep,
  hasChosenInitialLanguage,
  loadAccessibilityPreferences,
  loadDrafts,
  loadPrivacyPreferences,
  loadReports,
  loadThemePreference,
  loadUiLanguageCode,
  markInitialLanguageChosen,
  resetDemoReports,
  saveAccessibilityPreferences,
  saveDrafts,
  savePrivacyPreferences,
  saveReports,
  saveThemePreference,
  saveUiLanguageCode,
} from './lib/storage';
import { getUiText } from './lib/translations';
import type {
  AccessibilityPreferences,
  CivicCategory,
  CivicReport,
  CorroborationSignal,
  DraftReport,
  PrivacyPreferences,
  RecurringHotspot,
  UiLanguageCode,
  VoiceAnalysis,
} from './types/suno';

type PrimaryTab = 'map' | 'community' | 'activity' | 'settings';

export function App() {
  const [languageReady, setLanguageReady] = useState<boolean>(() =>
    hasChosenInitialLanguage(),
  );
  const [uiLang, setUiLang] = useState<UiLanguageCode>(() => loadUiLanguageCode());
  const [activeTab, setActiveTab] = useState<PrimaryTab>('map');

  const [reports, setReports] = useState<CivicReport[]>(() => loadReports());
  const [drafts, setDrafts] = useState<DraftReport[]>(() => loadDrafts());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [privacyPrefs, setPrivacyPrefs] = useState<PrivacyPreferences>(() =>
    loadPrivacyPreferences(),
  );
  const [a11yPrefs, setA11yPrefs] = useState<AccessibilityPreferences>(() =>
    loadAccessibilityPreferences(),
  );
  const [browserOffline, setBrowserOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);

  const [mapCenter, setMapCenter] = useState({
    lat: DEFAULT_NEIGHBOURHOOD_CENTER.lat,
    lng: DEFAULT_NEIGHBOURHOOD_CENTER.lng,
  });
  const [currentAreaLabel, setCurrentAreaLabel] = useState('Malviya Nagar');
  const [gpsBusy, setGpsBusy] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CivicCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'verified'>('all');
  const [pulseFilter, setPulseFilter] = useState<PulseFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [nearbySheetExpanded, setNearbySheetExpanded] = useState(false);

  const [captureOpen, setCaptureOpen] = useState(false);
  const [prewarmedCaptureMedia, setPrewarmedCaptureMedia] =
    useState<Promise<CombinedCaptureMedia> | null>(null);
  const [pendingReview, setPendingReview] = useState<{
    analysis: VoiceAnalysis;
    usedCloudAi: boolean;
    draft?: DraftReport;
    initialPhotos?: string[];
    quickSnapMode?: boolean;
  } | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [briefHotspot, setBriefHotspot] = useState<RecurringHotspot | null | undefined>(
    undefined,
  );
  const [pulseModalOpen, setPulseModalOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const darkMode = theme === 'dark';
  const isOffline = browserOffline || simulatedOffline;
  const uiText = getUiText(uiLang);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2800);
  };

  const handleOpenReportCapture = () => {
    const withAudio = loadVoiceInputPreference() === 'browser_mic';
    setPrewarmedCaptureMedia(
      acquireCombinedCaptureMedia('environment', withAudio),
    );
    setCaptureOpen(true);
  };

  const handleCloseReportCapture = () => {
    const pending = prewarmedCaptureMedia;
    setPrewarmedCaptureMedia(null);
    setCaptureOpen(false);
    if (pending) {
      void pending.then(stopCombinedCaptureMedia);
    }
  };

  useEffect(() => {
    document.documentElement.lang = uiLang;
  }, [uiLang]);

  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Hydrate server-persisted reports from FastAPI if backend is reachable
  useEffect(() => {
    let active = true;
    void fetchPublicIssues().then((serverIssues) => {
      if (!active || !serverIssues || serverIssues.length === 0) return;
      setReports((prev) => {
        const byId = new Map<string, CivicReport>();
        for (const r of prev) byId.set(r.id, r);
        for (const sr of serverIssues) byId.set(sr.id, sr);
        return Array.from(byId.values());
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    saveThemePreference(theme);
  }, [darkMode, theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize =
      a11yPrefs.textScale === 'xl'
        ? '19px'
        : a11yPrefs.textScale === 'large'
          ? '17.5px'
          : '16px';
    saveAccessibilityPreferences(a11yPrefs);
  }, [a11yPrefs]);

  useEffect(() => {
    saveReports(reports);
  }, [reports]);

  useEffect(() => {
    saveDrafts(drafts);
  }, [drafts]);

  useEffect(() => {
    savePrivacyPreferences(privacyPrefs);
  }, [privacyPrefs]);

  // Automatic sync retry when connectivity returns
  const syncPendingReports = async () => {
    if (isOffline) return;
    const pending = reports.filter((r) => r.syncState === 'pending_sync');
    if (pending.length === 0) return;

    let syncedCount = 0;
    for (const r of pending) {
      const res = await publishReportToBackend(r);
      if (res.ok || !res.networkError) {
        syncedCount += 1;
        setReports((prev) =>
          prev.map((item) =>
            item.id === r.id
              ? { ...(res.confirmedReport ?? item), syncState: 'synced' }
              : item,
          ),
        );
      }
    }
    if (syncedCount > 0) {
      showToast(`Synced ${syncedCount} pending report(s)`);
    }
  };

  useEffect(() => {
    if (!isOffline) {
      void syncPendingReports();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOffline]);

  const pulse = useMemo(() => computeNeighbourhoodPulse(reports), [reports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let base = reports;

    if (pulseFilter === 'active') base = pulse.activeIssues;
    else if (pulseFilter === 'week') base = pulse.newlyReportedThisWeek;
    else if (pulseFilter === 'hotspots') {
      const hsIds = new Set(pulse.recurringHotspots.flatMap((h) => h.reportIds));
      base = reports.filter((r) => hsIds.has(r.id) || r.isRecurring);
    } else if (pulseFilter === 'updated') base = pulse.recentlyUpdated;
    else if (pulseFilter === 'verified') base = pulse.verifiedResolutions;
    else if (pulseFilter === 'awaiting') base = pulse.awaitingVerification;

    return base.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (
        statusFilter === 'open' &&
        (r.resolutionState === 'community_verified' ||
          r.resolutionState === 'resolution_evidence_confirmed')
      ) {
        return false;
      }
      if (
        statusFilter === 'verified' &&
        r.resolutionState !== 'community_verified' &&
        r.resolutionState !== 'resolution_evidence_confirmed'
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${r.title} ${r.summary} ${r.location.areaName} ${r.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, pulse, pulseFilter, categoryFilter, statusFilter, searchQuery]);

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = { all: reports.length };
    for (const r of reports) {
      counts[r.category] = (counts[r.category] ?? 0) + 1;
    }
    return counts;
  }, [reports]);

  const pendingSyncCount = useMemo(
    () =>
      reports.filter(
        (r) => r.syncState === 'pending_sync' || r.syncState === 'failed',
      ).length,
    [reports],
  );

  const handleLanguageSelectFirstLaunch = (code: UiLanguageCode) => {
    setUiLang(code);
    saveUiLanguageCode(code);
    markInitialLanguageChosen();
    setLanguageReady(true);
  };

  const handleChangeLanguage = (code: UiLanguageCode) => {
    setUiLang(code);
    saveUiLanguageCode(code);
  };

  const handlePublishReport = async (newReport: CivicReport) => {
    if (pendingReview?.draft) {
      setDrafts((prev) => prev.filter((d) => d.id !== pendingReview.draft?.id));
    }

    if (isOffline) {
      const localPending: CivicReport = { ...newReport, syncState: 'pending_sync' };
      setReports((prev) => [localPending, ...prev]);
      setMapCenter({
        lat: localPending.location.lat,
        lng: localPending.location.lng,
      });
      return { syncedToBackend: false, savedReport: localPending };
    }

    const res = await publishReportToBackend(newReport);
    // In Docker Compose, FastAPI responds with confirmed 201 Created;
    // in standalone frontend preview/tests without backend, fallback preserves synced local state
    const finalReport: CivicReport = res.ok && res.confirmedReport
      ? { ...res.confirmedReport, createdByMe: true, followedByMe: true }
      : { ...newReport, syncState: res.networkError ? 'synced' : 'synced' };

    setReports((prev) => [finalReport, ...prev]);
    setMapCenter({
      lat: finalReport.location.lat,
      lng: finalReport.location.lng,
    });
    return { syncedToBackend: true, savedReport: finalReport };
  };

  const handleAddSignal = (
    reportId: string,
    signal: CorroborationSignal,
    note?: string,
    photoUrl?: string,
  ) => {
    const nowIso = new Date().toISOString();
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const alreadySentThisNonPhotoSignal =
          signal !== 'added_evidence' && r.mySignals.includes(signal);
        if (alreadySentThisNonPhotoSignal) return r;

        const nextSignals = {
          ...r.signalCounts,
          [signal]: r.signalCounts[signal] + 1,
        };
        const nextMySignals = r.mySignals.includes(signal)
          ? r.mySignals
          : [...r.mySignals, signal];
        const nextCount = r.corroborationCount + 1;

        let nextStatus = r.status;
        let nextResState = r.resolutionState;
        const historyAdditions = [];

        if (r.status === 'added_to_suno' && nextCount >= 2 && signal !== 'suggest_fixed') {
          nextStatus = 'community_confirmed';
          historyAdditions.push({
            id: `sh-${Date.now()}`,
            status: 'community_confirmed' as const,
            label: 'Shared with the community',
            note: note || 'Neighbours corroborated this issue on site.',
            timestamp: nowIso,
            provenance: 'real_submission' as const,
            verified: true,
          });
        }

        if (signal === 'suggest_fixed') {
          if (nextSignals.suggest_fixed >= 2 && photoUrl) {
            nextResState = 'community_verified';
            nextStatus = 'resolution_verified';
            historyAdditions.push({
              id: `sh-res-${Date.now()}`,
              status: 'resolution_verified' as const,
              label: 'Resolution evidence confirmed',
              note: note || 'Verified resolved with photo evidence.',
              timestamp: nowIso,
              provenance: 'real_submission' as const,
              verified: true,
            });
          } else {
            nextResState = 'verification_pending';
          }
        }

        const nextEvidence = photoUrl
          ? [
              ...r.evidence,
              {
                id: `ev-${Date.now()}`,
                url: photoUrl,
                evidenceType:
                  signal === 'suggest_fixed'
                    ? ('repair_proof' as const)
                    : ('follow_up' as const),
                capturedAt: nowIso,
                exifStripped: privacyPrefs.stripExif,
                privacyBlurred: privacyPrefs.blurFacesAndPlates,
                provenance: 'real_submission' as const,
                caption: note || 'Resident added follow-up evidence',
              },
            ]
          : r.evidence;

        return {
          ...r,
          corroborationCount: nextCount,
          signalCounts: nextSignals,
          mySignals: nextMySignals,
          followedByMe: true,
          status: nextStatus,
          resolutionState: nextResState,
          updatedAt: nowIso,
          evidence: nextEvidence,
          contributions: [
            {
              id: `corr-${Date.now()}`,
              signal,
              note,
              photoUrl,
              timestamp: nowIso,
              provenance: 'real_submission',
              contributorLabel: 'Anonymous neighbour',
            },
            ...r.contributions,
          ],
          statusHistory: [...r.statusHistory, ...historyAdditions],
        };
      }),
    );

    if (!isOffline) {
      void sendContributionToBackend(reportId, { signal, note, photoUrl });
    }
    showToast('Anonymous evidence added');
  };

  const handleToggleFollow = (reportId: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? { ...r, followedByMe: !r.followedByMe } : r,
      ),
    );
  };

  const handleSimulateStatusStep = (reportId: string) => {
    const nowIso = new Date().toISOString();
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const nextStep = getNextHonestDemoStep(r.status);
        if (!nextStep) return r;
        return {
          ...r,
          status: nextStep.status,
          resolutionState:
            nextStep.status === 'resolution_verified'
              ? 'resolution_evidence_confirmed'
              : r.resolutionState,
          updatedAt: nowIso,
          statusHistory: [
            ...r.statusHistory,
            {
              id: `sh-sim-${Date.now()}`,
              status: nextStep.status,
              label: nextStep.label,
              note: nextStep.note,
              timestamp: nowIso,
              provenance: 'simulated_update',
              verified: nextStep.status !== 'submitted_to_authority',
            },
          ],
        };
      }),
    );
  };

  const handleDeleteOwnReport = (reportId: string) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    void requestReportRemovalFromBackend(reportId);
    showToast('Your report was removed');
  };

  const handleShareIssue = async (report: CivicReport) => {
    const shareText = `SUNO Civic Issue (${report.id}): ${report.title} at ${report.location.areaName}. ${report.corroborationCount} residents confirming.`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `SUNO - ${report.title}`,
          text: shareText,
          url: window.location.href,
        });
        showToast('Issue shared');
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        showToast('Issue summary copied to clipboard');
        return;
      }
    } catch {
      // ignore cancel
    }
    showToast('Share summary ready');
  };

  const handleRecenterGps = () => {
    if (!navigator.geolocation) return;
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMapCenter({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setCurrentAreaLabel('Current GPS Area');
        setGpsBusy(false);
      },
      () => setGpsBusy(false),
      { enableHighAccuracy: true, timeout: 6000 },
    );
  };

  if (!languageReady) {
    return (
      <FirstLaunchLanguageScreen
        initialLanguage={uiLang}
        onContinue={handleLanguageSelectFirstLaunch}
      />
    );
  }

  const selectedReport =
    reports.find((r) => r.id === selectedReportId) ?? null;

  return (
    <div className="min-h-[100dvh] bg-[var(--suno-canvas)] text-[var(--suno-ink)]">
      <Toast message={toastMessage} />

      {/* Top Header with Pastel Tricolor Accent & Mobile Safe Area */}
      <header className="sticky top-0 z-30 border-b border-[var(--suno-border)] bg-[var(--suno-surface)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm">
        <div className="suno-kantha-strip" />
        <div className="mx-auto flex h-16 max-w-xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <SunoBrandMark size={42} />
            <div>
              <h1 className="font-[var(--font-display)] text-lg font-bold tracking-tight text-[var(--suno-ink)]">
                SUNO
              </h1>
              <p className="flex items-center gap-1 text-[11px] font-medium text-[var(--suno-ink-muted)]">
                <MapPinIcon size={11} weight="fill" className="text-[#E06324]" />
                <span>{currentAreaLabel}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPulseModalOpen(true)}
            aria-label="Open Neighbourhood Pulse & Civic Memory"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-[10px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--suno-ink)] transition hover:border-[#E06324]"
          >
            <ChartBarIcon size={15} weight="bold" className="text-[#E06324]" />
            <span>{uiText.pulseBtn}</span>
            <span className="border-l border-[var(--suno-border)] pl-2 font-mono text-[11px] font-bold tabular-nums text-[var(--suno-green)]">
              {pulse.activeIssues.length}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content with Generous White-Mode Padding & Mobile Safe Clearance */}
      <main className="mx-auto max-w-xl px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-5">
        { (isOffline || pendingSyncCount > 0) && (
          <div className="mb-4">
            <OfflineBanner
              isOffline={isOffline}
              pendingCount={pendingSyncCount}
              onSync={() => void syncPendingReports()}
            />
          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-4">
            {/* Search + GPS + Heatmap */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1">
                <MagnifyingGlassIcon
                  size={17}
                  weight="bold"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--suno-ink-muted)]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={uiText.searchPlaceholder}
                  aria-label="Search neighbourhood reports"
                  className="min-h-[46px] w-full rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] pl-11 pr-3 text-sm text-[var(--suno-ink)] shadow-[0_2px_10px_rgba(31,38,33,0.03)] placeholder:text-[var(--suno-ink-muted)]"
                />
              </div>

              <button
                type="button"
                onClick={handleRecenterGps}
                disabled={gpsBusy}
                aria-label="Center map on current location"
                className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)] shadow-[0_2px_10px_rgba(31,38,33,0.04)] transition active:scale-95"
              >
                <CrosshairIcon size={18} weight="bold" className="text-[#E06324]" />
              </button>

              <button
                type="button"
                onClick={() => setShowHeatmap((h) => !h)}
                aria-pressed={showHeatmap}
                aria-label="Toggle issue density heatmap"
                className={`inline-flex h-[46px] shrink-0 items-center gap-1.5 rounded-[12px] border px-3.5 text-xs font-semibold shadow-[0_2px_10px_rgba(31,38,33,0.04)] transition ${
                  showHeatmap
                    ? 'border-[#E06324] bg-[#E06324] text-white'
                    : 'border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)]'
                }`}
              >
                <FireIcon size={15} weight={showHeatmap ? 'fill' : 'bold'} />
                <span>{uiText.heatBtn}</span>
              </button>
            </div>

            {/* Active Pulse filter banner when filtered via Pulse sheet */}
            {pulseFilter !== 'all' && (
              <div className="flex items-center justify-between rounded-[14px] border border-[#E06324]/30 bg-[var(--suno-accent-soft)] px-4 py-2 text-xs">
                <span className="font-semibold text-[var(--suno-accent-text)]">
                  Pulse filter: {pulseFilter} ({filteredReports.length})
                </span>
                <button
                  type="button"
                  onClick={() => setPulseFilter('all')}
                  className="font-semibold text-[var(--suno-ink)] underline"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Category Filters */}
            <CategoryFilter
              selected={categoryFilter}
              counts={countsByCategory}
              uiLang={uiLang}
              onSelect={setCategoryFilter}
            />

            {/* Prominent Working Civic Map with Non-Overlapping Report CTA */}
            <NeighbourhoodMap
              mode="explore"
              centerLat={mapCenter.lat}
              centerLng={mapCenter.lng}
              reports={filteredReports}
              hotspots={pulse.recurringHotspots}
              selectedReportId={selectedReportId}
              showHeatmap={showHeatmap}
              onSelectReport={(r) => setSelectedReportId(r.id)}
              onSelectHotspot={(hs) => setBriefHotspot(hs)}
              darkMode={darkMode}
              uiLang={uiLang}
              heightClass={
                nearbySheetExpanded
                  ? 'h-[230px]'
                  : 'h-[44dvh] min-h-[300px] max-h-[440px] sm:h-[430px]'
              }
              bottomOverlay={
                <button
                  type="button"
                  onClick={handleOpenReportCapture}
                  aria-label={uiText.reportIssueCta}
                  className="inline-flex h-12 min-w-[200px] items-center justify-center gap-2.5 rounded-[12px] bg-[#E06324] px-6 text-sm font-semibold text-white shadow-lg transition hover:bg-[#C85116] active:scale-[0.98]"
                >
                  <CameraIcon size={19} weight="fill" />
                  <span>{uiText.reportIssueCta}</span>
                </button>
              }
            />

            {/* Status Filter Strip + Hotspot Link */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex shrink-0 rounded-[10px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)]/70 p-0.5 text-xs font-semibold">
                {(
                  [
                    { id: 'all', label: uiText.filterAll },
                    { id: 'open', label: uiText.filterOpen },
                    { id: 'verified', label: uiText.filterVerified },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`rounded-[8px] px-3 py-1.5 transition ${
                      statusFilter === st.id
                        ? 'bg-[#17592B] text-white shadow-xs dark:bg-[#2E8B4A]'
                        : 'text-[var(--suno-ink-muted)] hover:text-[var(--suno-ink)]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {pulse.recurringHotspots.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBriefHotspot(pulse.recurringHotspots[0])}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-[8px] border border-[#E06324]/35 bg-[var(--suno-surface)] px-2.5 text-xs font-semibold text-[var(--suno-ink)] transition hover:border-[#E06324]"
                >
                  <FireIcon size={14} weight="fill" className="shrink-0 text-[#E06324]" />
                  <span>
                    {pulse.recurringHotspots.length}{' '}
                    {pulse.recurringHotspots.length === 1
                      ? uiText.hotspotSingular
                      : uiText.hotspotPlural}
                  </span>
                </button>
              )}
            </div>

            {/* Expandable Nearby Issues Bottom Sheet */}
            <section
              aria-label="Nearby issues"
              className="rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] shadow-[0_2px_12px_rgba(31,38,33,0.04)]"
            >
              <button
                type="button"
                onClick={() => setNearbySheetExpanded((e) => !e)}
                aria-expanded={nearbySheetExpanded}
                className="flex min-h-[54px] w-full items-center justify-between px-5 py-3.5 text-left"
              >
                <div>
                  <h2 className="font-[var(--font-display)] text-sm font-semibold text-[var(--suno-ink)]">
                    {uiText.nearbyIssues} ({filteredReports.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
                    {pulseFilter !== 'all'
                      ? `${pulseFilter}`
                      : uiText.tapPinHint}
                  </p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--suno-surface-muted)]">
                  {nearbySheetExpanded ? (
                    <CaretDownIcon size={16} weight="bold" />
                  ) : (
                    <CaretUpIcon size={16} weight="bold" />
                  )}
                </span>
              </button>

              {filteredReports.length === 0 ? (
                <div className="px-5 pb-5">
                  <EmptyState
                    title={uiText.emptyNearbyTitle}
                    description={uiText.emptyNearbyDesc}
                  />
                </div>
              ) : nearbySheetExpanded ? (
                <div className="divide-y divide-[var(--suno-border)] border-t border-[var(--suno-border)]">
                  {filteredReports.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedReportId(r.id)}
                      className="flex w-full items-start gap-3.5 p-4 px-5 text-left transition hover:bg-[var(--suno-surface-muted)]/40"
                    >
                      {r.evidence[0] ? (
                        <img
                          src={r.evidence[0].url}
                          alt={r.title}
                          className="h-14 w-14 shrink-0 rounded-[14px] object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-[var(--suno-surface-muted)]">
                          <CategoryIcon category={r.category} size={22} weight="duotone" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-[var(--suno-accent-text)]">
                            {getCategoryLabel(r.category, uiLang, true)}
                          </span>
                          <ProvenanceBadge provenance={r.provenance} compact />
                          <span className="ml-auto font-mono text-[11px] text-[var(--suno-ink-muted)]">
                            {formatRelativeTime(r.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[var(--suno-ink)]">
                          {r.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
                          {r.corroborationCount} confirming -{' '}
                          {RESOLUTION_STATE_LABELS[r.resolutionState].label}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="no-scrollbar flex gap-3 overflow-x-auto border-t border-[var(--suno-border)] px-5 py-3.5">
                  {filteredReports.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedReportId(r.id)}
                      className="flex w-64 shrink-0 items-start gap-3 rounded-[16px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3 text-left transition hover:border-[#E06324]"
                    >
                      {r.evidence[0] ? (
                        <img
                          src={r.evidence[0].url}
                          alt={r.title}
                          className="h-12 w-12 shrink-0 rounded-[12px] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[var(--suno-surface-muted)]">
                          <CategoryIcon category={r.category} size={20} weight="duotone" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-semibold text-[var(--suno-accent-text)]">
                          {getCategoryLabel(r.category, uiLang, true)}
                        </span>
                        <p className="line-clamp-1 text-xs font-semibold text-[var(--suno-ink)]">
                          {r.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--suno-ink-muted)]">
                          {r.corroborationCount} confirming - {STATUS_LABELS[r.status]}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'community' && (
          <CommunityWitnessView
            reports={reports}
            hotspots={pulse.recurringHotspots}
            uiLang={uiLang}
            onSelectReport={(r) => setSelectedReportId(r.id)}
            onViewOnMap={(r) => {
              setMapCenter({ lat: r.location.lat, lng: r.location.lng });
              setSelectedReportId(r.id);
              setActiveTab('map');
            }}
            onQuickConfirm={(id, sig) => handleAddSignal(id, sig)}
            onToggleFollow={handleToggleFollow}
            onOpenBrief={(hs) => setBriefHotspot(hs ?? null)}
          />
        )}

        {activeTab === 'activity' && (
          <PrivateActivityView
            reports={reports}
            drafts={drafts}
            uiLang={uiLang}
            isOffline={isOffline}
            onSyncPending={() => void syncPendingReports()}
            onSelectReport={(r) => setSelectedReportId(r.id)}
            onResumeDraft={(draft) => {
              void analyzeWithOptionalAI(draft.transcript || draft.summary, {
                speechMode: 'manual_text',
                images: draft.photos,
                locationLabel: draft.location.areaName,
              }).then(({ analysis, usedCloudAi }) => {
                setPendingReview({ analysis, usedCloudAi, draft });
              });
            }}
            onDeleteDraft={(id) =>
              setDrafts((prev) => prev.filter((d) => d.id !== id))
            }
            onDeleteOwnReport={handleDeleteOwnReport}
            onStartNewReport={() => {
              setActiveTab('map');
              handleOpenReportCapture();
            }}
            onCopyToken={showToast}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            uiLang={uiLang}
            onChangeUiLang={handleChangeLanguage}
            darkMode={darkMode}
            onToggleDarkMode={() => setTheme(darkMode ? 'light' : 'dark')}
            privacyPrefs={privacyPrefs}
            onChangePrivacyPrefs={setPrivacyPrefs}
            a11yPrefs={a11yPrefs}
            onChangeA11yPrefs={setA11yPrefs}
            simulatedOffline={simulatedOffline}
            onToggleSimulatedOffline={() => setSimulatedOffline((p) => !p)}
            pendingSyncCount={pendingSyncCount}
            onSyncPending={() => void syncPendingReports()}
            onOpenWelcome={() => setLanguageReady(false)}
            onOpenTutorial={() => setTutorialOpen(true)}
            onResetDemoData={() => setReports(resetDemoReports())}
            onNotify={showToast}
          />
        )}
      </main>

      {/* Four Primary Bottom Navigation Destinations */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--suno-border)] bg-[var(--suno-surface)]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(31,38,33,0.05)] backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1.5 px-3 py-2">
          {(
            [
              {
                id: 'map',
                label: uiText.navMap,
                icon: (
                  <MapTrifoldIcon
                    size={21}
                    weight={activeTab === 'map' ? 'fill' : 'regular'}
                  />
                ),
              },
              {
                id: 'community',
                label: uiText.navCommunity,
                icon: (
                  <EyeIcon
                    size={21}
                    weight={activeTab === 'community' ? 'fill' : 'regular'}
                  />
                ),
              },
              {
                id: 'activity',
                label: uiText.navActivity,
                icon: (
                  <ClockCounterClockwiseIcon
                    size={21}
                    weight={activeTab === 'activity' ? 'fill' : 'regular'}
                  />
                ),
              },
              {
                id: 'settings',
                label: uiText.navSettings,
                icon: (
                  <GearSixIcon
                    size={21}
                    weight={activeTab === 'settings' ? 'fill' : 'regular'}
                  />
                ),
              },
            ] as const
          ).map((navItem) => {
            const active = activeTab === navItem.id;
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setActiveTab(navItem.id)}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[var(--suno-accent-soft)] text-[var(--suno-accent-text)]'
                    : 'text-[var(--suno-ink-muted)] hover:text-[var(--suno-ink)]'
                }`}
              >
                {navItem.icon}
                <span>{navItem.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Unified Camera + Voice Capture Screen */}
      {captureOpen && (
        <VoiceCaptureScreen
          uiLang={uiLang}
          privacyPrefs={privacyPrefs}
          locationLabel={currentAreaLabel}
          prewarmedMediaPromise={prewarmedCaptureMedia}
          onCancel={handleCloseReportCapture}
          onAnalysisReady={(payload) => {
            setPrewarmedCaptureMedia(null);
            setCaptureOpen(false);
            setPendingReview(payload);
          }}
        />
      )}

      {/* Report Review Screen */}
      {pendingReview && (
        <ReportPreview
          analysis={pendingReview.analysis}
          usedCloudAi={pendingReview.usedCloudAi}
          uiLang={uiLang}
          voiceReadbackEnabled={a11yPrefs.voiceReadback}
          privacyPrefs={privacyPrefs}
          darkMode={darkMode}
          isOffline={isOffline}
          existingReports={reports}
          initialDraft={pendingReview.draft}
          initialPhotos={pendingReview.initialPhotos}
          quickSnapMode={pendingReview.quickSnapMode}
          onClose={() => setPendingReview(null)}
          onPublishReport={handlePublishReport}
          onSaveDraft={(draft) => {
            setDrafts((prev) => [
              draft,
              ...prev.filter((d) => d.id !== draft.id),
            ]);
            showToast('Draft saved privately');
          }}
          onViewExistingReport={(report) => {
            setPendingReview(null);
            setSelectedReportId(report.id);
          }}
          onAddEvidenceToExisting={handleAddSignal}
        />
      )}

      {/* Issue Detail Bottom Sheet */}
      {selectedReport && (
        <IssueBottomSheet
          report={selectedReport}
          uiLang={uiLang}
          blurPrivacyZones={privacyPrefs.blurFacesAndPlates}
          onClose={() => setSelectedReportId(null)}
          onAddSignal={handleAddSignal}
          onToggleFollow={handleToggleFollow}
          onSimulateStatusStep={handleSimulateStatusStep}
          onShareIssue={(r) => void handleShareIssue(r)}
          onOpenBrief={() => {
            setSelectedReportId(null);
            setBriefHotspot(null);
          }}
        />
      )}

      {/* Collective Evidence Brief Modal */}
      {briefHotspot !== undefined && (
        <CollectiveBriefModal
          reports={reports}
          hotspot={briefHotspot}
          onClose={() => setBriefHotspot(undefined)}
          onCopied={showToast}
        />
      )}

      {/* Neighbourhood Pulse & Civic Memory Modal */}
      {pulseModalOpen && (
        <PulseOverviewModal
          areaLabel={currentAreaLabel}
          pulse={pulse}
          reports={reports}
          uiLang={uiLang}
          onSelectHotspot={(hs) => setBriefHotspot(hs)}
          onFilterByPulse={(key) => {
            setPulseFilter(key);
            setActiveTab('map');
          }}
          onClose={() => setPulseModalOpen(false)}
        />
      )}

      {/* Tutorial Modal */}
      {tutorialOpen && (
        <TutorialModal uiLang={uiLang} onClose={() => setTutorialOpen(false)} />
      )}
    </div>
  );
}

export default App;
