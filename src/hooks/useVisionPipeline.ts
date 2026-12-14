import { RefObject, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArStickerMode,
  BackgroundMode,
  GestureTriggerType,
  VisionTelemetry,
} from '../types/booth';
import {
  drawFaceArSticker,
  drawFaceMeshDebug,
  drawVirtualBackground,
  NormalizedLandmark,
} from '../utils/arStickers';

interface MediaPipeHandsResults {
  multiHandLandmarks?: NormalizedLandmark[][];
}

interface MediaPipeSegResults {
  segmentationMask?: CanvasImageSource;
}

interface MediaPipeFaceResults {
  multiFaceLandmarks?: NormalizedLandmark[][];
}

interface MediaPipeInstance<TResults> {
  setOptions: (opts: Record<string, unknown>) => void;
  onResults: (cb: (r: TResults) => void) => void;
  send: (input: { image: HTMLVideoElement }) => Promise<void>;
  close?: () => void;
}

declare global {
  interface Window {
    Hands?: new (opts: { locateFile: (file: string) => string }) => MediaPipeInstance<MediaPipeHandsResults>;
    SelfieSegmentation?: new (opts: {
      locateFile: (file: string) => string;
    }) => MediaPipeInstance<MediaPipeSegResults>;
    FaceMesh?: new (opts: {
      locateFile: (file: string) => string;
    }) => MediaPipeInstance<MediaPipeFaceResults>;
  }
}

const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const HOLD_DURATION_MS = 950;

function classifyHandGesture(lm: NormalizedLandmark[]): GestureTriggerType {
  const indexUp = lm[8].y < lm[6].y;
  const middleUp = lm[12].y < lm[10].y;
  const ringUp = lm[16].y < lm[14].y;
  const pinkyUp = lm[20].y < lm[18].y;
  const thumbOut = Math.abs(lm[4].x - lm[5].x) > 0.065;

  if (indexUp && middleUp && ringUp && pinkyUp && thumbOut) return 'palm';
  if (indexUp && middleUp && !ringUp && !pinkyUp) return 'peace';
  return null;
}

function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  w: number,
  h: number,
  mirrored: boolean,
  detected: GestureTriggerType
): void {
  const getPt = (pt: NormalizedLandmark) => ({
    x: (mirrored ? 1 - pt.x : pt.x) * w,
    y: pt.y * h,
  });

  ctx.save();
  ctx.strokeStyle = detected ? '#10b981' : 'rgba(56, 189, 248, 0.92)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  for (const [a, b] of HAND_CONNECTIONS) {
    const p1 = getPt(landmarks[a]);
    const p2 = getPt(landmarks[b]);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }

  for (let i = 0; i < landmarks.length; i++) {
    const p = getPt(landmarks[i]);
    const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
    ctx.beginPath();
    ctx.arc(p.x, p.y, isTip ? 5.5 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = isTip ? '#ffffff' : detected ? '#34d399' : '#0ea5e9';
    ctx.fill();
  }
  ctx.restore();
}

interface UseVisionPipelineOptions {
  videoRef: RefObject<HTMLVideoElement | null>;
  outputCanvasRef: RefObject<HTMLCanvasElement | null>;
  overlayCanvasRef: RefObject<HTMLCanvasElement | null>;
  isLive: boolean;
  isBusy: boolean;
  mirrored: boolean;
  showHandSkeleton: boolean;
  showFaceMesh: boolean;
  bgMode: BackgroundMode;
  arSticker: ArStickerMode;
  onGestureTrigger: () => void;
}

/**
 * Unified real-time Computer Vision orchestrator:
 * - MediaPipe Hands (21-pt landmark gesture shutter)
 * - Lazy MediaPipe Selfie Segmentation (foreground/background mask compositing)
 * - Lazy MediaPipe Face Mesh (468-pt landmarks for AR stickers & wireframe overlay)
 * Uses decoupled inference & render loops with per-model backpressure control.
 */
