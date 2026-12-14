import { RefObject } from 'react';
import {
  Activity,
  Camera,
  CameraOff,
  FlipHorizontal2,
  Hand,
  ScanFace,
  Sparkles,
  Timer,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  ArStickerMode,
  BackgroundMode,
  CaptureCount,
  CountdownDuration,
  Language,
  VisionTelemetry,
} from '../types/booth';
import { COPY } from '../data/i18n';

interface CameraStageProps {
  lang: Language;
  videoRef: RefObject<HTMLVideoElement | null>;
  outputCanvasRef: RefObject<HTMLCanvasElement | null>;
  overlayCanvasRef: RefObject<HTMLCanvasElement | null>;
  isLive: boolean;
  isBusy: boolean;
  retakeIndex: number | null;
  mirrored: boolean;
  onToggleMirror: () => void;
  showSkeleton: boolean;
  onToggleSkeleton: () => void;
  showFaceMesh: boolean;
  onToggleFaceMesh: () => void;
  bgMode: BackgroundMode;
  arSticker: ArStickerMode;
  activeFilterCss: string;
  captureCount: CaptureCount;
  onChangeCaptureCount: (c: CaptureCount) => void;
  countdownDuration: CountdownDuration;
  onChangeCountdownDuration: (d: CountdownDuration) => void;
  countdownValue: number | null;
  flashKey: number;
  photoCount: number;
  telemetry: VisionTelemetry;
  statusMessage: string;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onStartSession: () => void;
  onLoadDemo: () => void;
  onTriggerUpload: () => void;
}

