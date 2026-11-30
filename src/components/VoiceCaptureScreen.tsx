import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowRightIcon,
  CameraIcon,
  CameraRotateIcon,
  ImageIcon,
  MicrophoneIcon,
  SparkleIcon,
  XIcon,
} from '@phosphor-icons/react';
import { ISSUE_SUBTYPE_LABELS } from '../lib/civicTaxonomy';
import { analyzeWithOptionalAI } from '../lib/geminiEnhancer';
import { LANGUAGE_LABELS } from '../lib/i18n';
import { analyzeVoiceTranscript, mergePartialRepeat } from '../lib/nlpEngine';
import { captureVideoFrameAsDataUrl, sanitizePhotoList } from '../lib/privacy';
import {
  VoiceSessionController,
  acquireCombinedCaptureMedia,
  hasLiveTracks,
  stopCombinedCaptureMedia,
  stopSpeaking,
  type CombinedCaptureMedia,
} from '../lib/speechService';
import { getLanguageMeta, getUiText } from '../lib/translations';
import {
  isMobilePhoneDevice,
  loadOptionalWisprKey,
  loadVoiceInputPreference,
  saveVoiceInputPreference,
  transcribeWithWisprApi,
} from '../lib/wisprFlow';
import type {
  PrivacyPreferences,
  SpeechMode,
  UiLanguageCode,
  VoiceAnalysis,
  VoiceInputPreference,
} from '../types/suno';

type CaptureState = 'idle' | 'listening' | 'processing' | 'clarification';

interface VoiceCaptureScreenProps {
  uiLang: UiLanguageCode;
  privacyPrefs: PrivacyPreferences;
  locationLabel?: string;
  prewarmedMediaPromise?: Promise<CombinedCaptureMedia> | null;
  onCancel: () => void;
  onAnalysisReady: (payload: {
    analysis: VoiceAnalysis;
    audioDataUrl?: string;
    usedCloudAi: boolean;
    initialPhotos?: string[];
    quickSnapMode?: boolean;
  }) => void;
}