export function useVisionPipeline({
  videoRef,
  outputCanvasRef,
  overlayCanvasRef,
  isLive,
  isBusy,
  mirrored,
  showHandSkeleton,
  showFaceMesh,
  bgMode,
  arSticker,
  onGestureTrigger,
}: UseVisionPipelineOptions) {
  const [telemetry, setTelemetry] = useState<VisionTelemetry>({
    fps: 0,
    handsLoaded: false,
    handsError: null,
    segmentationReady: false,
    segmentationLoading: false,
    faceMeshReady: false,
    faceMeshLoading: false,
    facesDetected: 0,
    detectedGesture: null,
    holdProgress: 0,
    handPresent: false,
  });

  // Live option refs so the animation loop reads latest state without restarting models
  const busyRef = useRef(isBusy);
  const prevBusyRef = useRef(isBusy);
  const mirroredRef = useRef(mirrored);
  const showHandRef = useRef(showHandSkeleton);
  const showFaceRef = useRef(showFaceMesh);
  const bgModeRef = useRef(bgMode);
  const arStickerRef = useRef(arSticker);
  const triggerRef = useRef(onGestureTrigger);

  busyRef.current = isBusy;
  mirroredRef.current = mirrored;
  showHandRef.current = showHandSkeleton;
  showFaceRef.current = showFaceMesh;
  bgModeRef.current = bgMode;
  arStickerRef.current = arSticker;
  triggerRef.current = onGestureTrigger;

  // Model instances (lazy initialized & cached across toggles)
  const handsRef = useRef<MediaPipeInstance<MediaPipeHandsResults> | null>(null);
  const segRef = useRef<MediaPipeInstance<MediaPipeSegResults> | null>(null);
  const faceRef = useRef<MediaPipeInstance<MediaPipeFaceResults> | null>(null);

  // Backpressure in-flight guards
  const handsBusyRef = useRef(false);
  const segBusyRef = useRef(false);
  const faceBusyRef = useRef(false);

  // Cached latest inference results for decoupled 60fps rendering
  const latestHandRef = useRef<NormalizedLandmark[] | null>(null);
  const latestGestureRef = useRef<GestureTriggerType>(null);
  const latestFacesRef = useRef<NormalizedLandmark[][]>([]);
  const latestMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Gesture hold & cooldown tracking
  const holdStartRef = useRef(0);
  const cooldownUntilRef = useRef(0);

  // Post-session gesture cooldown
  useEffect(() => {
    if (prevBusyRef.current && !isBusy) {
      holdStartRef.current = 0;
      cooldownUntilRef.current = Date.now() + 3500;
    }
    prevBusyRef.current = isBusy;
  }, [isBusy]);

  // Lazy-load Selfie Segmentation when user enables any background mode
  useEffect(() => {
    if (!isLive || bgMode === 'none') return;
    if (segRef.current || !window.SelfieSegmentation) return;

    setTelemetry((prev) => ({ ...prev, segmentationLoading: true }));
    try {
      const seg = new window.SelfieSegmentation({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
      });
      seg.setOptions({ modelSelection: 1 });
      seg.onResults((results) => {
        if (!results.segmentationMask) return;
        let maskCanvas = latestMaskCanvasRef.current;
        if (!maskCanvas) {
          maskCanvas = document.createElement('canvas');
          latestMaskCanvasRef.current = maskCanvas;
        }
        const video = videoRef.current;
        const mw = Math.min(video?.videoWidth || 640, 960);
        const mh = Math.round(mw * ((video?.videoHeight || 480) / (video?.videoWidth || 640)));
        if (maskCanvas.width !== mw || maskCanvas.height !== mh) {
          maskCanvas.width = mw;
          maskCanvas.height = mh;
        }
        const mctx = maskCanvas.getContext('2d');
        if (mctx) {
          mctx.clearRect(0, 0, mw, mh);
          mctx.save();
          // Feather mask slightly for natural hair/shoulder edges
          mctx.filter = 'blur(2.5px)';
          if (mirroredRef.current) {
            mctx.translate(mw, 0);
            mctx.scale(-1, 1);
          }
          mctx.drawImage(results.segmentationMask, 0, 0, mw, mh);
          mctx.filter = 'none';
          mctx.restore();
        }
        setTelemetry((prev) =>
          prev.segmentationReady
            ? prev
            : { ...prev, segmentationReady: true, segmentationLoading: false }
        );
      });
      segRef.current = seg;
    } catch {
      setTelemetry((prev) => ({ ...prev, segmentationLoading: false }));
    }
  }, [isLive, bgMode, videoRef]);

  // Lazy-load Face Mesh (468 landmarks) when user enables an AR sticker or 468 debug overlay
  useEffect(() => {
    const needFaceMesh = arSticker !== 'none' || showFaceMesh;
    if (!isLive || !needFaceMesh) return;
    if (faceRef.current || !window.FaceMesh) return;

    setTelemetry((prev) => ({ ...prev, faceMeshLoading: true }));
    try {
      const fm = new window.FaceMesh({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      });
      fm.setOptions({
        maxNumFaces: 2,
        refineLandmarks: false,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.55,
      });
      fm.onResults((results) => {
        const faces = results.multiFaceLandmarks ?? [];
        latestFacesRef.current = faces;
        setTelemetry((prev) => {
          if (prev.faceMeshReady && prev.facesDetected === faces.length) return prev;
          return {
            ...prev,
            faceMeshReady: true,
            faceMeshLoading: false,
            facesDetected: faces.length,
          };
        });
      });
      faceRef.current = fm;
    } catch {
      setTelemetry((prev) => ({ ...prev, faceMeshLoading: false }));
    }
  }, [isLive, arSticker, showFaceMesh]);

  // Clear cached faces if user turns off all face features
  useEffect(() => {
    if (arSticker === 'none' && !showFaceMesh) {
      latestFacesRef.current = [];
      setTelemetry((prev) => (prev.facesDetected === 0 ? prev : { ...prev, facesDetected: 0 }));
    }
  }, [arSticker, showFaceMesh]);

  // Main lifecycle: initialize Hands + run decoupled render & CV inference loop
  useEffect(() => {
    if (!isLive) {
      holdStartRef.current = 0;
      latestHandRef.current = null;
      latestFacesRef.current = [];
      latestGestureRef.current = null;

      [outputCanvasRef.current, overlayCanvasRef.current].forEach((c) => {
        if (c) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
      });

      setTelemetry((prev) => ({
        ...prev,
        fps: 0,
        detectedGesture: null,
        holdProgress: 0,
        handPresent: false,
        facesDetected: 0,
      }));
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let frameCount = 0;
    let lastFpsAt = performance.now();

    // Initialize Hands once when camera starts
    if (!handsRef.current && window.Hands) {
      try {
        const hands = new window.Hands({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0,
          minDetectionConfidence: 0.65,
          minTrackingConfidence: 0.55,
        });
        hands.onResults((results) => {
          if (cancelled) return;
          const lm = results.multiHandLandmarks?.[0] ?? null;
          const detected = lm ? classifyHandGesture(lm) : null;
          latestHandRef.current = lm;
          latestGestureRef.current = detected;

          const now = Date.now();
          let holdProgress = 0;

          if (detected && !busyRef.current && now > cooldownUntilRef.current) {
            if (!holdStartRef.current) holdStartRef.current = now;
            const elapsed = now - holdStartRef.current;
            holdProgress = Math.min(1, elapsed / HOLD_DURATION_MS);
            if (elapsed >= HOLD_DURATION_MS) {
              holdStartRef.current = 0;
              cooldownUntilRef.current = now + 5000;
              holdProgress = 0;
              triggerRef.current();
            }
          } else {
            holdStartRef.current = 0;
          }

          setTelemetry((prev) => ({
            ...prev,
            handsLoaded: true,
            handsError: null,
            detectedGesture: detected,
            holdProgress,
            handPresent: Boolean(lm),
          }));
        });
        handsRef.current = hands;
        setTelemetry((prev) => ({ ...prev, handsLoaded: true, handsError: null }));
      } catch (err) {
        setTelemetry((prev) => ({
          ...prev,
          handsLoaded: false,
          handsError: err instanceof Error ? err.message : 'Hands init failed',
        }));
      }
    } else if (!window.Hands) {
      setTelemetry((prev) => ({
        ...prev,
        handsLoaded: false,
        handsError: 'MediaPipe script unavailable',
      }));
    }

    const renderCompositedOutput = (video: HTMLVideoElement) => {
      const outCanvas = outputCanvasRef.current;
      if (!outCanvas) return;

      const curBg = bgModeRef.current;
      const curSticker = arStickerRef.current;
      const needsOutputCanvas = curBg !== 'none' || curSticker !== 'none';
      if (!needsOutputCanvas) return;

      const w = Math.min(video.videoWidth || 960, 960);
      const h = Math.round(w * ((video.videoHeight || 720) / (video.videoWidth || 960)));
      if (outCanvas.width !== w || outCanvas.height !== h) {
        outCanvas.width = w;
        outCanvas.height = h;
      }

      const ctx = outCanvas.getContext('2d');
      if (!ctx) return;

      const mir = mirroredRef.current;

      // Step A: Background + Foreground (Selfie Segmentation OR Raw Video)
      const maskCanvas = latestMaskCanvasRef.current;
      if (curBg !== 'none' && maskCanvas && maskCanvas.width > 0) {
        // 1. Draw virtual studio backdrop or DSLR bokeh blur
        drawVirtualBackground(ctx, video, w, h, curBg, mir);

        // 2. Extract foreground person cleanly via destination-in alpha mask
        let fgCanvas = fgCanvasRef.current;
        if (!fgCanvas) {
          fgCanvas = document.createElement('canvas');
          fgCanvasRef.current = fgCanvas;
        }
        if (fgCanvas.width !== w || fgCanvas.height !== h) {
          fgCanvas.width = w;
          fgCanvas.height = h;
        }
        const fctx = fgCanvas.getContext('2d');
        if (fctx) {
          fctx.clearRect(0, 0, w, h);
          fctx.save();
          fctx.globalCompositeOperation = 'source-over';
          if (mir) {
            fctx.translate(w, 0);
            fctx.scale(-1, 1);
          }
          fctx.drawImage(video, 0, 0, w, h);
          fctx.restore();

          fctx.save();
          fctx.globalCompositeOperation = 'destination-in';
          fctx.drawImage(maskCanvas, 0, 0, w, h);
          fctx.restore();

          // 3. Composite foreground person onto backdrop
          ctx.drawImage(fgCanvas, 0, 0, w, h);
        }
      } else {
        // Plain mirrored/unmirrored video feed
        ctx.save();
        if (mir) {
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();
      }

      // Step B: AR Face Stickers anchored to 468 landmarks (supports up to 2 faces!)
      if (curSticker !== 'none' && latestFacesRef.current.length > 0) {
        for (const faceLm of latestFacesRef.current) {
          drawFaceArSticker(ctx, faceLm, w, h, curSticker, mir);
        }
      }
    };

    const renderDebugOverlay = (video: HTMLVideoElement) => {
      const ov = overlayCanvasRef.current;
      if (!ov) return;
      const cw = video.clientWidth || 640;
      const ch = video.clientHeight || 480;
      if (ov.width !== cw || ov.height !== ch) {
        ov.width = cw;
        ov.height = ch;
      }
      const ctx = ov.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, cw, ch);

      const mir = mirroredRef.current;

      if (showFaceRef.current && latestFacesRef.current.length > 0) {
        for (const faceLm of latestFacesRef.current) {
          drawFaceMeshDebug(ctx, faceLm, cw, ch, mir);
        }
      }

      if (showHandRef.current && latestHandRef.current) {
        drawHandSkeleton(ctx, latestHandRef.current, cw, ch, mir, latestGestureRef.current);
      }
    };

    const loop = () => {
      if (cancelled) return;
      const video = videoRef.current;

      if (video && video.readyState >= 2) {
        // 1. Dispatch Hands inference (skip while shooting countdown is busy)
        if (handsRef.current && !handsBusyRef.current && !busyRef.current) {
          handsBusyRef.current = true;
          handsRef.current
            .send({ image: video })
            .catch(() => {})
            .finally(() => {
              handsBusyRef.current = false;
            });
        }

        // 2. Dispatch Selfie Segmentation if active
        if (bgModeRef.current !== 'none' && segRef.current && !segBusyRef.current) {
          segBusyRef.current = true;
          segRef.current
            .send({ image: video })
            .catch(() => {})
            .finally(() => {
              segBusyRef.current = false;
            });
        }

        // 3. Dispatch Face Mesh if AR sticker or 468-pt debug overlay is active
        if (
          (arStickerRef.current !== 'none' || showFaceRef.current) &&
          faceRef.current &&
          !faceBusyRef.current
        ) {
          faceBusyRef.current = true;
          faceRef.current
            .send({ image: video })
            .catch(() => {})
            .finally(() => {
              faceBusyRef.current = false;
            });
        }

        // 4. Render composited output & CV telemetry overlay smoothly every frame
        renderCompositedOutput(video);
        renderDebugOverlay(video);

        // 5. Measure live FPS
        frameCount++;
        const nowPerf = performance.now();
        if (nowPerf - lastFpsAt >= 650) {
          const fps = Math.round((frameCount * 1000) / (nowPerf - lastFpsAt));
          frameCount = 0;
          lastFpsAt = nowPerf;
          setTelemetry((prev) => (prev.fps === fps ? prev : { ...prev, fps }));
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [isLive, videoRef, outputCanvasRef, overlayCanvasRef]);

  // Clean up models on full unmount
  useEffect(() => {
    return () => {
      try {
        handsRef.current?.close?.();
        segRef.current?.close?.();
        faceRef.current?.close?.();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  /**
   * Captures the current WYSIWYG frame:
   * - If AI background or AR stickers are active, exports directly from the clean AI output canvas
   *   (excluding debug wireframes/skeletons).
   * - Otherwise falls back to raw mirrored camera capture.
   */
  const captureCompositedFrame = useCallback((): string | null => {
    const outCanvas = outputCanvasRef.current;
    const hasAiVisual = bgModeRef.current !== 'none' || arStickerRef.current !== 'none';
    if (hasAiVisual && outCanvas && outCanvas.width > 0) {
      return outCanvas.toDataURL('image/jpeg', 0.94);
    }
    return null;
  }, [outputCanvasRef]);

  return {
    telemetry,
    captureCompositedFrame,
  };
}
