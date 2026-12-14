import { Camera, Cpu, Layers, ShieldCheck, Sparkles, Volume2, X } from 'lucide-react';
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
            icon: <Cpu size={18} />,
            title: 'Computer Vision thời gian thực',
            desc: 'Tích hợp MediaPipe Hands (WASM) phát hiện 21 khớp ngón tay, nhận diện cử chỉ bàn tay mở (✋) và ký hiệu chữ V (✌️) kèm thanh tiến trình giữ 1 giây và lớp phủ khung xương trực tiếp.',
          },
          {
            icon: <Layers size={18} />,
            title: 'Engine ghép ảnh Canvas 2D HD',
            desc: 'Hỗ trợ cả khung artwork PNG (căn chỉnh chính xác từng pixel & cắt góc vát chamfer) lẫn khung Studio lập trình động, đồng thời tự động phát hiện kênh trong suốt (alpha) cho khung PNG người dùng import.',
          },
          {
            icon: <Camera size={18} />,
            title: 'WebRTC Studio & Bộ lọc trực tiếp',
            desc: 'Quản lý vòng đời MediaStream sạch sẽ, hỗ trợ lật gương, hẹn giờ tùy chọn, chụp lại từng ảnh riêng lẻ, sắp xếp thứ tự ảnh và áp dụng 8 bộ lọc màu đồng nhất từ preview đến ảnh xuất.',
          },
          {
            icon: <Volume2 size={18} />,
            title: 'Âm thanh tổng hợp Web Audio API',
            desc: 'Tự tổng hợp tiếng đếm ngược và tiếng màn trập cơ học bằng Web Audio API (oscillator + bandpass white noise) mà không cần tải thêm file MP3 nào.',
          },
        ]
      : [
          {
            icon: <Cpu size={18} />,
            title: 'Real-Time Computer Vision',
            desc: 'Powered by MediaPipe Hands (WASM) tracking 21 hand landmarks to detect open-palm (✋) and peace-sign (✌️) gestures with a 1-second hold indicator and live skeleton overlay.',
          },
          {
            icon: <Layers size={18} />,
            title: 'HD HTML5 Canvas 2D Compositor',
            desc: 'Supports pixel-calibrated artwork PNG frames (including octagonal chamfer clipping), programmatic Studio frames with custom captions/dates, and automatic alpha-channel detection for custom PNG imports.',
          },
          {
            icon: <Camera size={18} />,
            title: 'WebRTC Studio & Live Filters',
            desc: 'Clean MediaStream lifecycle management, mirror mode, configurable countdown timers, per-shot retake & reorder, plus 8 real-time color filters synced between viewfinder and HD PNG export.',
          },
          {
            icon: <Volume2 size={18} />,
            title: 'Zero-Asset Web Audio Synthesizer',
            desc: 'Synthesizes crisp countdown tones and mechanical camera shutter clicks directly via Web Audio API oscillators and bandpass-filtered noise bursts.',
          },
        ];

  const techPills = [
    'React 19',
    'TypeScript',
    'Vite',
    'MediaPipe Hands',
    'WebRTC API',
    'HTML5 Canvas 2D',
    'Web Audio API',
    'Clipboard API',
  ];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="modal-kicker">
              <Sparkles size={13} /> PORTFOLIO PROJECT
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
