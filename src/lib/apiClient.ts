import { normalizeIntelligenceRecord } from './civicTaxonomy';
import { getOrCreateDeviceToken } from './privacy';
import type {
  CivicIssueIntelligenceRecord,
  CivicReport,
  CorroborationSignal,
} from '../types/suno';

const API_BASE = '/api';

export async function analyzeIssueViaBackend(payload: {
  transcript: string;
  images?: string[];
  locationLabel?: string;
  geminiApiKey?: string;
}): Promise<{
  intelligence: CivicIssueIntelligenceRecord;
  usedCloudAi: boolean;
} | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (payload.geminiApiKey?.trim()) {
      headers['X-Gemini-Api-Key'] = payload.geminiApiKey.trim();
    }
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        transcript: payload.transcript,
        images: payload.images ?? [],
        locationLabel: payload.locationLabel,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      intelligence?: unknown;
      usedCloudAi?: boolean;
    };
    const normalized = normalizeIntelligenceRecord(data.intelligence);
    if (!normalized) return null;
    return {
      intelligence: normalized,
      usedCloudAi: Boolean(data.usedCloudAi),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPublicIssues(): Promise<CivicReport[] | null> {
  try {
    const res = await fetch(`${API_BASE}/issues`, {
      headers: { 'X-Suno-Device-Token': getOrCreateDeviceToken() },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { issues?: CivicReport[] };
    return Array.isArray(data.issues) ? data.issues : null;
  } catch {
    return null;
  }
}

export async function publishReportToBackend(
  report: CivicReport,
): Promise<{
  ok: boolean;
  confirmedReport?: CivicReport;
  networkError?: boolean;
}> {
  try {
    const res = await fetch(`${API_BASE}/issues`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Suno-Device-Token': getOrCreateDeviceToken(),
      },
      body: JSON.stringify(report),
    });
    if (!res.ok) {
      return { ok: false, networkError: false };
    }
    const data = (await res.json()) as { issue?: CivicReport };
    return { ok: true, confirmedReport: data.issue ?? report };
  } catch {
    return { ok: false, networkError: true };
  }
}

export async function sendContributionToBackend(
  reportId: string,
  payload: {
    signal: CorroborationSignal;
    note?: string;
    photoUrl?: string;
    caption?: string;
  },
): Promise<{ ok: boolean; updatedReport?: CivicReport }> {
  try {
    const res = await fetch(`${API_BASE}/issues/${encodeURIComponent(reportId)}/contributions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Suno-Device-Token': getOrCreateDeviceToken(),
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { issue?: CivicReport };
    return { ok: true, updatedReport: data.issue };
  } catch {
    return { ok: false };
  }
}

export async function requestReportRemovalFromBackend(
  reportId: string,
): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/issues/${encodeURIComponent(reportId)}`, {
      method: 'DELETE',
      headers: {
        'X-Suno-Device-Token': getOrCreateDeviceToken(),
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}
