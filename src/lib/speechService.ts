import { getLanguageMeta } from './translations';
import type { UiLanguageCode } from '../types/suno';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface CombinedCaptureMedia {
  videoStream: MediaStream | null;
  audioStream: MediaStream | null;
  cameraUnavailable: boolean;
}

function splitTracksByKind(
  stream: MediaStream,
  kind: 'video' | 'audio',
): MediaStream | null {
  const tracks =
    kind === 'video' ? stream.getVideoTracks() : stream.getAudioTracks();
  if (tracks.length === 0) return null;
  if (typeof MediaStream !== 'undefined') {
    return new MediaStream(tracks);
  }
  return stream;
}

/**
 * Checks whether any track in the given MediaStream is still live.
 */
export function hasLiveTracks(stream: MediaStream | null | undefined): boolean {
  if (!stream) return false;
  return stream.getTracks().some((track) => track.readyState !== 'ended');
}

/**
 * Requests camera and microphone together in a single browser permission prompt
 * when speech auto-start is active, with resilient single-modality fallbacks.
 */
export async function acquireCombinedCaptureMedia(
  facingMode: 'environment' | 'user' = 'environment',
  withAudio = true,
): Promise<CombinedCaptureMedia> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    return { videoStream: null, audioStream: null, cameraUnavailable: true };
  }

  const videoConstraints: MediaTrackConstraints = {
    facingMode: { ideal: facingMode },
    width: { ideal: 1280 },
    height: { ideal: 960 },
  };
  const audioConstraints: MediaTrackConstraints = {
    echoCancellation: true,
    noiseSuppression: true,
  };

  if (withAudio) {
    try {
      const combined = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: audioConstraints,
      });
      const videoStream = splitTracksByKind(combined, 'video');
      const audioStream = splitTracksByKind(combined, 'audio');
      return {
        videoStream,
        audioStream,
        cameraUnavailable: !videoStream,
      };
    } catch {
      // Combined request may fail if camera or mic is missing/denied individually; fall back independently
    }
  }

  let videoStream: MediaStream | null = null;
  let audioStream: MediaStream | null = null;

  try {
    videoStream = await navigator.mediaDevices.getUserMedia({
      video: videoConstraints,
      audio: false,
    });
  } catch {
    try {
      videoStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode } },
        audio: false,
      });
    } catch {
      videoStream = null;
    }
  }

  if (withAudio) {
    try {
      audioStream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
      });
    } catch {
      audioStream = null;
    }
  }

  return {
    videoStream,
    audioStream,
    cameraUnavailable: !videoStream,
  };
}

/**
 * Stops both video and audio streams returned from acquireCombinedCaptureMedia.
 */
