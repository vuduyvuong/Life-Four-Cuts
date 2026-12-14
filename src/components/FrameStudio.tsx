import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Frame,
  ImagePlus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { CapturedPhoto, CaptureCount, FrameTemplate, Language } from '../types/booth';
import { COPY } from '../data/i18n';
import { composeStripToCanvas } from '../utils/compositor';

interface FrameStudioProps {
  lang: Language;
  frames: FrameTemplate[];
  selectedFrame: FrameTemplate;
  onSelectFrame: (frame: FrameTemplate) => void;
  photos: CapturedPhoto[];
  captureCount: CaptureCount;
  activeFilterId: string;
  caption: string;
  onChangeCaption: (val: string) => void;
  showDate: boolean;
  onToggleDate: () => void;
  onImportFrameFile: (file: File) => void;
  onDownload: () => Promise<void>;
  onCopyImage: () => Promise<boolean>;
  onReset: () => void;
  isBusy: boolean;
}

export function FrameStudio({
  lang,
  frames,
  selectedFrame,
  onSelectFrame,
  photos,
  captureCount,
  activeFilterId,
  caption,
  onChangeCaption,
  showDate,
  onToggleDate,
  onImportFrameFile,
  onDownload,
  onCopyImage,
  onReset,
  isBusy,
}: FrameStudioProps) {
  const t = COPY[lang];
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameInputRef = useRef<HTMLInputElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [frameTab, setFrameTab] = useState<'artwork' | 'studio'>('artwork');

  // Re-render live HD preview canvas whenever frame, photos, filter, or caption changes
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    let active = true;

    composeStripToCanvas(canvas, {
      frame: selectedFrame,
      photos,
      captureCount,
      globalFilterId: activeFilterId,
      caption,
      showDate,
    }).catch((err) => {
      if (active) console.error('Preview compose error:', err);
    });

    return () => {
      active = false;
    };
  }, [selectedFrame, photos, captureCount, activeFilterId, caption, showDate]);

  const artworkFrames = frames.filter((f) => f.category === 'artwork' || f.category === 'custom');
  const studioFrames = frames.filter((f) => f.category === 'studio');

  const handleCopy = async () => {
    const ok = await onCopyImage();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <aside className="card frame-studio">
      <div className="section-head">
        <h2>
          <Frame size={16} />
          {t.frameStudio}
        </h2>
        <span className="res-badge">
          {selectedFrame.width}×{selectedFrame.height}
        </span>
      </div>

      {/* Live Canvas Strip Preview */}
      <div className="strip-stage">
        <canvas
          ref={previewCanvasRef}
          className="strip-preview-canvas"
          aria-label="Live photo strip preview"
        />
      </div>

      {/* Frame Category Tabs + Clean Grid */}
      <div className="frame-picker">
        <div className="frame-tabs-row">
          <div className="segmented frame-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={frameTab === 'artwork'}
              className={frameTab === 'artwork' ? 'is-active' : ''}
              onClick={() => setFrameTab('artwork')}
            >
              {t.artworkFrames}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={frameTab === 'studio'}
              className={frameTab === 'studio' ? 'is-active' : ''}
              onClick={() => setFrameTab('studio')}
            >
              <Sparkles size={12} />
              {t.designerFrames}
            </button>
          </div>

          <button
            type="button"
            className="btn-link"
            onClick={() => frameInputRef.current?.click()}
          >
            <ImagePlus size={14} />
            {t.importPng}
          </button>
          <input
            ref={frameInputRef}
            type="file"
            accept="image/png"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportFrameFile(file);
                setFrameTab('artwork');
              }
              e.target.value = '';
            }}
          />
        </div>

        <div className="frame-grid">
          {(frameTab === 'artwork' ? artworkFrames : studioFrames).map((f) => {
            const active = f.id === selectedFrame.id;
            return (
              <button
                key={f.id}
                type="button"
                className={`frame-thumb ${active ? 'is-active' : ''}`}
                onClick={() => onSelectFrame(f)}
              >
                {f.kind === 'image' ? (
                  <div className="frame-thumb-visual">
                    {f.imageSrc && <img src={f.imageSrc} alt={f.name} />}
                    {f.badge && <span className="frame-badge">{f.badge}</span>}
                  </div>
                ) : (
                  <div
                    className="frame-thumb-visual designer-swatch"
                    style={{ background: f.swatch }}
                  >
                    <div className="mini-grid" data-cols={f.slotCount === 4 ? '1' : '2'}>
                      {Array.from({ length: f.slotCount }).map((_, i) => (
                        <i key={i} />
                      ))}
                    </div>
                    {f.badge && <span className="frame-badge">{f.badge}</span>}
                  </div>
                )}
                <span className="frame-name">{lang === 'vi' ? f.nameVi : f.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Caption & Date Stamp customization (for Studio Designer frames) */}
      {selectedFrame.kind === 'designer' && (
        <div className="caption-controls">
          <label className="caption-field">
            <span>{t.captionLabel}</span>
            <input
              type="text"
              maxLength={32}
              value={caption}
              placeholder={selectedFrame.style?.defaultCaption || t.captionPlaceholder}
              onChange={(e) => onChangeCaption(e.target.value)}
            />
          </label>
          <label className="toggle-check">
            <input type="checkbox" checked={showDate} onChange={onToggleDate} />
            <span>{t.showDate}</span>
          </label>
        </div>
      )}

      {/* Export & Reset Actions */}
      <div className="export-actions">
        <button
          type="button"
          className="btn btn-primary full-width"
          onClick={onDownload}
          disabled={photos.length === 0 || isBusy}
        >
          <Download size={17} />
          {t.downloadHd}
        </button>

        <div className="export-secondary-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCopy}
            disabled={photos.length === 0 || isBusy}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? t.copied : t.copyImage}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReset}
            disabled={isBusy}
          >
            <RotateCcw size={15} />
            {t.resetAll}
          </button>
        </div>
      </div>
    </aside>
  );
}
