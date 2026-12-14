# CutLab Studio — 인생네컷 AI Photo Booth

A browser-native **Korean Life Four Cuts (인생네컷)** photo booth web application powered by **React 19, TypeScript, WebRTC, MediaPipe Hands (WASM), HTML5 Canvas 2D, and Web Audio API**.

Designed as a **100% client-side, privacy-first** studio: all camera frames, hand-landmark tracking, real-time color filters, and high-resolution PNG strip compositing run locally in the browser with zero server uploads.

---

## Key Features

- **Hands-Free AI Gesture Shutter (MediaPipe Hands)**
  - Tracks 21 hand landmarks in real time directly in the browser.
  - Supports **Open Palm (✋)** and **Peace Sign (✌️)** gestures with a smooth 1-second hold progress bar and cooldown.
  - Toggleable **live 21-point AI hand skeleton overlay** on the viewfinder.
- **Full WebRTC Camera Studio**
  - Configurable **4-Cut (1×4 / 2×4 duplicated print sheet)** and **8-Cut (2×4)** capture modes.
  - Customizable countdown timer (`0s` Instant, `3s`, `5s`), mirror flip toggle, keyboard shortcut (`Space`), and synthesized **Web Audio API** countdown ticks & mechanical shutter sound.
  - Non-destructive **8 real-time color filters** (Original, Seoul Glow, B&W Film, Kodak Warm, Tokyo Cool, Rose Blush, Retro 90s, Vivid Pop) synced between live viewfinder and HD export.
  - Per-shot **retake**, **reorder (swap left/right)**, **delete**, **device photo upload**, and **1-click Demo Photos** mode for instant testing without a webcam.
- **HD HTML5 Canvas 2D Frame Compositor**
  - **3 Pixel-Calibrated Artwork Frames** (`LPL Cyber Neon` with octagonal chamfer clipping, `Sage Diary 4-Cut`, `Sage Diary 8-Cut`).
  - **5 Programmatic Studio Designer Frames** (`Seoul Minimal`, `Midnight Noir`, `Sakura Blush`, `35mm Kodak Film` with sprocket holes, `Y2K Chrome`) with live custom footer captions and date stamps.
  - **Custom PNG Frame Import** with automatic alpha-channel transparency detection.
  - **HD PNG Download** (native `1024×1536` / `1200×1800` resolution) + **Copy Image to Clipboard**.
- **Bilingual UI (Vietnamese / English)** + built-in **Architecture & Tech Stack** case-study modal.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript (strict), Vite 6, Lucide Icons |
| Computer Vision | MediaPipe Hands (WASM / CDN), 21-point landmark classification |
| Media & Graphics | WebRTC (`getUserMedia`), HTML5 Canvas 2D API, CSS Filters |
| Audio | Web Audio API (oscillator + bandpass-filtered noise synthesis) |
| Export & UX | Canvas `toDataURL` / `toBlob`, Clipboard API, Responsive CSS Grid |

---

## Project Structure

```text
├── public/
│   └── frames/                  # Artwork PNG frame templates
├── src/
│   ├── components/
│   │   ├── AboutModal.tsx       # Portfolio case-study & architecture modal
│   │   ├── CameraStage.tsx      # WebRTC viewfinder, AI skeleton canvas, controls
│   │   ├── FilterBar.tsx        # Real-time color filter selector
│   │   ├── FrameStudio.tsx      # Live HD canvas preview, frame picker, export
│   │   ├── Header.tsx           # Brand header, live indicator, EN/VI, audio toggle
│   │   └── ShotTray.tsx         # Captured shot grid (retake, swap, delete, upload)
│   ├── data/
│   │   ├── filters.ts           # Color filter presets
│   │   ├── frames.ts            # Pixel-calibrated artwork & studio frame definitions
│   │   └── i18n.ts              # Vietnamese & English localization
│   ├── hooks/
│   │   ├── useCamera.ts         # WebRTC MediaStream lifecycle & frame capture
│   │   └── useHandGesture.ts    # MediaPipe Hands loop, gesture classifier & skeleton renderer
│   ├── styles/
│   │   └── studio.css           # Responsive studio design system
│   ├── types/
│   │   └── booth.ts             # TypeScript domain models
│   └── utils/
│       ├── audio.ts             # Zero-asset Web Audio API synthesizer
│       └── compositor.ts        # HD Canvas 2D strip compositor & demo photo generator
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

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

---

## Deployment (for CV / Portfolio)

This project builds to a static `dist/` folder with zero backend requirements:

- **Vercel**: Import the GitHub repository → Framework Preset: `Vite` → Deploy.
- **Netlify**: Build command `npm run build`, Publish directory `dist`.
- **GitHub Pages**: Deploy `dist/` via GitHub Actions.

> **Note:** Camera access (`navigator.mediaDevices.getUserMedia`) requires a secure context (`https://` or `http://localhost`). All three platforms above provide HTTPS automatically.