export function stopCombinedCaptureMedia(media: CombinedCaptureMedia | null | undefined): void {
  if (!media) return;
  media.videoStream?.getTracks().forEach((track) => track.stop());
  media.audioStream?.getTracks().forEach((track) => track.stop());
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakText(
  text: string,
  uiLang: UiLanguageCode,
  onStart?: () => void,
  onEnd?: () => void,
): void {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    const preferredLocale = getLanguageMeta(uiLang).speechLocale;
    const targetPrefixes =
      uiLang === 'en'
        ? ['en-IN', 'en']
        : [preferredLocale, 'hi-IN', 'en-IN', 'hi'];

    let pickedVoice: SpeechSynthesisVoice | undefined;
    for (const prefix of targetPrefixes) {
      pickedVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(prefix.toLowerCase()),
      );
      if (pickedVoice) break;
    }

    if (pickedVoice) {
      utterance.voice = pickedVoice;
      utterance.lang = pickedVoice.lang;
    } else {
      utterance.lang = preferredLocale;
    }

    utterance.rate = 0.96;
    utterance.pitch = 1.02;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

function encodePcmChunksTo16kWavBase64(
  chunks: Float32Array[],
  sourceRate: number,
): string | undefined {
  if (chunks.length === 0 || sourceRate <= 0) return undefined;
  let totalLen = 0;
  for (const c of chunks) totalLen += c.length;
  if (totalLen === 0) return undefined;

  const merged = new Float32Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }

  const targetRate = 16000;
  const ratio = sourceRate / targetRate;
  const targetLen = Math.max(1, Math.floor(totalLen / ratio));
  const dataBytes = targetLen * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeAscii = (pos: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataBytes, true);

  for (let i = 0; i < targetLen; i++) {
    const srcIdx = i * ratio;
    const i0 = Math.floor(srcIdx);
    const i1 = Math.min(totalLen - 1, i0 + 1);
    const frac = srcIdx - i0;
    const sample = merged[i0] * (1 - frac) + merged[i1] * frac;
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

export interface LiveVoiceSessionCallbacks {
  onInterimTranscript: (interim: string, finalized: string) => void;
  onVolumeLevel: (level: number) => void;
  onWaveformBins?: (bins: number[]) => void;
  onComplete: (result: {
    transcript: string;
    confidence: number;
    audioDataUrl?: string;
    audioWavBase64?: string;
    noisyFlag: boolean;
    errorMessage?: string;
  }) => void;
}

export class VoiceSessionController {
  private recognition: SpeechRecognitionInstance | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private scriptNode: ScriptProcessorNode | null = null;
  private pcmChunks: Float32Array[] = [];
  private pcmSampleRate = 16000;
  private rafId: number | null = null;
  private restartTimer: ReturnType<typeof setTimeout> | null = null;
  private restartCount = 0;
  private fatalSpeechError = false;
  private speechLang = 'hi-IN';
  private chunks: BlobPart[] = [];
  private finalizedText = '';
  private interimText = '';
  private confidenceSum = 0;
  private confidenceCount = 0;
  private volumeSamples: number[] = [];
  private stopped = false;
  private speechError: string | undefined;
  private callbacks: LiveVoiceSessionCallbacks;

  constructor(callbacks: LiveVoiceSessionCallbacks) {
    this.callbacks = callbacks;
  }

  async start(
    speechLang = 'hi-IN',
    existingAudioStream?: MediaStream | null,
  ): Promise<{
    started: boolean;
    micGranted: boolean;
    hasAsr: boolean;
    errorReason?: string;
  }> {
    this.stopped = false;
    this.fatalSpeechError = false;
    this.restartCount = 0;
    this.speechLang = speechLang;
    this.finalizedText = '';
    this.interimText = '';
    this.confidenceSum = 0;
    this.confidenceCount = 0;
    this.volumeSamples = [];
    this.pcmChunks = [];
    this.speechError = undefined;
    this.chunks = [];

    if (this.restartTimer !== null) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }

    let micGranted = false;
    if (hasLiveTracks(existingAudioStream)) {
      this.mediaStream = existingAudioStream ?? null;
      micGranted = true;
      if (this.mediaStream) {
        this.setupAudioMeterAndRecorder(this.mediaStream);
      }
    } else if (existingAudioStream === undefined && navigator.mediaDevices?.getUserMedia) {
      try {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
        micGranted = true;
        this.setupAudioMeterAndRecorder(this.mediaStream);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Microphone permission denied';
        return {
          started: false,
          micGranted: false,
          hasAsr: isSpeechRecognitionSupported(),
          errorReason: msg,
        };
      }
    }

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      return {
        started: micGranted,
        micGranted,
        hasAsr: false,
        errorReason: micGranted
          ? undefined
          : 'Microphone & Speech API unavailable in this browser',
      };
    }

    const asrStarted = this.startSpeechRecognitionInstance(RecognitionCtor);
    if (!asrStarted && !micGranted) {
      return {
        started: false,
        micGranted: false,
        hasAsr: false,
        errorReason: 'Speech recognition could not start',
      };
    }

    return {
      started: asrStarted || micGranted,
      micGranted,
      hasAsr: asrStarted,
      errorReason: asrStarted ? undefined : 'Speech recognition could not start',
    };
  }

  private startSpeechRecognitionInstance(
    RecognitionCtor: SpeechRecognitionCtor,
  ): boolean {
    if (this.stopped || this.fatalSpeechError) return false;
    try {
      const rec = new RecognitionCtor();
      rec.lang = this.speechLang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        this.restartCount = 0;
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const alt = res[0];
          if (!alt) continue;
          if (res.isFinal) {
            this.finalizedText = `${this.finalizedText} ${alt.transcript}`.trim();
            if (typeof alt.confidence === 'number' && alt.confidence > 0) {
              this.confidenceSum += alt.confidence;
              this.confidenceCount += 1;
            }
          } else {
            interim = `${interim} ${alt.transcript}`.trim();
          }
        }
        this.interimText = interim;
        this.callbacks.onInterimTranscript(interim, this.finalizedText);
      };

      rec.onerror = (event) => {
        if (event.error === 'no-speech') {
          this.speechError = 'No clear speech detected';
        } else if (event.error === 'audio-capture') {
          this.fatalSpeechError = true;
          this.speechError = 'Could not capture audio from microphone';
        } else if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          this.fatalSpeechError = true;
          this.speechError = 'Microphone permission was blocked';
        } else if (event.error !== 'aborted') {
          this.speechError = `Speech recognition issue (${event.error})`;
        }
      };

      rec.onend = () => {
        if (this.stopped) return;
        // Commit any interim phrase before restarting on ambient pause timeouts
        if (this.interimText) {
          this.finalizedText = `${this.finalizedText} ${this.interimText}`.trim();
          this.interimText = '';
          this.callbacks.onInterimTranscript('', this.finalizedText);
        }
        if (!this.fatalSpeechError && this.restartCount < 25) {
          this.restartCount += 1;
          this.restartTimer = setTimeout(() => {
            this.restartTimer = null;
            if (!this.stopped && !this.fatalSpeechError) {
              this.startSpeechRecognitionInstance(RecognitionCtor);
            }
          }, 220);
        }
      };

      rec.start();
      this.recognition = rec;
      return true;
    } catch {
      return false;
    }
  }

  private setupAudioMeterAndRecorder(stream: MediaStream): void {
    try {
      if (typeof MediaRecorder !== 'undefined') {
        this.mediaRecorder = new MediaRecorder(stream);
        this.mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) this.chunks.push(e.data);
        };
        this.mediaRecorder.start(250);
      }
    } catch {
      // MediaRecorder optional if browser restricts codec
    }

    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextCtor) return;

      this.audioCtx = new AudioContextCtor();
      this.pcmSampleRate = this.audioCtx.sampleRate || 16000;
      const source = this.audioCtx.createMediaStreamSource(stream);
      const analyser = this.audioCtx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);

      // Capture raw mono PCM frames for 16kHz WAV export (required by Wispr Flow REST API)
      if (typeof this.audioCtx.createScriptProcessor === 'function') {
        const script = this.audioCtx.createScriptProcessor(4096, 1, 1);
        const silentGain = this.audioCtx.createGain();
        silentGain.gain.value = 0;
        script.onaudioprocess = (ev) => {
          if (this.stopped) return;
          const ch = ev.inputBuffer.getChannelData(0);
          if (ch && ch.length > 0 && this.pcmChunks.length < 400) {
            this.pcmChunks.push(new Float32Array(ch));
          }
        };
        source.connect(script);
        script.connect(silentGain);
        silentGain.connect(this.audioCtx.destination);
        this.scriptNode = script;
      }

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (this.stopped) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length / 255;
        const normalized = Math.min(1, avg * 2.4);
        this.volumeSamples.push(normalized);
        this.callbacks.onVolumeLevel(normalized);

        if (this.callbacks.onWaveformBins) {
          const binCount = 18;
          const step = Math.max(1, Math.floor(dataArray.length / binCount));
          const bins: number[] = [];
          for (let b = 0; b < binCount; b++) {
            const val = dataArray[Math.min(dataArray.length - 1, b * step)] / 255;
            bins.push(Math.max(0.14, Math.min(1, val * 1.9)));
          }
          this.callbacks.onWaveformBins(bins);
        }

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    } catch {
      // Audio meter fallback
    }
  }

  stop(): void {
    if (this.stopped) return;
    this.finish();
  }

  /**
   * Aborts active capture without emitting onComplete (used on modal close/unmount).
   */
  cancel(): void {
    if (this.stopped) return;
    this.stopped = true;
    if (this.restartTimer !== null) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.recognition) {
      this.recognition.onend = null;
      this.recognition.onerror = null;
      this.recognition.onresult = null;
      try {
        this.recognition.abort();
      } catch {
        // ignore
      }
    }
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.onstop = null;
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    this.cleanupStreams();
  }

  private finish(): void {
    if (this.stopped) return;
    this.stopped = true;

    if (this.restartTimer !== null) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (this.recognition) {
      this.recognition.onend = null;
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
    }

    let settled = false;
    const finalizePayload = (audioDataUrl?: string) => {
      if (settled) return;
      settled = true;
      const audioWavBase64 = encodePcmChunksTo16kWavBase64(
        this.pcmChunks,
        this.pcmSampleRate,
      );
      this.cleanupStreams();
      const combined = `${this.finalizedText} ${this.interimText}`.trim();
      const avgConf =
        this.confidenceCount > 0
          ? this.confidenceSum / this.confidenceCount
          : combined
            ? 0.85
            : 0.2;

      const maxVol =
        this.volumeSamples.length > 0 ? Math.max(...this.volumeSamples) : 0.4;
      const minVol =
        this.volumeSamples.length > 0 ? Math.min(...this.volumeSamples) : 0;
      const noisyFlag =
        (this.volumeSamples.length > 15 && minVol > 0.35 && maxVol - minVol < 0.12) ||
        avgConf < 0.48;

      this.callbacks.onComplete({
        transcript: combined,
        confidence: Number(avgConf.toFixed(2)),
        audioDataUrl,
        audioWavBase64,
        noisyFlag,
        errorMessage: !combined && !audioWavBase64 ? this.speechError : undefined,
      });
    };

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      // Safeguard against mobile Safari/WebView MediaRecorder.onstop stalls
      const stopWatchdog = setTimeout(() => finalizePayload(undefined), 500);
      this.mediaRecorder.onstop = () => {
        clearTimeout(stopWatchdog);
        const blob = new Blob(this.chunks, {
          type: this.mediaRecorder?.mimeType || 'audio/webm',
        });
        if (blob.size > 0 && blob.size < 2_500_000) {
          const reader = new FileReader();
          reader.onloadend = () => {
            finalizePayload(
              typeof reader.result === 'string' ? reader.result : undefined,
            );
          };
          reader.onerror = () => finalizePayload(undefined);
          reader.readAsDataURL(blob);
        } else {
          finalizePayload(undefined);
        }
      };
      try {
        this.mediaRecorder.stop();
      } catch {
        clearTimeout(stopWatchdog);
        finalizePayload(undefined);
      }
    } else {
      finalizePayload(undefined);
    }
  }

  private cleanupStreams(): void {
    try {
      this.scriptNode?.disconnect();
    } catch {
      // ignore
    }
    try {
      this.mediaStream?.getTracks().forEach((t) => t.stop());
    } catch {
      // ignore
    }
    try {
      this.audioCtx?.close();
    } catch {
      // ignore
    }
    this.scriptNode = null;
    this.pcmChunks = [];
    this.mediaStream = null;
    this.audioCtx = null;
    this.mediaRecorder = null;
    this.recognition = null;
  }
}
