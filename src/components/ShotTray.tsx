import { ArrowLeft, ArrowRight, Images, Plus, RotateCcw, Trash2, Upload, Wand2 } from 'lucide-react';
import { CapturedPhoto, CaptureCount, Language } from '../types/booth';
import { COPY } from '../data/i18n';

interface ShotTrayProps {
  lang: Language;
  photos: CapturedPhoto[];
  captureCount: CaptureCount;
  activeFilterCss: string;
  isLive: boolean;
  isBusy: boolean;
  onRetake: (index: number) => void;
  onDelete: (index: number) => void;
  onSwap: (fromIndex: number, toIndex: number) => void;
  onTriggerUpload: () => void;
  onLoadDemo: () => void;
}

export function ShotTray({
  lang,
  photos,
  captureCount,
  activeFilterCss,
  isLive,
  isBusy,
  onRetake,
  onDelete,
  onSwap,
  onTriggerUpload,
  onLoadDemo,
}: ShotTrayProps) {
  const t = COPY[lang];
  const slotTotal = Math.max(captureCount, photos.length);

  return (
    <section className="card tray-card">
      <div className="section-head">
        <h2>
          <Images size={16} />
          {t.yourShots}
          <span className="count-badge">
            {photos.length}/{captureCount}
          </span>
        </h2>

        <div className="tray-actions">
          <button
            type="button"
            className="btn-mini"
            onClick={onLoadDemo}
            disabled={isBusy}
          >
            <Wand2 size={14} />
            {t.tryDemo}
          </button>
          <button
            type="button"
            className="btn-mini"
            onClick={onTriggerUpload}
            disabled={isBusy}
          >
            <Upload size={14} />
            {t.uploadPhotos}
          </button>
        </div>
      </div>

      <div className="shot-grid">
        {Array.from({ length: slotTotal }).map((_, idx) => {
          const photo = photos[idx];
          return (
            <div key={photo ? photo.id : `empty-${idx}`} className={`shot-tile ${photo ? 'has-photo' : ''}`}>
              <span className="shot-index">0{idx + 1}</span>
              {photo ? (
                <>
                  <img
                    src={photo.dataUrl}
                    alt={`Shot ${idx + 1}`}
                    style={{ filter: activeFilterCss }}
                  />
                  <div className="shot-overlay">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => onSwap(idx, idx - 1)}
                        title={t.moveLeft}
                        disabled={isBusy}
                      >
                        <ArrowLeft size={13} />
                      </button>
                    )}
                    {idx < photos.length - 1 && (
                      <button
                        type="button"
                        onClick={() => onSwap(idx, idx + 1)}
                        title={t.moveRight}
                        disabled={isBusy}
                      >
                        <ArrowRight size={13} />
                      </button>
                    )}
                    {isLive && (
                      <button
                        type="button"
                        onClick={() => onRetake(idx)}
                        title={t.retake}
                        disabled={isBusy}
                      >
                        <RotateCcw size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="danger"
                      onClick={() => onDelete(idx)}
                      title={t.delete}
                      disabled={isBusy}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  className="shot-placeholder-btn"
                  onClick={onTriggerUpload}
                  disabled={isBusy}
                  title={t.uploadPhotos}
                >
                  <Plus size={18} />
                  <span>{t.shotEmpty}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
