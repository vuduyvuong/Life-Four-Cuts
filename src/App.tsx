import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArStickerMode,
  BackgroundMode,
  CapturedPhoto,
  CaptureCount,
  CountdownDuration,
  FrameTemplate,
  Language,
} from './types/booth';
import { BUILT_IN_FRAMES } from './data/frames';
import { getFilterById } from './data/filters';
import { COPY } from './data/i18n';
import { useCamera } from './hooks/useCamera';
import { useVisionPipeline } from './hooks/useVisionPipeline';
import { playCountdownTick, playShutterSound } from './utils/audio';
import {
  composeStripToCanvas,
  createCustomFrameFromDataUrl,
  generateDemoPhotos,
} from './utils/compositor';
import { Header } from './components/Header';
import { StepGuide } from './components/StepGuide';
import { CameraStage } from './components/CameraStage';
import { AiVisionPanel } from './components/AiVisionPanel';
import { FilterBar } from './components/FilterBar';
import { ShotTray } from './components/ShotTray';
import { FrameStudio } from './components/FrameStudio';
import { AboutModal } from './components/AboutModal';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function App() {
  const [lang, setLang] = useState<Language>('vi');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [showFaceMesh, setShowFaceMesh] = useState(false);
  const [bgMode, setBgMode] = useState<BackgroundMode>('none');
  const [arSticker, setArSticker] = useState<ArStickerMode>('none');
  const [aboutOpen, setAboutOpen] = useState(false);

  const [captureCount, setCaptureCount] = useState<CaptureCount>(4);
  const [countdownDuration, setCountdownDuration] = useState<CountdownDuration>(3);
  const [activeFilterId, setActiveFilterId] = useState<string>('original');

  const [frames, setFrames] = useState<FrameTemplate[]>(BUILT_IN_FRAMES);
  const [selectedFrameId, setSelectedFrameId] = useState<string>(BUILT_IN_FRAMES[0].id);
  const [caption, setCaption] = useState<string>('');
  const [showDate, setShowDate] = useState<boolean>(true);

  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(COPY.vi.statusInitial);

  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoUploadRef = useRef<HTMLInputElement | null>(null);
  const busyRef = useRef(false);
  busyRef.current = isBusy;

  const t = COPY[lang];
  const activeFilter = getFilterById(activeFilterId);
  const selectedFrame = frames.find((f) => f.id === selectedFrameId) ?? frames[0];

  const {
    videoRef,
    isLive,
    mirrored,
    setMirrored,
    startCamera,
    stopCamera,
    captureFrame,
  } = useCamera();

  const captureCompositedRef = useRef<() => string | null>(() => null);

  const runCountdown = useCallback(async () => {
    if (countdownDuration === 0) return;
    for (let n: number = countdownDuration; n >= 1; n--) {
      setCountdownValue(n);
      if (soundEnabled) playCountdownTick(n === 1);
      await sleep(820);
      setCountdownValue(null);
      await sleep(160);
    }
  }, [countdownDuration, soundEnabled]);

  const takeSinglePhoto = useCallback((): CapturedPhoto | null => {
    // Capture from the AI composited canvas when Selfie Segmentation / AR Stickers are active,
    // otherwise capture cleanly from raw mirrored WebRTC video. Filters remain non-destructive.
    const dataUrl = captureCompositedRef.current() ?? captureFrame('none');
    if (!dataUrl) return null;
    if (soundEnabled) playShutterSound();
    setFlashKey((k) => k + 1);
    return {
      id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dataUrl,
      createdAt: Date.now(),
      filterId: activeFilterId,
    };
  }, [captureFrame, soundEnabled, activeFilterId]);

  const startSession = useCallback(async () => {
    if (busyRef.current || !isLive) return;
    setIsBusy(true);
    setRetakeIndex(null);
    setPhotos([]);

    const captured: CapturedPhoto[] = [];
    for (let i = 0; i < captureCount; i++) {
      setStatusMessage(t.statusPreparing(i + 1, captureCount));
      await runCountdown();
      const shot = takeSinglePhoto();
      if (shot) {
        captured.push(shot);
        setPhotos([...captured]);
      }
      setStatusMessage(t.statusCaptured(i + 1, captureCount));
      await sleep(i === captureCount - 1 ? 350 : 900);
    }

    setIsBusy(false);
    setStatusMessage(t.statusComplete);
  }, [isLive, captureCount, t, runCountdown, takeSinglePhoto]);

  const retakeSingleShot = useCallback(
    async (index: number) => {
      if (busyRef.current || !isLive) return;
      setIsBusy(true);
      setRetakeIndex(index);
      setStatusMessage(t.statusPreparing(index + 1, captureCount));
      await runCountdown();
      const shot = takeSinglePhoto();
      if (shot) {
        setPhotos((prev) => {
          const next = [...prev];
          next[index] = shot;
          return next;
        });
      }
      setIsBusy(false);
      setRetakeIndex(null);
      setStatusMessage(t.statusComplete);
    },
    [isLive, captureCount, t, runCountdown, takeSinglePhoto]
  );

  const { telemetry, captureCompositedFrame } = useVisionPipeline({
    videoRef,
    outputCanvasRef,
    overlayCanvasRef,
    isLive,
    isBusy,
    mirrored,
    showHandSkeleton: showSkeleton,
    showFaceMesh,
    bgMode,
    arSticker,
    onGestureTrigger: startSession,
  });

  captureCompositedRef.current = captureCompositedFrame;

  // Keyboard shortcut: Spacebar starts session when camera is live and user isn't typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (e.code === 'Space' && !isInput && isLive && !isBusy && !aboutOpen) {
        e.preventDefault();
        startSession();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLive, isBusy, aboutOpen, startSession]);

  const handleStartCamera = async () => {
    const ok = await startCamera();
    setStatusMessage(ok ? t.statusCameraReady : t.statusCameraError);
  };

  const handleStopCamera = () => {
    stopCamera();
    setStatusMessage(t.statusInitial);
  };

  const handleChangeCaptureCount = (count: CaptureCount) => {
    if (isBusy) return;
    setCaptureCount(count);
    setPhotos((prev) => prev.slice(0, count));
    if (count === 8 && selectedFrame.slotCount === 4) {
      const fallback = frames.find((f) => f.slotCount === 8);
      if (fallback) setSelectedFrameId(fallback.id);
    }
  };

  const handleSelectFrame = (frame: FrameTemplate) => {
    setSelectedFrameId(frame.id);
    if (frame.slotCount === 4 && captureCount === 8) {
      setCaptureCount(4);
      setPhotos((prev) => prev.slice(0, 4));
    }
  };

  const handleLoadDemo = () => {
    if (isBusy) return;
    const demo = generateDemoPhotos(captureCount);
    setPhotos(demo);
    setStatusMessage(t.statusDemoLoaded);
  };

  const handleUploadPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const next = [...photos];
    for (const file of Array.from(files)) {
      if (next.length >= captureCount) break;
      const dataUrl = await readFileAsDataUrl(file);
      next.push({
        id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dataUrl,
        createdAt: Date.now(),
        filterId: activeFilterId,
      });
    }
    setPhotos(next);
    setStatusMessage(t.statusUploaded(next.length, captureCount));
  };

  const handleImportFrameFile = async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    const customFrame = await createCustomFrameFromDataUrl(dataUrl, file.name);
    setFrames((prev) => [customFrame, ...prev]);
    setSelectedFrameId(customFrame.id);
    setStatusMessage(t.statusFrameImported);
  };

  const handleDeletePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSwapPhoto = (fromIndex: number, toIndex: number) => {
    setPhotos((prev) => {
      const next = [...prev];
      const temp = next[fromIndex];
      next[fromIndex] = next[toIndex];
      next[toIndex] = temp;
      return next;
    });
  };

  const buildExportCanvas = async (): Promise<HTMLCanvasElement> => {
    const canvas = document.createElement('canvas');
    await composeStripToCanvas(canvas, {
      frame: selectedFrame,
      photos,
      captureCount,
      globalFilterId: activeFilterId,
      caption,
      showDate,
    });
    return canvas;
  };

  const handleDownload = async () => {
    if (photos.length === 0) return;
    const canvas = await buildExportCanvas();
    const link = document.createElement('a');
    link.download = `cutlab-studio-${selectedFrame.id}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatusMessage(t.statusDownloaded);
  };

  const handleCopyImage = async (): Promise<boolean> => {
    if (photos.length === 0 || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
      setStatusMessage(t.statusCopyFailed);
      return false;
    }
    try {
      const canvas = await buildExportCanvas();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) throw new Error('Failed to create PNG blob');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setStatusMessage(t.statusCopied);
      return true;
    } catch {
      setStatusMessage(t.statusCopyFailed);
      return false;
    }
  };

  const handleReset = () => {
    if (isBusy) return;
    setPhotos([]);
    setCaption('');
    setActiveFilterId('original');
    setStatusMessage(t.statusReset);
  };

  const handleToggleLang = () => {
    const next: Language = lang === 'vi' ? 'en' : 'vi';
    setLang(next);
    setStatusMessage(isLive ? COPY[next].statusCameraReady : COPY[next].statusInitial);
  };

  return (
    <div className="studio-shell">
      <Header
        lang={lang}
        onToggleLang={handleToggleLang}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        isLive={isLive}
        onOpenAbout={() => setAboutOpen(true)}
      />

      <StepGuide lang={lang} photoCount={photos.length} captureCount={captureCount} />

      <main className="studio-workspace">
        <div className="capture-column">
          <CameraStage
            lang={lang}
            videoRef={videoRef}
            outputCanvasRef={outputCanvasRef}
            overlayCanvasRef={overlayCanvasRef}
            isLive={isLive}
            isBusy={isBusy}
            retakeIndex={retakeIndex}
            mirrored={mirrored}
            onToggleMirror={() => setMirrored((m) => !m)}
            showSkeleton={showSkeleton}
            onToggleSkeleton={() => setShowSkeleton((s) => !s)}
            showFaceMesh={showFaceMesh}
            onToggleFaceMesh={() => setShowFaceMesh((f) => !f)}
            bgMode={bgMode}
            arSticker={arSticker}
            activeFilterCss={activeFilter.cssFilter}
            captureCount={captureCount}
            onChangeCaptureCount={handleChangeCaptureCount}
            countdownDuration={countdownDuration}
            onChangeCountdownDuration={setCountdownDuration}
            countdownValue={countdownValue}
            flashKey={flashKey}
            photoCount={photos.length}
            telemetry={telemetry}
            statusMessage={statusMessage}
            onStartCamera={handleStartCamera}
            onStopCamera={handleStopCamera}
            onStartSession={startSession}
            onLoadDemo={handleLoadDemo}
            onTriggerUpload={() => photoUploadRef.current?.click()}
          />

          <AiVisionPanel
            lang={lang}
            isLive={isLive}
            bgMode={bgMode}
            onChangeBgMode={setBgMode}
            arSticker={arSticker}
            onChangeArSticker={setArSticker}
            telemetry={telemetry}
          />

          <FilterBar
            lang={lang}
            activeFilterId={activeFilterId}
            onSelectFilter={setActiveFilterId}
          />

          <ShotTray
            lang={lang}
            photos={photos}
            captureCount={captureCount}
            activeFilterCss={activeFilter.cssFilter}
            isLive={isLive}
            isBusy={isBusy}
            onRetake={retakeSingleShot}
            onDelete={handleDeletePhoto}
            onSwap={handleSwapPhoto}
            onTriggerUpload={() => photoUploadRef.current?.click()}
            onLoadDemo={handleLoadDemo}
          />
        </div>

        <FrameStudio
          lang={lang}
          frames={frames}
          selectedFrame={selectedFrame}
          onSelectFrame={handleSelectFrame}
          photos={photos}
          captureCount={captureCount}
          activeFilterId={activeFilterId}
          caption={caption}
          onChangeCaption={setCaption}
          showDate={showDate}
          onToggleDate={() => setShowDate((d) => !d)}
          onImportFrameFile={handleImportFrameFile}
          onDownload={handleDownload}
          onCopyImage={handleCopyImage}
          onReset={handleReset}
          isBusy={isBusy}
        />
      </main>

      <footer className="studio-footer">
        <span>CutLab Studio · 인생네컷 AI Vision Photo Booth</span>
        <span>MediaPipe Hands · Selfie Segmentation · 468-Pt Face Mesh · React + TypeScript</span>
      </footer>

      <input
        ref={photoUploadRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          handleUploadPhotos(e.target.files);
          e.target.value = '';
        }}
      />

      <AboutModal lang={lang} open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}

export default App;