export function CameraStage({
  lang,
  videoRef,
  outputCanvasRef,
  overlayCanvasRef,
  isLive,
  isBusy,
  retakeIndex,
  mirrored,
  onToggleMirror,
  showSkeleton,
  onToggleSkeleton,
  showFaceMesh,
  onToggleFaceMesh,
  bgMode,
  arSticker,
  activeFilterCss,
  captureCount,
  onChangeCaptureCount,
  countdownDuration,
  onChangeCountdownDuration,
  countdownValue,
  flashKey,
  photoCount,
  telemetry,
  statusMessage,
  onStartCamera,
  onStopCamera,
  onStartSession,
  onLoadDemo,
  onTriggerUpload,
}: CameraStageProps) {
  const t = COPY[lang];
  const hasAiOutput = bgMode !== 'none' || arSticker !== 'none';

  const getGestureLabel = () => {
    if (!isLive) return t.gestureReady;
    if (telemetry.handsError) return t.gestureUnavailable;
    if (!telemetry.handsLoaded) return t.gestureWaiting;
    if (telemetry.detectedGesture === 'palm') return t.gestureHoldPalm;
    if (telemetry.detectedGesture === 'peace') return t.gestureHoldPeace;
    return t.gestureReady;
  };

  const activeModels: string[] = [];
  if (telemetry.handsLoaded) activeModels.push('Hands 21');
  if (bgMode !== 'none') activeModels.push('Seg');
  if (arSticker !== 'none' || showFaceMesh) activeModels.push('FaceMesh 468');

  const holdPct = Math.round(telemetry.holdProgress * 100);

  return (
    <div className="stage-card card">
      <div className={`viewfinder ${isLive ? 'is-live' : ''}`}>
        <video
          ref={videoRef}
          playsInline
          muted
          style={{
            transform: mirrored ? 'scaleX(-1)' : 'none',
            filter: activeFilterCss,
            opacity: hasAiOutput ? 0 : 1,
          }}
        />
        <canvas
          ref={outputCanvasRef}
          className={`ai-output-canvas ${hasAiOutput ? 'is-active' : ''}`}
          style={{ filter: activeFilterCss }}
        />
        <canvas ref={overlayCanvasRef} className="skeleton-overlay" />

        {!isLive && (
          <div className="empty-viewfinder">
            <div className="empty-icon">
              <Camera size={32} strokeWidth={1.8} />
            </div>
            <h3>{t.emptyCameraTitle}</h3>
            <p>{t.emptyCameraDesc}</p>
            <div className="empty-cta-row">
              <button type="button" className="btn btn-primary" onClick={onStartCamera}>
                <Camera size={17} />
                {t.cameraStart}
              </button>
              <button type="button" className="btn btn-secondary" onClick={onLoadDemo}>
                <Wand2 size={17} />
                {t.tryDemo}
              </button>
              <button type="button" className="btn btn-ghost-light" onClick={onTriggerUpload}>
                <Upload size={16} />
                {t.uploadPhotos}
              </button>
            </div>
          </div>
        )}

        {isLive && (
          <div className={`gesture-hud ${telemetry.detectedGesture ? 'is-detected' : ''}`}>
            <Hand size={15} />
            <span>{getGestureLabel()}</span>
            {holdPct > 0 && (
              <div className="hold-bar" aria-label={`Hold progress ${holdPct}%`}>
                <div className="hold-bar-fill" style={{ width: `${holdPct}%` }} />
              </div>
            )}
          </div>
        )}

        {isLive && (
          <div className="viewfinder-tools">
            <button
              type="button"
              className={`vf-chip ${mirrored ? 'is-on' : ''}`}
              onClick={onToggleMirror}
              title={t.mirror}
            >
              <FlipHorizontal2 size={14} />
              <span>{t.mirror}</span>
            </button>
            <button
              type="button"
              className={`vf-chip ${showSkeleton ? 'is-on' : ''}`}
              onClick={onToggleSkeleton}
              title={t.skeleton}
            >
              <Hand size={14} />
              <span>{t.skeleton}</span>
            </button>
            <button
              type="button"
              className={`vf-chip ${showFaceMesh ? 'is-on' : ''}`}
              onClick={onToggleFaceMesh}
              title={t.faceMeshDebug}
            >
              <ScanFace size={14} />
              <span>{t.faceMeshDebug}</span>
            </button>
          </div>
        )}

        {isLive && activeModels.length > 0 && (
          <div className="cv-telemetry-hud">
            <Activity size={12} />
            <span>{telemetry.fps > 0 ? `${telemetry.fps} FPS` : 'CV'}</span>
            <span className="telemetry-sep">·</span>
            <span>{activeModels.join(' + ')}</span>
          </div>
        )}

        {countdownValue !== null && (
          <div className="countdown-overlay" key={countdownValue}>
            <span>{countdownValue}</span>
          </div>
        )}

        {flashKey > 0 && <div className="shutter-flash" key={flashKey} />}
      </div>

      {/* Session progress track */}
      <div
        className="progress-track"
        style={{ gridTemplateColumns: `repeat(${captureCount}, 1fr)` }}
        aria-label={`${photoCount} of ${captureCount} photos captured`}
      >
        {Array.from({ length: captureCount }).map((_, idx) => (
          <span key={idx} className={`progress-seg ${idx < photoCount ? 'is-filled' : ''}`} />
        ))}
      </div>

      {/* Main studio controls */}
      <div className="control-bar">
        <button
          type="button"
          className={`btn ${isLive ? 'btn-soft' : 'btn-secondary'}`}
          onClick={isLive ? onStopCamera : onStartCamera}
          disabled={isBusy}
        >
          {isLive ? <CameraOff size={16} /> : <Camera size={16} />}
          {isLive ? t.cameraOff : t.cameraStart}
        </button>

        <div className="segmented" role="group" aria-label="Capture count">
          {([4, 8] as CaptureCount[]).map((c) => (
            <button
              key={c}
              type="button"
              className={captureCount === c ? 'is-active' : ''}
              onClick={() => onChangeCaptureCount(c)}
              disabled={isBusy}
            >
              {c === 4 ? t.shotsMode4 : t.shotsMode8}
            </button>
          ))}
        </div>

        <div className="segmented timer-group" role="group" aria-label={t.timerLabel}>
          <span className="seg-icon" title={t.timerLabel}>
            <Timer size={14} />
          </span>
          {([0, 3, 5] as CountdownDuration[]).map((d) => (
            <button
              key={d}
              type="button"
              className={countdownDuration === d ? 'is-active' : ''}
              onClick={() => onChangeCountdownDuration(d)}
              disabled={isBusy}
            >
              {d === 0 ? t.instant : `${d}s`}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary shoot-cta"
          onClick={onStartSession}
          disabled={!isLive || isBusy}
        >
          <Sparkles size={17} />
          {isBusy
            ? retakeIndex !== null
              ? t.retaking
              : t.capturing
            : t.startSession}
        </button>
      </div>

      <div className="status-strip">
        <span className="status-text">{statusMessage}</span>
        {isLive && <span className="kbd-hint">{t.spaceHint}</span>}
      </div>
    </div>
  );
}
