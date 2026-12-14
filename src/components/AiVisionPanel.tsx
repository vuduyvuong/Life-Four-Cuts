import { Cpu, Layers, Loader2, ScanFace, Sparkles } from 'lucide-react';
import {
  ArStickerMode,
  BackgroundMode,
  Language,
  VisionTelemetry,
} from '../types/booth';
import { COPY } from '../data/i18n';

interface AiVisionPanelProps {
  lang: Language;
  isLive: boolean;
  bgMode: BackgroundMode;
  onChangeBgMode: (mode: BackgroundMode) => void;
  arSticker: ArStickerMode;
  onChangeArSticker: (sticker: ArStickerMode) => void;
  telemetry: VisionTelemetry;
}

const BG_OPTIONS: Array<{
  id: BackgroundMode;
  labelVi: string;
  labelEn: string;
  swatch: string;
}> = [
  { id: 'none', labelVi: 'Gốc', labelEn: 'Original', swatch: 'linear-gradient(135deg, #f8fafc, #cbd5e1)' },
  { id: 'blur', labelVi: 'Xóa phông', labelEn: 'DSLR Blur', swatch: 'radial-gradient(circle, #94a3b8, #e2e8f0)' },
  { id: 'sky-studio', labelVi: 'Phông Xanh', labelEn: 'Sky Studio', swatch: 'linear-gradient(135deg, #bae6fd, #38bdf8)' },
  { id: 'sakura-studio', labelVi: 'Phông Hồng', labelEn: 'Sakura', swatch: 'linear-gradient(135deg, #ffd6e7, #f472b6)' },
  { id: 'cream-studio', labelVi: 'Phông Kem', labelEn: 'Seoul Cream', swatch: 'linear-gradient(135deg, #fdfbf7, #e7d8c3)' },
  { id: 'cyber-studio', labelVi: 'Cyber Neon', labelEn: 'Cyber Neon', swatch: 'linear-gradient(135deg, #0f172a, #0284c7)' },
];

const AR_OPTIONS: Array<{
  id: ArStickerMode;
  labelVi: string;
  labelEn: string;
  icon: string;
}> = [
  { id: 'none', labelVi: 'Tắt', labelEn: 'None', icon: '✕' },
  { id: 'cat-ears', labelVi: 'Tai mèo', labelEn: 'Cat Ears', icon: '🐱' },
  { id: 'y2k-shades', labelVi: 'Kính Y2K', labelEn: 'Y2K Shades', icon: '🕶️' },
  { id: 'heart-blush', labelVi: 'Má hồng', labelEn: 'Heart Blush', icon: '💕' },
  { id: 'crown', labelVi: 'Vương miện', labelEn: 'Crown', icon: '👑' },
  { id: 'angel-halo', labelVi: 'Thiên thần', labelEn: 'Angel Halo', icon: '😇' },
];

export function AiVisionPanel({
  lang,
  isLive,
  bgMode,
  onChangeBgMode,
  arSticker,
  onChangeArSticker,
  telemetry,
}: AiVisionPanelProps) {
  const t = COPY[lang];

  return (
    <section className="card ai-panel">
      <div className="section-head">
        <h2>
          <Cpu size={16} />
          {t.aiStudioTitle}
        </h2>
        <div className="ai-badges">
          {(telemetry.segmentationLoading || telemetry.faceMeshLoading) && (
            <span className="ai-chip loading">
              <Loader2 size={12} className="spin" />
              {t.aiLoading}
            </span>
          )}
          {isLive && telemetry.facesDetected > 0 && (
            <span className="ai-chip active">
              <ScanFace size={12} />
              {t.facesBadge(telemetry.facesDetected)}
            </span>
          )}
        </div>
      </div>

      <div className="ai-grid">
        {/* Background Segmentation */}
        <div className="ai-group">
          <div className="ai-group-label">
            <Layers size={13} />
            <span>{t.bgSectionTitle}</span>
          </div>
          <div className="ai-pill-row">
            {BG_OPTIONS.map((opt) => {
              const active = bgMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`ai-option-pill ${active ? 'is-active' : ''}`}
                  onClick={() => onChangeBgMode(opt.id)}
                >
                  <span className="filter-swatch small" style={{ background: opt.swatch }} />
                  <span>{lang === 'vi' ? opt.labelVi : opt.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Face Mesh AR Stickers */}
        <div className="ai-group">
          <div className="ai-group-label">
            <Sparkles size={13} />
            <span>{t.arSectionTitle}</span>
          </div>
          <div className="ai-pill-row">
            {AR_OPTIONS.map((opt) => {
              const active = arSticker === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`ai-option-pill ${active ? 'is-active' : ''}`}
                  onClick={() => onChangeArSticker(opt.id)}
                >
                  <span className="ar-emoji" aria-hidden="true">
                    {opt.icon}
                  </span>
                  <span>{lang === 'vi' ? opt.labelVi : opt.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