export function VoiceCaptureScreen({
  uiLang,
  privacyPrefs,
  locationLabel,
  prewarmedMediaPromise,
  onCancel,
  onAnalysisReady,
}: VoiceCaptureScreenProps) {
  const [voiceEngine, setVoiceEngine] = useState<VoiceInputPreference>(() =>
    loadVoiceInputPreference(),
  );
  const [captureState, setCaptureState] = useState<CaptureState>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment',
  );
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraUnavailable, setCameraUnavailable] = useState(false);

  const [interimText, setInterimText] = useState('');
  const [manualText, setManualText] = useState('');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [micRetryPrompt, setMicRetryPrompt] = useState(false);
  const [clarificationNote, setClarificationNote] = useState<string | null>(
    null,
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const micSessionRef = useRef<VoiceSessionController | null>(null);
  const captionInputRef = useRef<HTMLTextAreaElement | null>(null);
  const pendingPhotoRef = useRef<string | null>(null);
  const prevTranscriptRef = useRef('');
  const manualTextRef = useRef('');
  const userEditedRef = useRef(false);
  const lastVolumeUpdateRef = useRef(0);
  const uiText = getUiText(uiLang);
  const speechLocale = getLanguageMeta(uiLang).speechLocale;
  const hasWisprApiKey = Boolean(loadOptionalWisprKey());
  const isPhone = isMobilePhoneDevice();

  const stopCameraStream = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setCameraReady(false);
  };

  const attachVideoStream = async (stream: MediaStream | null) => {
    if (!stream || !hasLiveTracks(stream)) {
      setCameraUnavailable(true);
      setCameraReady(false);
      return;
    }
    cameraStreamRef.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play().catch(() => undefined);
    }
    setCameraUnavailable(false);
    setCameraReady(true);
  };

  const startCameraStream = async (facing: 'environment' | 'user') => {
    stopCameraStream();
    const media = await acquireCombinedCaptureMedia(facing, false);
    await attachVideoStream(media.videoStream);
  };

  const finalizeAndSubmit = async (
    rawTranscript: string,
    opts?: {
      asrConfidence?: number;
      noisyAudioFlag?: boolean;
      speechMode?: SpeechMode;
      partialMerge?: boolean;
      audioDataUrl?: string;
      photoUrl?: string | null;
    },
  ) => {
    setCaptureState('processing');
    setBusy(true);
    const finalPhoto = opts?.photoUrl ?? pendingPhotoRef.current ?? capturedPhoto;
    const images = finalPhoto ? [finalPhoto] : [];

    try {
      if (opts?.partialMerge && prevTranscriptRef.current) {
        const merged = mergePartialRepeat(
          prevTranscriptRef.current,
          rawTranscript,
        );
        if (!merged.isNoisyOrUnclear) {
          stopCameraStream();
          onAnalysisReady({
            analysis: merged,
            audioDataUrl: opts.audioDataUrl,
            usedCloudAi: false,
            initialPhotos: images.length > 0 ? images : undefined,
            quickSnapMode: !rawTranscript.trim() && images.length > 0,
          });
          return;
        }
      }

      const { analysis, usedCloudAi } = await analyzeWithOptionalAI(
        rawTranscript,
        {
          asrConfidence: opts?.asrConfidence,
          noisyAudioFlag: opts?.noisyAudioFlag,
          speechMode: opts?.speechMode,
          autoRedactPii: privacyPrefs.autoRedactPii,
          images,
          locationLabel,
        },
      );

      if (
        analysis.isNoisyOrUnclear &&
        rawTranscript.trim() &&
        images.length === 0 &&
        opts?.speechMode !== 'manual_text'
      ) {
        prevTranscriptRef.current = analysis.rawTranscript;
        setManualText(analysis.rawTranscript);
        setClarificationNote(
          analysis.unclearPrompt ||
            'Audio sounded unclear. Edit or re-dictate the caption before continuing.',
        );
        setCaptureState('clarification');
        return;
      }

      stopCameraStream();
      onAnalysisReady({
        analysis: { ...analysis, isNoisyOrUnclear: false },
        audioDataUrl: opts?.audioDataUrl,
        usedCloudAi,
        initialPhotos: images.length > 0 ? images : undefined,
        quickSnapMode: !rawTranscript.trim() && images.length > 0,
      });
    } finally {
      setBusy(false);
    }
  };

  const startMicDictation = async (existingAudioStream?: MediaStream | null) => {
    stopSpeaking();
    micSessionRef.current?.cancel();
    micSessionRef.current = null;
    setClarificationNote(null);
    setInterimText('');
    setMicRetryPrompt(false);

    const controller = new VoiceSessionController({
      onInterimTranscript: (interim, finalized) => {
        const combined = `${finalized} ${interim}`.trim();
        setInterimText(combined);
        if (combined && !userEditedRef.current) {
          manualTextRef.current = combined;
          setManualText(combined);
        }
      },
      onVolumeLevel: (level) => {
        const now = Date.now();
        if (now - lastVolumeUpdateRef.current >= 90) {
          lastVolumeUpdateRef.current = now;
          setMicVolume(level);
        }
      },
      onWaveformBins: () => {},
      onComplete: async (res) => {
        const manualTyped = userEditedRef.current
          ? manualTextRef.current.trim()
          : '';
        let finalTranscript =
          manualTyped || res.transcript || manualTextRef.current.trim();
        let resolvedMode: SpeechMode = manualTyped ? 'manual_text' : 'live_mic';

        if (
          !manualTyped &&
          res.audioWavBase64 &&
          (hasWisprApiKey || !finalTranscript)
        ) {
          const wisprRes = await transcribeWithWisprApi(
            res.audioWavBase64,
            speechLocale,
          );
          if (wisprRes.ok && wisprRes.text) {
            finalTranscript = wisprRes.text;
            resolvedMode = 'wispr_api';
          }
        }

        const photo = pendingPhotoRef.current;
        if (!finalTranscript && !photo) {
          setCaptureState('idle');
          setMicVolume(0);
          setClarificationNote('Speak or type what is wrong, or attach a photo.');
          captionInputRef.current?.focus();
          return;
        }

        await finalizeAndSubmit(finalTranscript, {
          asrConfidence:
            resolvedMode === 'wispr_api'
              ? 0.96
              : manualTyped
                ? 0.95
                : res.confidence,
          noisyAudioFlag: manualTyped ? false : res.noisyFlag,
          speechMode: resolvedMode,
          partialMerge: captureState === 'clarification',
          audioDataUrl: res.audioDataUrl,
          photoUrl: photo,
        });
      },
    });

    micSessionRef.current = controller;
    const status = await controller.start(speechLocale, existingAudioStream);
    if (!status.started) {
      micSessionRef.current = null;
      setCaptureState('idle');
      setMicVolume(0);
      setMicRetryPrompt(true);
      if (!isPhone) {
        setTimeout(() => captionInputRef.current?.focus(), 60);
      }
      return;
    }
    setMicRetryPrompt(false);
    setCaptureState('listening');
  };

  useEffect(() => {
    let active = true;
    const shouldAutoMic = voiceEngine === 'browser_mic';

    const initUnifiedCapture = async () => {
      let media = prewarmedMediaPromise ? await prewarmedMediaPromise : null;
      if (!active) return;

      let ownedFreshMedia = false;
      const videoEnded = Boolean(
        media?.videoStream && !hasLiveTracks(media.videoStream),
      );
      const audioEnded = Boolean(
        media?.audioStream && !hasLiveTracks(media.audioStream),
      );
      const needsFresh = !media || videoEnded || (shouldAutoMic && audioEnded);

      if (needsFresh) {
        media = await acquireCombinedCaptureMedia('environment', shouldAutoMic);
        ownedFreshMedia = true;
      }

      if (!active) {
        if (ownedFreshMedia) {
          stopCombinedCaptureMedia(media);
        }
        return;
      }

      await attachVideoStream(media?.videoStream ?? null);

      if (shouldAutoMic) {
        await startMicDictation(media?.audioStream ?? null);
        if (!active) {
          micSessionRef.current?.cancel();
          micSessionRef.current = null;
        }
      }
      if (!isPhone) {
        setTimeout(() => captionInputRef.current?.focus(), 80);
      }
    };

    void initUnifiedCapture();

    return () => {
      active = false;
      micSessionRef.current?.cancel();
      micSessionRef.current = null;
      stopCameraStream();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const liveCaption = manualText || interimText;
  const livePreview = useMemo(() => {
    if (!liveCaption.trim()) return null;
    return analyzeVoiceTranscript(liveCaption, {
      speechMode:
        voiceEngine === 'wispr_desktop' ? 'wispr_desktop' : 'live_mic',
      autoRedactPii: privacyPrefs.autoRedactPii,
    });
  }, [liveCaption, voiceEngine, privacyPrefs.autoRedactPii]);

  const handleToggleVoiceEngine = () => {
    const next: VoiceInputPreference =
      voiceEngine === 'wispr_desktop' ? 'browser_mic' : 'wispr_desktop';
    saveVoiceInputPreference(next);
    setVoiceEngine(next);
    setClarificationNote(null);
    if (next === 'wispr_desktop') {
      micSessionRef.current?.cancel();
      micSessionRef.current = null;
      setMicVolume(0);
      setCaptureState('idle');
      setTimeout(() => captionInputRef.current?.focus(), 60);
    } else {
      userEditedRef.current = false;
      void startMicDictation();
    }
  };

  const handleFlipCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    void startCameraStream(next);
  };

  const handleFileAttach = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const urls = await sanitizePhotoList(files, {
        blurPrivacyZones: privacyPrefs.blurFacesAndPlates,
        maxPhotos: 1,
      });
      if (urls[0]) {
        pendingPhotoRef.current = urls[0];
        setCapturedPhoto(urls[0]);

        const writtenText = (manualTextRef.current || interimText).trim();
        if (writtenText) {
          if (
            captureState === 'listening' &&
            micSessionRef.current &&
            !userEditedRef.current
          ) {
            setCaptureState('processing');
            micSessionRef.current.stop();
            return;
          }
          micSessionRef.current?.cancel();
          micSessionRef.current = null;
          await finalizeAndSubmit(writtenText, {
            asrConfidence: 0.95,
            noisyAudioFlag: false,
            speechMode:
              voiceEngine === 'wispr_desktop' ? 'wispr_desktop' : 'manual_text',
            photoUrl: urls[0],
          });
        }
      }
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleShutterPress = () => {
    if (busy || captureState === 'processing') return;

    let snapUrl = pendingPhotoRef.current ?? capturedPhoto;
    if (!snapUrl && cameraReady && videoRef.current) {
      snapUrl = captureVideoFrameAsDataUrl(videoRef.current, {
        blurPrivacyZones: privacyPrefs.blurFacesAndPlates,
      });
      if (snapUrl) {
        pendingPhotoRef.current = snapUrl;
        setCapturedPhoto(snapUrl);
      }
    }

    const writtenManually =
      userEditedRef.current && manualTextRef.current.trim().length > 0;
    if (
      captureState === 'listening' &&
      micSessionRef.current &&
      !writtenManually
    ) {
      setCaptureState('processing');
      micSessionRef.current.stop();
      return;
    }

    micSessionRef.current?.cancel();
    micSessionRef.current = null;

    const text = (manualTextRef.current || liveCaption).trim();
    if (!text && !snapUrl) {
      setClarificationNote('Speak or type what is wrong, or attach a photo.');
      captionInputRef.current?.focus();
      return;
    }

    void finalizeAndSubmit(text, {
      asrConfidence: 0.95,
      noisyAudioFlag: false,
      speechMode:
        voiceEngine === 'wispr_desktop' ? 'wispr_desktop' : 'manual_text',
      photoUrl: snapUrl,
    });
  };

  const handleClose = () => {
    micSessionRef.current?.cancel();
    micSessionRef.current = null;
    stopCameraStream();
    stopSpeaking();
    onCancel();
  };

  const statusText =
    captureState === 'listening'
      ? uiText.captureLiveStatus
      : voiceEngine === 'wispr_desktop'
        ? uiText.captureWisprStatus
        : cameraReady
          ? uiText.captureCamReadyStatus
          : uiText.captureDictateSub;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#111713] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Camera and voice capture screen"
    >
      {/* Top Minimal Overlay Bar */}
      <div className="relative flex flex-1 overflow-hidden">
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-3">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close capture"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition active:scale-95"
          >
            <XIcon size={18} weight="bold" />
          </button>

          <div className="inline-flex items-center gap-2 rounded-[8px] bg-black/50 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
            <span
              className={`h-2 w-2 rounded-full ${
                captureState === 'listening' || cameraReady
                  ? 'animate-pulse bg-[#E06324]'
                  : 'bg-[#2E8B4A]'
              }`}
            />
            <span>{statusText}</span>
          </div>

          {cameraReady && !capturedPhoto ? (
            <button
              type="button"
              onClick={handleFlipCamera}
              aria-label="Flip camera"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition active:scale-95"
            >
              <CameraRotateIcon size={19} weight="bold" />
            </button>
          ) : (
            <div className="h-10 w-10" aria-hidden="true" />
          )}
        </div>

        {/* Camera Viewfinder / Snapped Frame / Clean Fallback */}
        {capturedPhoto ? (
          <div className="relative h-full w-full">
            <img
              src={capturedPhoto}
              alt="Captured issue frame"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => {
                pendingPhotoRef.current = null;
                setCapturedPhoto(null);
              }}
              className="absolute right-4 top-16 z-20 rounded-[8px] bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm"
            >
              {uiText.retakePhoto}
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${
                cameraReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
            {(!cameraReady || cameraUnavailable) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-8 pb-28 text-center">
                <label className="inline-flex cursor-pointer flex-col items-center gap-2 rounded-[16px] border border-white/15 bg-white/5 px-6 py-5 transition hover:border-[#E06324] active:scale-95">
                  <CameraIcon size={30} weight="fill" className="text-[#E06324]" />
                  <span className="text-sm font-semibold text-white">
                    {uiText.captureTapPhoto}
                  </span>
                  <span className="text-xs text-white/60">
                    {uiText.captureDictateSub}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    aria-label="Capture photo from device camera"
                    className="sr-only"
                    onChange={(e) => void handleFileAttach(e)}
                  />
                </label>
              </div>
            )}
          </>
        )}

        {/* Live Dictation Caption Overlay */}
        <div className="absolute inset-x-4 bottom-4 z-20 rounded-[14px] border border-white/15 bg-[#111713]/85 p-3 backdrop-blur-md">
          {captureState === 'listening' && (
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#F8D08B]">
              <span className="inline-flex items-center gap-1.5">
                <MicrophoneIcon size={13} weight="fill" className="text-[#E06324]" />
                <span>{uiText.captureLiveStatus}</span>
              </span>
              <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                {[0.55, 1, 0.7].map((mult, idx) => {
                  const pct = Math.max(
                    28,
                    Math.min(100, Math.round((0.25 + micVolume * 0.9) * mult * 100)),
                  );
                  return (
                    <span
                      key={idx}
                      style={{ height: `${pct}%` }}
                      className="w-[3px] rounded-[1px] bg-[#E06324] transition-[height] duration-100"
                    />
                  );
                })}
              </span>
            </div>
          )}

          {voiceEngine === 'browser_mic' &&
            captureState === 'idle' &&
            micRetryPrompt && (
              <button
                type="button"
                onClick={() => void startMicDictation()}
                className="mb-2 inline-flex items-center gap-1.5 rounded-[8px] border border-[#E06324]/45 bg-[#E06324]/20 px-2.5 py-1 text-[11px] font-semibold text-[#F8D08B] transition active:scale-95"
              >
                <MicrophoneIcon size={13} weight="fill" />
                <span>{uiText.captureDictateSub}</span>
              </button>
            )}

          {clarificationNote && (
            <p className="mb-1.5 text-xs font-semibold text-[#F8D08B]">
              {clarificationNote}
            </p>
          )}
          <textarea
            ref={captionInputRef}
            rows={2}
            enterKeyHint="done"
            value={liveCaption}
            onChange={(e) => {
              manualTextRef.current = e.target.value;
              userEditedRef.current = Boolean(e.target.value);
              setManualText(e.target.value);
              setInterimText('');
              setClarificationNote(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleShutterPress();
              }
            }}
            aria-label="Dictate or type what is wrong"
            placeholder={
              voiceEngine === 'wispr_desktop' && !isPhone
                ? uiText.captureWisprPlaceholder
                : uiText.capturePlaceholder
            }
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-white outline-none placeholder:text-white/55"
          />

          {livePreview && (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-white/15 pt-2 text-[11px] leading-tight">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#6AD18B]">
                <span
                  className="h-1.5 w-1.5 rounded-[1px] bg-[#6AD18B]"
                  aria-hidden="true"
                />
                {livePreview.intelligence
                  ? ISSUE_SUBTYPE_LABELS[livePreview.intelligence.issue_type]
                  : livePreview.category}
              </span>
              <span className="text-white/25" aria-hidden="true">/</span>
              <span className="text-white/75">
                {LANGUAGE_LABELS[livePreview.detectedLanguage]}
              </span>
              {livePreview.locationClues[0] && (
                <>
                  <span className="text-white/25" aria-hidden="true">/</span>
                  <span className="text-[#F8D08B]">
                    {livePreview.locationClues[0]}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Snapchat Shutter Dock: Gallery | Concentric Shutter+Mic | Mic Mode */}
      <div className="mx-auto flex w-full max-w-xl items-center justify-between px-8 py-4">
        <label
          aria-label="Attach photo"
          title="Attach photo"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition active:scale-95"
        >
          <ImageIcon size={20} weight="duotone" />
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => void handleFileAttach(e)}
          />
        </label>

        <button
          type="button"
          onClick={handleShutterPress}
          disabled={busy || captureState === 'processing'}
          aria-label="Snap and review report"
          className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-[3px] border-white p-1 transition active:scale-95 disabled:opacity-60"
        >
          <span
            className={`flex h-full w-full items-center justify-center rounded-full transition ${
              captureState === 'listening'
                ? 'bg-[#E06324] shadow-[0_0_24px_rgba(224,99,36,0.65)]'
                : 'bg-[#E06324] hover:bg-[#C85116]'
            }`}
          >
            {capturedPhoto ? (
              <ArrowRightIcon size={28} weight="bold" className="text-white" />
            ) : cameraReady ? (
              <CameraIcon size={28} weight="fill" className="text-white" />
            ) : liveCaption.trim() ? (
              <ArrowRightIcon size={28} weight="bold" className="text-white" />
            ) : (
              <MicrophoneIcon size={28} weight="fill" className="text-white" />
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={handleToggleVoiceEngine}
          aria-label={
            voiceEngine === 'wispr_desktop'
              ? 'Switch to browser microphone'
              : 'Switch to Wispr Flow hotkey dictation'
          }
          title={
            voiceEngine === 'wispr_desktop'
              ? 'Wispr Flow dictation active'
              : 'Direct Mic active'
          }
          className={`flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-95 ${
            voiceEngine === 'wispr_desktop'
              ? 'border-[#E06324]/70 bg-[#E06324]/25 text-[#F8D08B]'
              : 'border-white/20 bg-white/10 text-white'
          }`}
        >
          {voiceEngine === 'wispr_desktop' ? (
            <SparkleIcon size={19} weight="fill" />
          ) : (
            <MicrophoneIcon size={19} weight="bold" />
          )}
        </button>
      </div>
    </div>
  );
}
