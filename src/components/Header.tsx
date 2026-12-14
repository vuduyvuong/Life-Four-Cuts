import { Camera, Cpu, Globe, Volume2, VolumeX } from 'lucide-react';
import { Language } from '../types/booth';
import { COPY } from '../data/i18n';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isLive: boolean;
  onOpenAbout: () => void;
}

export function Header({
  lang,
  onToggleLang,
  soundEnabled,
  onToggleSound,
  isLive,
  onOpenAbout,
}: HeaderProps) {
  const t = COPY[lang];

  return (
    <header className="studio-header">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true">
          <Camera size={20} strokeWidth={2.3} />
        </div>
        <div>
          <h1 className="brand-title">
            CutLab <span>Studio</span>
          </h1>
          <p className="brand-subtitle">{t.subtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        <span className={`live-pill ${isLive ? 'is-live' : ''}`}>
          <i className="live-dot" />
          {isLive ? t.cameraActive : 'WEB STUDIO'}
        </span>

        <button
          type="button"
          className="icon-pill"
          onClick={onToggleSound}
          title={soundEnabled ? t.soundOn : t.soundOff}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span className="hide-sm">{soundEnabled ? t.soundOn : t.soundOff}</span>
        </button>

        <button type="button" className="icon-pill" onClick={onToggleLang} title="Switch language">
          <Globe size={16} />
          <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
        </button>

        <button type="button" className="icon-pill accent-outline" onClick={onOpenAbout}>
          <Cpu size={16} />
          <span className="hide-sm">{t.techStackBtn}</span>
        </button>
      </div>
    </header>
  );
}
