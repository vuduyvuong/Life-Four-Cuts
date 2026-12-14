export type Language = 'vi' | 'en';

export type CaptureCount = 4 | 8;

export type CountdownDuration = 0 | 3 | 5;

export interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Optional chamfer size (px at native resolution) for octagonal corners (e.g. LPL frame) */
  chamfer?: number;
  /** Optional border radius (px at native resolution) */
  radius?: number;
}

export interface FrameTemplate {
  id: string;
  name: string;
  nameVi: string;
  category: 'artwork' | 'studio' | 'custom';
  /** Native canvas width in pixels */
  width: number;
  /** Native canvas height in pixels */
  height: number;
  /** Supported slot layout: 4 (1x4 single strip) or 8 (2x4 double strip / 8 shots) */
  slotCount: 4 | 8;
  /** Whether frame is an image asset or programmatically drawn */
  kind: 'image' | 'designer';
  /** For image frames: URL or DataURL */
  imageSrc?: string;
  /**
   * For image frames:
   * - 'under': draw frame first, then draw photos into slot rects (used for opaque placeholder frames)
   * - 'over': draw photos first, then draw transparent-cutout PNG frame on top
   */
  layerOrder?: 'under' | 'over';
  /** Slot rectangles in native pixel coordinates */
  slots: SlotRect[];
  /** Visual styling for designer frames */
  style?: {
    bg: string;
    bgAccent?: string;
    border?: string;
    textColor: string;
    subTextColor: string;
    slotBorder?: string;
    filmSprockets?: boolean;
    y2kGrid?: boolean;
    defaultCaption: string;
  };
  /** Preview swatch color or thumbnail */
  swatch?: string;
  badge?: string;
}

export interface PhotoFilter {
  id: string;
  name: string;
  nameVi: string;
  cssFilter: string;
  swatch: string;
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  createdAt: number;
  filterId: string;
}

export type GestureTriggerType = 'palm' | 'peace' | null;

export type BackgroundMode =
  | 'none'
  | 'blur'
  | 'sky-studio'
  | 'sakura-studio'
  | 'cream-studio'
  | 'cyber-studio';

export type ArStickerMode =
  | 'none'
  | 'cat-ears'
  | 'y2k-shades'
  | 'heart-blush'
  | 'crown'
  | 'angel-halo';

export interface VisionTelemetry {
  fps: number;
  handsLoaded: boolean;
  handsError: string | null;
  segmentationReady: boolean;
  segmentationLoading: boolean;
  faceMeshReady: boolean;
  faceMeshLoading: boolean;
  facesDetected: number;
  detectedGesture: GestureTriggerType;
  holdProgress: number; // 0 to 1
  handPresent: boolean;
}

export interface GestureStatus {
  modelLoaded: boolean;
  modelError: string | null;
  detected: GestureTriggerType;
  holdProgress: number; // 0 to 1
  handPresent: boolean;
}
