import { describe, expect, it } from 'vitest';
import { DEMO_NEIGHBOURHOOD_REPORTS } from '../data/demoReports';
import { getAuthorityRoutingSuggestion } from '../lib/authorityRouting';
import {
  buildCollectiveBriefMarkdown,
  computeNeighbourhoodPulse,
  detectRecurringHotspots,
} from '../lib/civicMemory';
import { findNearbyDuplicates, getDistanceMeters } from '../lib/geo';
import { buildConversationalConfirmation } from '../lib/i18n';
import {
  analyzeVoiceTranscript,
  detectLanguage,
  mergePartialRepeat,
} from '../lib/nlpEngine';
import { applyLocationPrecision, redactPii } from '../lib/privacy';

describe('SUNO multilingual NLP, safety & privacy redaction', () => {
  it('analyzes Hinglish pothole speech with rain & night hazards accurately', () => {
    const result = analyzeVoiceTranscript(
      'Yahan road pe bahut bada pothole hai. Baarish mein paani bhar jaata hai aur raat ko dikhai nahi deta.',
    );

    expect(result.detectedLanguage).toBe('hinglish');
    expect(result.category).toBe('pothole');
    expect(result.urgency).toBe('urgent');
    expect(result.environmentalContext).toContain(
      'Monsoon / rain water accumulation',
    );
    expect(result.environmentalContext).toContain('Low visibility at night');
    expect(result.isNoisyOrUnclear).toBe(false);
  });

  it('redacts phone numbers, emails, and private house numbers from public transcripts', () => {
    const { sanitized, redactedItems } = redactPii(
      'Outside flat 402 there is a water leak, call me at 9876543210 or test@example.com',
    );
    expect(sanitized).not.toContain('9876543210');
    expect(sanitized).not.toContain('test@example.com');
    expect(sanitized).not.toContain('flat 402');
    expect(redactedItems).toContain('Phone number');
    expect(redactedItems).toContain('Email');
    expect(redactedItems).toContain('Residence number');
  });

  it('detects electrical/open manhole hazards and emits conservative safety notice', () => {
    const result = analyzeVoiceTranscript(
      'Outside Gol Chakkar gate there is an open manhole and exposed wire sparking.',
    );
    expect(result.category).toBe('public_hazard');
    expect(result.safetyNotice).toMatch(/does not dispatch emergency services/i);
  });

  it('detects Devanagari, Bengali, Marathi, Tamil, Gujarati, Malayalam scripts', () => {
    expect(detectLanguage('स्कूल के बाहर वाली स्ट्रीट लाइट बंद है')).toBe('hindi');
    expect(detectLanguage('রাস্তায় বড় গর্ত আর জল জমেছে')).toBe('bengali');
    expect(detectLanguage('येथे रस्ता खराब आहे, मोठा खड्डा आहे')).toBe('marathi');
    expect(detectLanguage('இங்கே தெருவிளக்கு எரியவில்லை')).toBe('tamil');
    expect(detectLanguage('અહીં રસ્તા પર ખાડો છે')).toBe('gujarati');
    expect(detectLanguage('ഇവിടെ റോഡിൽ കുഴിയുണ്ട്')).toBe('malayalam');
  });

  it('produces structured intelligence record, distinguishes standing-water symptom from cause, and avoids false immediate urgency', () => {
    const water = analyzeVoiceTranscript('Main road pe paani bhar gaya hai', {
      imageCount: 1,
    });
    expect(water.intelligence?.primary_category).toBe('Water and Drainage');
    expect(water.intelligence?.issue_type).toBe('waterlogging');
    expect(water.intelligence?.associated_conditions).toContain('waterlogging');
    expect(water.intelligence?.needs_clarification).toBe(true);
    expect(water.intelligence?.clarification_question).toMatch(/drain|pipe|rain/i);
    expect(water.intelligence?.evidence.some((e) => e.source === 'transcript')).toBe(
      true,
    );
    expect(water.intelligence?.evidence.some((e) => e.source === 'image')).toBe(
      true,
    );

    const exaggeratedGarbage = analyzeVoiceTranscript(
      'Sector 3 market ke paas bahut bada kachra pile hai, huge waste.',
    );
    expect(exaggeratedGarbage.intelligence?.issue_type).toBe('illegal_dumping');
    expect(exaggeratedGarbage.intelligence?.urgency).not.toBe(
      'immediate_safety_concern',
    );
  });

  it('highlights uncertain words on noisy fragments and merges partial repeat', () => {
    const noisy = analyzeVoiceTranscript(
      'Yahan [inaudible] ... road pe kuch toot gaya hai ... [noise]',
      { asrConfidence: 0.41, noisyAudioFlag: true },
    );
    expect(noisy.isNoisyOrUnclear).toBe(true);
    expect(noisy.uncertainSpans.some((s) => s.uncertain)).toBe(true);

    const recovered = mergePartialRepeat(
      noisy.rawTranscript,
      'Gol Chakkar ke paas bahut bada pothole hai',
    );
    expect(recovered.isNoisyOrUnclear).toBe(false);
    expect(recovered.category).toBe('pothole');
  });

  it('produces conversational confirmation without inventing unseen facts', () => {
    const msg = buildConversationalConfirmation('pothole', true, true, 'en');
    expect(msg).toMatch(/pothole/i);
    expect(msg).toMatch(/dangerous/i);
  });
});

