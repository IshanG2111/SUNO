import { CrosshairIcon, MapPinIcon } from '@phosphor-icons/react';
import type { CivicReport, GeoLocation } from '../types/suno';
import { NeighbourhoodMap } from './NeighbourhoodMap';

const QUICK_LANDMARKS = [
  { label: 'Shivalik Road', lat: 28.5346, lng: 77.2089 },
  { label: 'Metro Gate 2', lat: 28.5299, lng: 77.2063 },
  { label: 'Gol Chakkar', lat: 28.5372, lng: 77.2121 },
  { label: 'Mandir Marg', lat: 28.5364, lng: 77.2054 },
];

interface LocationPickerProps {
  location: GeoLocation;
  landmarkInput: string;
  gpsStatus: 'idle' | 'requesting' | 'granted' | 'denied';
  existingReports: CivicReport[];
  highlightedDuplicateId?: string | null;
  darkMode: boolean;
  onRequestGps: () => void;
  onPinMove: (lat: number, lng: number) => void;
  onLandmarkChange: (val: string) => void;
}

export function LocationPicker({
  location,
  landmarkInput,
  gpsStatus,
  existingReports,
  highlightedDuplicateId,
  darkMode,
  onRequestGps,
  onPinMove,
  onLandmarkChange,
}: LocationPickerProps) {
  return (
    <div className="space-y-2.5 rounded-[16px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--suno-ink)]">
          <MapPinIcon size={16} weight="fill" className="text-[#DF5F16]" />
          <span>Tap map to adjust location</span>
        </div>
        <button
          type="button"
          onClick={onRequestGps}
          disabled={gpsStatus === 'requesting'}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs font-medium text-[var(--suno-accent-text)]"
        >
          <CrosshairIcon size={14} weight="bold" />
          <span>
            {gpsStatus === 'requesting' ? 'Locating...' : 'Use GPS'}
          </span>
        </button>
      </div>

      {gpsStatus === 'denied' && (
        <p className="text-xs font-medium text-[#B84722] dark:text-[#F59272]">
          GPS permission unavailable - drag the orange pin or pick a nearby landmark.
        </p>
      )}

      <NeighbourhoodMap
        mode="picker"
        centerLat={location.lat}
        centerLng={location.lng}
        reports={existingReports}
        highlightedReportId={highlightedDuplicateId}
        pickerLat={location.lat}
        pickerLng={location.lng}
        onPickerChange={onPinMove}
        darkMode={darkMode}
        heightClass="h-[200px]"
      />

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {QUICK_LANDMARKS.map((lm) => (
          <button
            key={lm.label}
            type="button"
            onClick={() => onPinMove(lm.lat, lm.lng)}
            className="min-h-[36px] shrink-0 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs font-medium text-[var(--suno-ink)] transition hover:border-[#DF5F16]"
          >
            {lm.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={landmarkInput}
        onChange={(e) => onLandmarkChange(e.target.value)}
        placeholder="Landmark clue (e.g. Metro Gate 2 ke bahar)"
        aria-label="Landmark clue"
        className="min-h-[44px] w-full rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs text-[var(--suno-ink)]"
      />
    </div>
  );
}
