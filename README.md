# CutLab Studio — 인생네컷 AI Computer Vision Photo Booth

A browser-native **Korean Life Four Cuts (인생네컷)** photo booth web application powered by a **3-model client-side Computer Vision pipeline** (**MediaPipe Hands**, **MediaPipe Selfie Segmentation**, and **MediaPipe Face Mesh 468-pt**) alongside **React 19, TypeScript, WebRTC, HTML5 Canvas 2D, and Web Audio API**.

Designed as a **100% client-side, privacy-first** studio: all webcam frames, neural network inference (WASM/WebGL), segmentation matting, AR sticker tracking, and HD PNG compositing run locally in the browser with zero server uploads.

---

## Computer Vision & AI Pipeline

- **Real-Time Hand Gesture Shutter (`MediaPipe Hands` — 21 Landmarks)**
  - Tracks 21 hand joints in real time to classify **Open Palm (✋)** and **Peace Sign (✌️)** gestures geometrically.
  - Temporal hold thresholding (`950ms`) with live hold-progress HUD + post-session cooldown (`3.5s`) to prevent false-positive triggers.
  - Toggleable **21-point hand skeleton** debug overlay.
- **AI Background Matting (`MediaPipe Selfie Segmentation`)**
  - Pixel-level foreground/background segmentation mask with soft edge feathering (`blur(2.5px)`) and Canvas `destination-in` compositing.
  - Supports **DSLR Bokeh Blur** and 4 virtual studio backdrops (**Sky Studio**, **Sakura**, **Seoul Cream**, **Cyber Neon**), baked directly into captured photos.
- **Multi-Face AR Stickers & Wireframe (`MediaPipe Face Mesh` — 468 Landmarks)**
  - Tracks up to **2 faces simultaneously** with scale-invariant inter-ocular sizing and head-roll pose rotation (`atan2`).
  - Anchors 5 vector AR stickers (**Cat Ears & Whiskers**, **Y2K Shades**, **Heart Blush**, **Royal Crown**, **Angel Halo**) plus a toggleable **468-point Face Mesh** wireframe overlay.
- **Decoupled Inference & Render Architecture**
  - Lazy WASM model loading (Selfie Segmentation & Face Mesh load only when toggled on), per-model drop-frame backpressure control, live **FPS + active model telemetry HUD**, and strict separation between the WYSIWYG capture canvas and debug overlays.

---

## Studio & Export Features

- **WebRTC Camera Studio**: 4-Cut & 8-Cut modes, configurable timers (`0s / 3s / 5s`), mirror flip, Spacebar shortcut, per-shot retake/reorder/delete, device upload, and **1-click Demo Mode** for testing without a webcam.
- **HD HTML5 Canvas 2D Frame Compositor**:
  - 3 pixel-calibrated artwork frames (`LPL Cyber Neon` with true PNG transparency, `Sage Diary 4-Cut`, `Sage Diary 8-Cut`).
  - 6 programmatic studio frames (`Sky Breeze`, `Seoul Minimal`, `Midnight Noir`, `Sakura Blush`, `35mm Kodak Film`, `Y2K Chrome`) with customizable footer captions and date stamps.
  - **Custom PNG Frame Import** with automatic RGBA alpha-channel probing.
  - 8 non-destructive real-time color filters synced between preview and `1200×1800` HD PNG export + Clipboard image copy.
- **Zero-Asset Web Audio API**: Synthesizes countdown ticks and mechanical shutter clicks with oscillators and bandpass-filtered white noise.
- **Bilingual UI (Vietnamese / English)** + built-in **Computer Vision Case Study** modal.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript (strict), Vite 6, Lucide Icons |
| Computer Vision | MediaPipe Hands (21-pt), Selfie Segmentation, Face Mesh (468-pt) |
| Graphics & Media | WebRTC (`getUserMedia`), HTML5 Canvas 2D Compositing, CSS Filters |
| Audio & UX | Web Audio API, Clipboard API, Responsive Sky Blue UI |
| CI/CD & Hosting | GitHub + Vercel (`vercel.json` auto-deploy with HTTPS) |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run local dev server (camera requires localhost or HTTPS)
npm run dev

# 3. Type-check & build for production
npm run build
```
