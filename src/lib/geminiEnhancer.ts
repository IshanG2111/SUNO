import { analyzeIssueViaBackend } from './apiClient';
import {
  mapIntelligenceUrgencyToUi,
  mapIssueTypeToUiCategory,
  normalizeIntelligenceRecord,
  SUNO_INTELLIGENCE_SYSTEM_PROMPT,
} from './civicTaxonomy';
import { analyzeVoiceTranscript } from './nlpEngine';
import type {
  CivicIssueIntelligenceRecord,
  SpeechMode,
  VoiceAnalysis,
} from '../types/suno';

const GEMINI_KEY_STORAGE = 'suno_optional_gemini_key_v1';

export function loadOptionalGeminiKey(): string {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function saveOptionalGeminiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (!trimmed) {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    } else {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    }
  } catch {
    // ignore
  }
}

function decodeInlineImage(dataUrl: string): {
  mimeType: string;
  data: string;
} | null {
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s);
  if (!m) return null;
  return { mimeType: m[1], data: m[2].trim() };
}

function mergeIntelligenceIntoAnalysis(
  localResult: VoiceAnalysis,
  incoming: CivicIssueIntelligenceRecord,
): VoiceAnalysis {
  const mergedIntelligence: CivicIssueIntelligenceRecord = {
    ...incoming,
    clarification_choices:
      incoming.clarification_choices ??
      localResult.intelligence?.clarification_choices,
    location_clues:
      incoming.location_clues.length > 0
        ? incoming.location_clues
        : localResult.locationClues,
  };

  const mappedCategory = mapIssueTypeToUiCategory(
    mergedIntelligence.issue_type,
    mergedIntelligence.primary_category,
  );
  const mappedUrgency = mapIntelligenceUrgencyToUi(
    mergedIntelligence.urgency,
    mergedIntelligence.severity,
  );

  const recurringHint =
    mergedIntelligence.recurrence === 'recurring' || localResult.recurringHint;

  return {
    ...localResult,
    category: mappedCategory,
    categoryConfidence: mergedIntelligence.confidence || localResult.categoryConfidence,
    confidence: mergedIntelligence.confidence || localResult.confidence,
    urgency: mappedUrgency,
    locationClues:
      mergedIntelligence.location_clues.length > 0
        ? mergedIntelligence.location_clues
        : localResult.locationClues,
    recurringHint,
    aiNeedsConfirmation:
      mappedCategory === 'other' ||
      mergedIntelligence.confidence < 0.72 ||
      mergedIntelligence.needs_clarification,
    followUpQuestion:
      mergedIntelligence.needs_clarification &&
      mergedIntelligence.clarification_question
        ? mergedIntelligence.clarification_question
        : localResult.followUpQuestion,
    intelligence: mergedIntelligence,
  };
}

/**
 * Runs SUNO's structured Civic Issue Intelligence Engine across:
 * 1. Backend `/api/analyze` (supports multimodal transcript + photo + location and server Gemini key)
 * 2. Optional direct browser Gemini Flash call if backend isn't running
 * 3. Instant local deterministic multilingual NLP fallback (offline-first).
 */
export async function analyzeWithOptionalAI(
  transcript: string,
  options?: {
    asrConfidence?: number;
    noisyAudioFlag?: boolean;
    speechMode?: SpeechMode;
    autoRedactPii?: boolean;
    images?: string[];
    locationLabel?: string;
  },
): Promise<{ analysis: VoiceAnalysis; usedCloudAi: boolean }> {
  const images = options?.images?.filter(Boolean).slice(0, 3) ?? [];
  const localResult = analyzeVoiceTranscript(transcript, {
    asrConfidence: options?.asrConfidence,
    noisyAudioFlag: options?.noisyAudioFlag,
    speechMode: options?.speechMode,
    autoRedactPii: options?.autoRedactPii,
    imageCount: images.length,
    locationLabel: options?.locationLabel,
  });

  const apiKey = loadOptionalGeminiKey();
  if (!transcript.trim() && images.length === 0) {
    return { analysis: localResult, usedCloudAi: false };
  }

  // Prefer backend Civic Intelligence API when online (Docker / FastAPI)
  const backendRes = await analyzeIssueViaBackend({
    transcript: localResult.sanitizedTranscript,
    images,
    locationLabel: options?.locationLabel,
    geminiApiKey: apiKey || undefined,
  });
  if (backendRes) {
    return {
      analysis: mergeIntelligenceIntoAnalysis(localResult, backendRes.intelligence),
      usedCloudAi: backendRes.usedCloudAi,
    };
  }

  // Fallback: direct Gemini Flash if user supplied a key in standalone SPA mode
  if (!apiKey) {
    return { analysis: localResult, usedCloudAi: false };
  }

  try {
    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [
      {
        text: [
          SUNO_INTELLIGENCE_SYSTEM_PROMPT,
          '',
          `Transcript/Text: ${JSON.stringify(localResult.sanitizedTranscript)}`,
          `Location context: ${JSON.stringify(options?.locationLabel || 'Not specified')}`,
          `Attached photos count: ${images.length}`,
        ].join('\n'),
      },
    ];

    for (const img of images) {
      const inline = decodeInlineImage(img);
      if (inline) parts.push({ inlineData: inline });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      },
    );

    if (!res.ok) {
      return { analysis: localResult, usedCloudAi: false };
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return { analysis: localResult, usedCloudAi: false };
    }

    const parsed = JSON.parse(rawText);
    const normalized = normalizeIntelligenceRecord(parsed, localResult.intelligence);
    if (!normalized) {
      return { analysis: localResult, usedCloudAi: false };
    }

    return {
      analysis: mergeIntelligenceIntoAnalysis(localResult, normalized),
      usedCloudAi: true,
    };
  } catch {
    return { analysis: localResult, usedCloudAi: false };
  }
}
