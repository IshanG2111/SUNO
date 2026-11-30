import type { CivicCategory, CivicReport, NearbyDuplicateMatch } from '../types/suno';

export const DEFAULT_NEIGHBOURHOOD_CENTER = {
  lat: 28.5355,
  lng: 77.2100,
  areaName: 'Malviya Nagar, New Delhi',
};

interface LandmarkPoint {
  name: string;
  lat: number;
  lng: number;
}

export const KNOWN_LANDMARKS: LandmarkPoint[] = [
  { name: 'Malviya Nagar Metro Gate 2', lat: 28.5299, lng: 77.2063 },
  { name: 'Shivalik Main Market Road', lat: 28.5346, lng: 77.2089 },
  { name: 'Gol Chakkar Park, Block C', lat: 28.5372, lng: 77.2121 },
  { name: 'Begumpur Mandir Marg', lat: 28.5364, lng: 77.2054 },
  { name: 'Panchsheel Enclave Crossing', lat: 28.5408, lng: 77.2178 },
  { name: 'Geetanjali Enclave Lane 4', lat: 28.5315, lng: 77.2134 },
  { name: 'Khirki Extension Main Nala Road', lat: 28.5328, lng: 77.2171 },
  { name: 'Saket District Park Gate', lat: 28.5284, lng: 77.2137 },
];

export function getDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function resolveAreaName(lat: number, lng: number, clue?: string): string {
  let nearest: LandmarkPoint | null = null;
  let minDist = Infinity;

  for (const lm of KNOWN_LANDMARKS) {
    const d = getDistanceMeters(lat, lng, lm.lat, lm.lng);
    if (d < minDist) {
      minDist = d;
      nearest = lm;
    }
  }

  if (nearest && minDist <= 450) {
    return clue ? `${clue} (near ${nearest.name})` : `Near ${nearest.name}`;
  }
  if (nearest && minDist <= 2200) {
    return clue
      ? `${clue}, Malviya Nagar area`
      : 'Malviya Nagar / Saket Neighbourhood';
  }
  return clue
    ? `${clue} (${lat.toFixed(4)}, ${lng.toFixed(4)})`
    : `Pinned Spot (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
}

function tokenJaccardSimilarity(a: string, b: string): number {
  const tokenize = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3),
    );
  const setA = tokenize(a);
  const setB = tokenize(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Multimodal duplicate detection combining spatial proximity, category match,
 * text similarity, and temporal recency.
 */
export function findNearbyDuplicates(
  reports: CivicReport[],
  lat: number,
  lng: number,
  category: CivicCategory,
  radiusMeters = 180,
  candidateSummary = '',
): NearbyDuplicateMatch[] {
  const matches: NearbyDuplicateMatch[] = [];
  const nowMs = Date.now();

  for (const report of reports) {
    if (
      report.resolutionState === 'community_verified' ||
      report.resolutionState === 'resolution_evidence_confirmed'
    ) {
      continue;
    }

    const distanceMeters = getDistanceMeters(
      lat,
      lng,
      report.location.lat,
      report.location.lng,
    );
    if (distanceMeters > radiusMeters) continue;

    const sameCategory = report.category === category;
    const relatedCluster =
      (category === 'pothole' &&
        (report.category === 'footpath' || report.category === 'blocked_drain')) ||
      ((category === 'water_leak' || category === 'blocked_drain') &&
        (report.category === 'water_leak' || report.category === 'blocked_drain'));

    if (!sameCategory && !(relatedCluster && distanceMeters <= 90)) continue;

    const spatialScore = Math.max(0, 1 - distanceMeters / radiusMeters);
    const categoryScore = sameCategory ? 1 : 0.65;
    const textSim = candidateSummary
      ? tokenJaccardSimilarity(
          candidateSummary,
          `${report.title} ${report.summary}`,
        )
      : 0.4;
    const ageDays = Math.max(
      0,
      (nowMs - new Date(report.updatedAt).getTime()) / (24 * 3600 * 1000),
    );
    const temporalScore = ageDays <= 14 ? 1 : ageDays <= 45 ? 0.65 : 0.35;

    const similarityScore = Number(
      (
        spatialScore * 0.45 +
        categoryScore * 0.3 +
        textSim * 0.15 +
        temporalScore * 0.1
      ).toFixed(2),
    );

    matches.push({
      report,
      distanceMeters,
      similarityScore,
      matchReason: sameCategory
        ? `Same category ${distanceMeters}m away`
        : `Related issue ${distanceMeters}m away`,
    });
  }

  return matches.sort(
    (a, b) =>
      b.similarityScore - a.similarityScore ||
      a.distanceMeters - b.distanceMeters,
  );
}

export function formatDistanceLabel(meters: number): string {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}