describe('Civic memory, duplicate detection, privacy precision, and authority routing', () => {
  it('detects recurring drainage hotspots and computes Neighbourhood Pulse from real data', () => {
    const hotspots = detectRecurringHotspots(DEMO_NEIGHBOURHOOD_REPORTS);
    expect(hotspots.some((h) => h.category === 'blocked_drain')).toBe(true);

    const pulse = computeNeighbourhoodPulse(DEMO_NEIGHBOURHOOD_REPORTS);
    expect(pulse.activeIssues.length).toBeGreaterThan(0);
    expect(pulse.verifiedResolutions.length).toBeGreaterThanOrEqual(1);

    const brief = buildCollectiveBriefMarkdown(
      DEMO_NEIGHBOURHOOD_REPORTS,
      hotspots[0],
    );
    expect(brief).toMatch(/Integrity Notice/);
  });

  it('computes multimodal duplicate matches and skips verified-resolved issues', () => {
    const dist = getDistanceMeters(28.5346, 77.2089, 28.5349, 77.2091);
    expect(dist).toBeGreaterThan(20);
    expect(dist).toBeLessThan(80);

    const matches = findNearbyDuplicates(
      DEMO_NEIGHBOURHOOD_REPORTS,
      28.5349,
      77.2091,
      'pothole',
      180,
      'Pothole near Shivalik market',
    );
    expect(matches[0].report.id).toBe('SUNO-4108');

    const resolvedMatches = findNearbyDuplicates(
      DEMO_NEIGHBOURHOOD_REPORTS,
      28.5315,
      77.2134,
      'pothole',
      180,
    );
    expect(resolvedMatches.some((m) => m.report.id === 'SUNO-4064')).toBe(false);
  });

  it('applies approximate 80m privacy snapping and honest non-simulated authority routing', () => {
    const exact = applyLocationPrecision(28.53461, 77.20892, 'exact_spot');
    expect(exact.lat).toBe(28.53461);

    const fuzzed = applyLocationPrecision(28.53461, 77.20892, 'approximate_80m');
    expect(fuzzed.lat).not.toBe(28.53461);

    const routing = getAuthorityRoutingSuggestion('pothole', 'Malviya Nagar');
    expect(routing.directIntegrationAvailable).toBe(false);
    expect(routing.honestStateNote).toMatch(/No live municipal API/i);
  });
});
