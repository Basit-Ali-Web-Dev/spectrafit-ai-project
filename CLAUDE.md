# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SpectraFit AI is a Next.js 16 AI-powered virtual eyewear try-on platform. Users can try on glasses frames in real-time via webcam, upload custom glasses images, and receive AI-driven frame recommendations based on face shape analysis.

## Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Production build
npm run lint     # ESLint check
```

## Architecture

### App Router Structure

The app uses Next.js App Router (`app/`). The root layout (`app/layout.js`) wraps all pages with `<Providers>`, mounts `<NavbarWrapper>`, `<CartButton>`, and `<AIChatbot>` globally. The virtual try-on experience lives at `/virtual-try-on`.

### Path Alias

`@/*` maps to the project root (`./`), so imports like `@/components/Foo` are from `components/Foo.js`.

### State Management

Two Zustand stores, both persisted to localStorage:
- `stores/useCartStore.js` — cart items, quantities
- `stores/useTryOnStore.js` — active frame, per-frame adjustments (scale/offset), face analysis results, custom uploaded glasses image

### Virtual Try-On Pipeline

The core try-on flow in `components/VirtualTryOnBox.js`:

1. **Camera** — `getUserMedia` streams to a `<video>` element
2. **Face Detection** — MediaPipe FaceMesh (468 landmarks) loaded dynamically via CDN script tags (not npm import). The model files are served from `/public/mediapipe/selfie_segmentation/` for offline use.
3. **Face Transform** — `hooks/useFaceTransform.js` converts raw landmarks to head rotation (Euler angles / quaternion) with exponential smoothing
4. **2D Overlay** — `<canvas>` overlays glasses SVG positioned by eye landmarks
5. **3D Rendering** — `components/VirtualTryOn3D.js` + `hooks/useThreeScene.js` uses Three.js to render glasses with head rotation applied as a quaternion
6. **Background Removal** — `hooks/useBackgroundRemoval.js` strips background from uploaded glasses images using MediaPipe Selfie Segmentation

### Frame Catalog

`lib/tryOnCatalog.js` defines all glasses frames with 3D positioning parameters (eyeOffset, scale, depthOffset, etc.). Each frame references an SVG in `public/`. The product catalog (`lib/productCatalog.js`) links commerce products to try-on frames by ID.

### AI Features

- **Chatbot**: `app/api/ai-consultant/route.js` calls OpenRouter (`google/gemma-4-31b-it:free` model). Logic in `lib/aiConsultant.js` injects product catalog context and parses budget/category from user messages.
- **Face Analysis**: `lib/aiInsights.js` derives face shape (oval/round/square/heart/oblong) from landmark geometry and scores frame compatibility.
- **Photo Analysis**: `components/AIChatbotPanel.js` accepts an uploaded photo; `buildPhotoAnalysisReply()` in `lib/aiConsultant.js` processes it.

### Key Environment Variables

`OPENROUTER_API_KEY` — required for the AI chatbot endpoint (`app/api/ai-consultant/route.js`).

### MediaPipe Loading Pattern

MediaPipe is loaded via `<script>` tags injected into `document.head` at runtime (not as ES module imports) because the WASM/model files require specific CDN URLs or local paths. Always check that model files exist in `public/mediapipe/` before debugging camera/detection failures.

### Three.js Integration

`hooks/useThreeScene.js` sets up the renderer/camera/scene. `lib/threejsUtils.js` provides math helpers (quaternion from Euler, landmark-to-3D projection). The Three.js canvas is composited on top of the webcam feed using absolute positioning.

### Glasses Image Upload Flow

`components/ImageUploadPanel.js` → user picks file → stored in `useTryOnStore` as a data URL → `hooks/useBackgroundRemoval.js` processes it through MediaPipe Selfie Segmentation → transparent-background PNG used as a Three.js texture mapped onto a plane geometry that tracks face rotation.
