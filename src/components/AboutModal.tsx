import { Cpu, Hand, Layers, ScanFace, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Language } from '../types/booth';
import { COPY } from '../data/i18n';

interface AboutModalProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ lang, open, onClose }: AboutModalProps) {
  if (!open) return null;
  const t = COPY[lang];

  const highlights =
    lang === 'vi'
      ? [
          {
            icon: <Hand size={18} />,
            title: 'MediaPipe Hands — Nhận diện cử chỉ (21 khớp)',
            desc: 'Theo dõi 21 khớp tay theo thời gian thực để phân loại cử chỉ bàn tay mở (✋) và chữ V (✌️), lọc nhiễu bằng ngưỡng giữ 950ms + cooldown sau phiên chụp.',
          },
          {
            icon: <Layers size={18} />,
            title: 'Selfie Segmentation — AI tách nền trực tiếp',
            desc: 'Tách mặt nạ người/nền theo từng pixel (alpha feathering + destination-in compositing) để xóa phông DSLR bokeh hoặc ghép phông studio ngay khi chụp.',
          },
          {
            icon: <ScanFace size={18} />,
            title: 'Face Mesh (468 điểm) — AR Sticker đa khuôn mặt',
            desc: 'Ước lượng khoảng cách mắt (scale-invariant) và góc nghiêng đầu (head-roll atan2) trên tối đa 2 khuôn mặt để gắn tai mèo, kính Y2K, vương miện và lưới mặt 468 điểm.',
          },
          {
            icon: <Cpu size={18} />,
            title: 'Pipeline suy luận bất đồng bộ + Canvas HD',
            desc: 'Tải lazy mô hình WASM theo nhu cầu, chống nghẽn khung hình (drop-frame backpressure), tách riêng lớp ảnh chụp và lớp debug telemetry, xuất ảnh PNG HD 1200×1800.',
          },
        ]
      : [
          {
            icon: <Hand size={18} />,
            title: 'MediaPipe Hands — 21-Pt Gesture Shutter',
            desc: 'Real-time 21-point hand landmark tracking classifying Open Palm (✋) and Peace Sign (✌️) gestures with 950ms temporal hold thresholding and post-session cooldown.',
          },
          {
            icon: <Layers size={18} />,
            title: 'Selfie Segmentation — Real-Time Matting',
            desc: 'Pixel-level foreground/background mask inference with soft edge feathering and Canvas destination-in compositing for live DSLR bokeh blur and virtual studio backdrops.',
          },
          {
            icon: <ScanFace size={18} />,
            title: 'Face Mesh (468 Landmarks) — Multi-Face AR',
            desc: 'Computes inter-ocular distance (scale invariance) and head roll angle (atan2) for up to 2 faces simultaneously to anchor AR stickers and 468-point mesh wireframes.',
          },
          {
            icon: <Cpu size={18} />,
            title: 'Decoupled CV Pipeline & HD Compositor',
            desc: 'Lazy-loaded WASM models with per-model backpressure control, separated WYSIWYG render canvas vs CV debug telemetry overlay, and pixel-calibrated 1200×1800 PNG export.',
          },
        ];

  const techPills = [
    'React 19',
    'TypeScript',
    'MediaPipe Hands (21-pt)',
    'Selfie Segmentation',
    'Face Mesh (468-pt)',
    'WebRTC',
    'HTML5 Canvas 2D',
    'Web Audio API',
  ];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="modal-kicker">
              <Sparkles size={13} /> COMPUTER VISION PORTFOLIO CASE STUDY
            </span>
            <h2>{t.aboutTitle}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label={t.aboutClose}>
            <X size={18} />
          </button>
        </div>

        <p className="modal-lead">{t.aboutTagline}</p>

        <div className="tech-pills">
          {techPills.map((pill) => (
            <span key={pill} className="tech-pill">
              {pill}
            </span>
          ))}
        </div>

        <div className="highlight-grid">
          {highlights.map((h) => (
            <div key={h.title} className="highlight-item">
              <div className="highlight-icon">{h.icon}</div>
              <div>
                <h3>{h.title}</h3>
                <p>{h.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="privacy-banner">
          <ShieldCheck size={18} />
          <span>{t.aboutPrivacy}</span>
        </div>
      </div>
    </div>
  );
}
