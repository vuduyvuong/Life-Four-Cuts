import { RefObject, useEffect, useRef, useState } from 'react';
import { GestureStatus, GestureTriggerType } from '../types/booth';

interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

interface MediaPipeResults {
  multiHandLandmarks?: HandLandmark[][];
}

interface MediaPipeHandsInstance {
  setOptions: (opts: Record<string, unknown>) => void;
  onResults: (cb: (r: MediaPipeResults) => void) => void;
  send: (input: { image: HTMLVideoElement }) => Promise<void>;
  close?: () => void;
}

declare global {
  interface Window {
    Hands?: new (opts: { locateFile: (file: string) => string }) => MediaPipeHandsInstance;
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

function classifyGesture(lm: HandLandmark[]): GestureTriggerType {
  const indexUp = lm[8].y < lm[6].y;
  const middleUp = lm[12].y < lm[10].y;
  const ringUp = lm[16].y < lm[14].y;
  const pinkyUp = lm[20].y < lm[18].y;
  const thumbOut = Math.abs(lm[4].x - lm[5].x) > 0.065;

  if (indexUp && middleUp && ringUp && pinkyUp && thumbOut) {
    return 'palm';
  }
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return 'peace';
  }
  return null;
}

function drawSkeleton(
  canvas: HTMLCanvasElement,
  landmarks: HandLandmark[] | undefined,
  mirrored: boolean,
  detected: GestureTriggerType
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!landmarks) return;

  const w = canvas.width;
  const h = canvas.height;
  const getPt = (pt: HandLandmark) => ({
    x: (mirrored ? 1 - pt.x : pt.x) * w,
    y: pt.y * h,
  });

  ctx.save();
  ctx.strokeStyle = detected ? '#10b981' : 'rgba(56, 189, 248, 0.9)';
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

interface UseHandGestureOptions {
  videoRef: RefObject<HTMLVideoElement | null>;
  overlayCanvasRef: RefObject<HTMLCanvasElement | null>;
  isLive: boolean;
  isBusy: boolean;
  mirrored: boolean;
  showSkeleton: boolean;
  onTrigger: () => void;
}

export function useHandGesture({
  videoRef,
  overlayCanvasRef,
  isLive,
  isBusy,
  mirrored,
  showSkeleton,
  onTrigger,
}: UseHandGestureOptions): GestureStatus {
  const [status, setStatus] = useState<GestureStatus>({
    modelLoaded: false,
    modelError: null,
    detected: null,
    holdProgress: 0,
    handPresent: false,
  });

  const busyRef = useRef(isBusy);
  const prevBusyRef = useRef(isBusy);
  const mirroredRef = useRef(mirrored);
  const skeletonRef = useRef(showSkeleton);
  const triggerRef = useRef(onTrigger);
  const holdStartRef = useRef<number>(0);
  const cooldownUntilRef = useRef<number>(0);

  busyRef.current = isBusy;
  mirroredRef.current = mirrored;
  skeletonRef.current = showSkeleton;
  triggerRef.current = onTrigger;

  // Enforce a post-session cooldown whenever shooting finishes so gestures don't immediately re-trigger
  useEffect(() => {
    if (prevBusyRef.current && !isBusy) {
      holdStartRef.current = 0;
      cooldownUntilRef.current = Date.now() + 3500;
    }
    prevBusyRef.current = isBusy;
  }, [isBusy]);

  useEffect(() => {
    if (!isLive) {
      holdStartRef.current = 0;
      if (overlayCanvasRef.current) {
        const ctx = overlayCanvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
      }
      setStatus((prev) => ({
        ...prev,
        detected: null,
        holdProgress: 0,
        handPresent: false,
      }));
      return;
    }

    if (!window.Hands) {
      setStatus({
        modelLoaded: false,
        modelError: 'MediaPipe script unavailable',
        detected: null,
        holdProgress: 0,
        handPresent: false,
      });
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let hands: MediaPipeHandsInstance | null = null;

    try {
      hands = new window.Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.55,
      });

      hands.onResults((results: MediaPipeResults) => {
        if (cancelled) return;
        const lm = results.multiHandLandmarks?.[0];
        const detected = lm ? classifyGesture(lm) : null;

        // Draw live 21-point skeleton overlay if enabled
        const canvas = overlayCanvasRef.current;
        const video = videoRef.current;
        if (canvas && video) {
          if (canvas.width !== video.clientWidth || canvas.height !== video.clientHeight) {
            canvas.width = video.clientWidth || 640;
            canvas.height = video.clientHeight || 480;
          }
          if (skeletonRef.current) {
            drawSkeleton(canvas, lm, mirroredRef.current, detected);
          } else {
            const ctx = canvas.getContext('2d');
            ctx?.clearRect(0, 0, canvas.width, canvas.height);
          }
        }

        const now = Date.now();
        let holdProgress = 0;

        if (detected && !busyRef.current && now > cooldownUntilRef.current) {
          if (!holdStartRef.current) {
            holdStartRef.current = now;
          }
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

        setStatus({
          modelLoaded: true,
          modelError: null,
          detected,
          holdProgress,
          handPresent: Boolean(lm),
        });
      });

      setStatus((prev) => ({ ...prev, modelLoaded: true, modelError: null }));

      const tick = async () => {
        if (cancelled) return;
        const video = videoRef.current;
        if (hands && video && video.readyState >= 2 && !busyRef.current) {
          try {
            await hands.send({ image: video });
          } catch {
            // Ignore transient frame errors
          }
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } catch (err) {
      setStatus({
        modelLoaded: false,
        modelError: err instanceof Error ? err.message : 'Failed to initialize MediaPipe Hands',
        detected: null,
        holdProgress: 0,
        handPresent: false,
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      try {
        hands?.close?.();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [isLive, videoRef, overlayCanvasRef]);

  return status;
}
