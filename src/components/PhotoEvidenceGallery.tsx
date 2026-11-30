import { type ChangeEvent } from 'react';
import { CameraIcon, ImageIcon, XIcon } from '@phosphor-icons/react';

interface PhotoEvidenceGalleryProps {
  photos: string[];
  editable?: boolean;
  busy?: boolean;
  onAddPhotos?: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto?: (index: number) => void;
}

export function PhotoEvidenceGallery({
  photos,
  editable = false,
  busy = false,
  onAddPhotos,
  onRemovePhoto,
}: PhotoEvidenceGalleryProps) {
  return (
    <div className="space-y-2.5">
      {photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {photos.map((src, idx) => (
            <div key={`evidence-${idx}`} className="relative">
              <img
                src={src}
                alt={`Civic evidence photo ${idx + 1}`}
                className="h-28 w-full rounded-[12px] border border-[var(--suno-border)] object-cover"
              />
              {editable && onRemovePhoto && (
                <button
                  type="button"
                  onClick={() => onRemovePhoto(idx)}
                  aria-label={`Remove photo ${idx + 1}`}
                  className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#1F2621]/85 text-white shadow"
                >
                  <XIcon size={15} weight="bold" />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-[12px] border border-dashed border-[var(--suno-border)] p-3 text-xs text-[var(--suno-ink-muted)]">
          {editable
            ? 'No photos added yet. You can snap a photo or continue without one.'
            : 'No photos attached yet. Residents can add photo evidence below.'}
        </p>
      )}

      {editable && onAddPhotos && (
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[12px] border border-[#E06324] bg-[var(--suno-accent-soft)] px-4 text-xs font-semibold text-[var(--suno-accent-text)] transition active:scale-95">
            <CameraIcon size={18} weight="fill" />
            <span>{busy ? 'Processing...' : 'Take Photo'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={onAddPhotos}
            />
          </label>

          <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-4 text-xs font-semibold text-[var(--suno-ink)] transition active:scale-95">
            <ImageIcon size={18} weight="duotone" />
            <span>Upload Photo</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={onAddPhotos}
            />
          </label>
        </div>
      )}
    </div>
  );
}
