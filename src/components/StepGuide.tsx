import { Camera, Check, Download, Sparkles } from 'lucide-react';
import { Language } from '../types/booth';

interface StepGuideProps {
  lang: Language;
  photoCount: number;
  captureCount: number;
}

export function StepGuide({ lang, photoCount, captureCount }: StepGuideProps) {
  const hasPhotos = photoCount > 0;
  const isComplete = photoCount >= captureCount;

  const steps =
    lang === 'vi'
      ? [
          {
            num: 1,
            icon: <Camera size={14} />,
            label: 'Chụp hoặc tải ảnh',
            sub: `${photoCount}/${captureCount} ảnh`,
            done: isComplete,
            active: !isComplete,
          },
          {
            num: 2,
            icon: <Sparkles size={14} />,
            label: 'Chọn khung & bộ lọc',
            sub: hasPhotos ? 'Sẵn sàng chỉnh' : 'Chờ ảnh',
            done: false,
            active: hasPhotos,
          },
          {
            num: 3,
            icon: <Download size={14} />,
            label: 'Tải ảnh HD PNG',
            sub: hasPhotos ? 'Có thể tải ngay' : 'Hoàn tất',
            done: false,
            active: isComplete,
          },
        ]
      : [
          {
            num: 1,
            icon: <Camera size={14} />,
            label: 'Capture or Upload',
            sub: `${photoCount}/${captureCount} shots`,
            done: isComplete,
            active: !isComplete,
          },
          {
            num: 2,
            icon: <Sparkles size={14} />,
            label: 'Style Frame & Filter',
            sub: hasPhotos ? 'Ready to style' : 'Waiting',
            done: false,
            active: hasPhotos,
          },
          {
            num: 3,
            icon: <Download size={14} />,
            label: 'Export HD PNG',
            sub: hasPhotos ? 'Ready to save' : 'Finish',
            done: false,
            active: isComplete,
          },
        ];

  return (
    <nav className="step-guide" aria-label="Workflow steps">
      {steps.map((step, idx) => (
        <div
          key={step.num}
          className={`step-item ${step.done ? 'is-done' : ''} ${step.active ? 'is-active' : ''}`}
        >
          <span className="step-badge">
            {step.done ? <Check size={13} strokeWidth={3} /> : step.icon}
          </span>
          <div className="step-copy">
            <strong>{step.label}</strong>
            <span>{step.sub}</span>
          </div>
          {idx < steps.length - 1 && <span className="step-arrow" aria-hidden="true" />}
        </div>
      ))}
    </nav>
  );
}
