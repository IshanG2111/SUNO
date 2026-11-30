import { getDistanceMeters } from './geo';
import { CATEGORY_META } from './i18n';
import type {
  CivicReport,
  NeighbourhoodPulseStats,
  RecurringHotspot,
} from '../types/suno';

/**
 * Identifies recurring civic memory hotspots by grouping spatially close reports
 * (within 220m) that share the same or related category, or have recurrence flags.
 */
export function detectRecurringHotspots(
  reports: CivicReport[],
): RecurringHotspot[] {
  const clusters: CivicReport[][] = [];
  const visited = new Set<string>();

  for (const r of reports) {
    if (visited.has(r.id)) continue;
    const group: CivicReport[] = [r];
    visited.add(r.id);

    for (const other of reports) {
      if (visited.has(other.id)) continue;
      const dist = getDistanceMeters(
        r.location.lat,
        r.location.lng,
        other.location.lat,
        other.location.lng,
      );
      const sameOrWaterCluster =
        r.category === other.category ||
        ((r.category === 'blocked_drain' || r.category === 'water_leak' || r.category === 'pothole') &&
          (other.category === 'blocked_drain' || other.category === 'water_leak'));

      if (dist <= 220 && sameOrWaterCluster) {
        group.push(other);
        visited.add(other.id);
      }
    }

    if (group.length >= 2 || r.isRecurring) {
      clusters.push(group);
    }
  }

  return clusters.map((group, idx) => {
    const primary = group[0];
    const totalLinked = Math.max(
      group.length,
      primary.isRecurring ? primary.corroborationCount : group.length,
    );
    const avgLat =
      group.reduce((acc, item) => acc + item.location.lat, 0) / group.length;
    const avgLng =
      group.reduce((acc, item) => acc + item.location.lng, 0) / group.length;
    const catLabel =
      primary.category === 'blocked_drain'
        ? 'waterlogging & drainage'
        : CATEGORY_META[primary.category].shortLabel.en.toLowerCase();

    return {
      id: `hotspot-${idx + 1}-${primary.id}`,
      title: `Recurring ${catLabel} hotspot`,
      category: primary.category,
      areaName: primary.location.areaName,
      lat: avgLat,
      lng: avgLng,
      reportIds: group.map((g) => g.id),
      reportCount: totalLinked,
      windowLabel: group.length >= 2 ? 'Last 90 days' : 'Recurring pattern noted',
      explanation:
        group.length >= 2
          ? `${group.length} linked reports within 220m in ${primary.location.areaName}.`
          : `Marked recurring by local residents (${totalLinked} confirmations at this spot).`,
    };
  });
}

/**
 * Computes Neighbourhood Pulse directly from real application data (never invented stats).
 */
export function computeNeighbourhoodPulse(
  reports: CivicReport[],
): NeighbourhoodPulseStats {
  const nowMs = Date.now();
  const sevenDaysMs = 7 * 24 * 3600 * 1000;
  const twoDaysMs = 48 * 3600 * 1000;

  const activeIssues = reports.filter(
    (r) =>
      r.resolutionState !== 'community_verified' &&
      r.resolutionState !== 'resolution_evidence_confirmed',
  );

  const newlyReportedThisWeek = reports.filter(
    (r) => nowMs - new Date(r.createdAt).getTime() <= sevenDaysMs,
  );

  const recurringHotspots = detectRecurringHotspots(reports);

  const recentlyUpdated = reports.filter(
    (r) => nowMs - new Date(r.updatedAt).getTime() <= twoDaysMs,
  );

  const verifiedResolutions = reports.filter(
    (r) =>
      r.resolutionState === 'community_verified' ||
      r.resolutionState === 'resolution_evidence_confirmed',
  );

  const awaitingVerification = reports.filter(
    (r) =>
      r.resolutionState === 'resolution_suggested' ||
      r.resolutionState === 'verification_pending',
  );

  return {
    activeIssues,
    newlyReportedThisWeek,
    recurringHotspots,
    recentlyUpdated,
    verifiedResolutions,
    awaitingVerification,
  };
}

/**
 * Builds a structured Collective Evidence Brief markdown summary for sharing / PDF print.
 */
export function buildCollectiveBriefMarkdown(
  reports: CivicReport[],
  hotspot?: RecurringHotspot,
): string {
  const targetReports = hotspot
    ? reports.filter((r) => hotspot.reportIds.includes(r.id))
    : reports.filter((r) => r.status !== 'resolution_verified');

  const totalConfirmations = targetReports.reduce(
    (acc, r) => acc + r.corroborationCount,
    0,
  );
  const photoCount = targetReports.reduce(
    (acc, r) => acc + r.evidence.length,
    0,
  );
  const title = hotspot
    ? `${hotspot.title} - ${hotspot.areaName}`
    : 'SUNO Neighbourhood Collective Evidence Brief';

  const lines = [
    `# ${title}`,
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    `Linked reports: ${targetReports.length} | Community confirmations: ${totalConfirmations} | Photographic evidence items: ${photoCount}`,
    '',
    '## Summary of Observed Issues',
    ...targetReports.map(
      (r) =>
        `- [${r.id}] ${r.title} (${r.location.areaName}) - Status: ${r.status} | Resolution: ${r.resolutionState} | Provenance: ${r.provenance}`,
    ),
    '',
    '## Integrity Notice',
    '- Citizen reports and community confirmations are distinguished from verified official resolutions.',
    '- No external government acknowledgment is claimed unless backed by a verified reference.',
  ];

  return lines.join('\n');
}
