# 🖼️ Secure Base64 Image Encoder/Decoder

A high-performance, fully secure, client-side application to seamlessly transform image files into transportable Base64 strings and reconstruct standard image formats back from raw textual signatures.

**Live Demo:** [https://base64-image-encoder-or-decoder.vercel.app/](https://base64-image-encoder-or-decoder.vercel.app/)

---

## ⚡ Key Features

*   **Drag-and-Drop Emphasis:** Highly-visible, interactive, drag-and-drop dropzones utilizing real-time tactile feedback.
*   **100% Secure & Client-Side:** No server uploads, APIs, or databases. All image processing, encoding, and parsing occur entirely in your local browser sandbox.
*   **Dual-Flow Engine:**
    *   **Encoder:** Converts images (PNG, JPG, WEBP, GIF, SVG) to both Standard Data-URIs and raw Base64 segments. Includes file metadata inspection (dimensions, size weight, MIME type).
    *   **Decoder:** Parses raw Base64 code arrays back into viewable imagery with internal whitespace/formatting auto-sanitization, download exports, and visual rendering fallback screens.
*   **Optimized Performance:** Built using modern **Svelte 5 (Runes)** and stylized with highly-responsive **Tailwind CSS**.

---

## 🛠️ Built With

*   **Svelte 5** — Reactive UI paradigm using modern `$state` and `$effect` compiler runes.
*   **Tailwind CSS** — Declarative utility styling framework.
*   **Vite** — Extreme speed build and development tooling.
*   **TypeScript** — Strict static typing contracts.

---

## 📂 Architecture

Designed around a lightweight, modular **Domain-Driven Design (DDD)** directory structure:

```text
src/
├── components/             # Reusable UI primitives (Button, Card)
├── features/               # Feature domains containing localized components and business logic
│   ├── encoder/            # Image to Base64 (Dropzone, Metadata, base64 text outputs)
│   └── decoder/            # Base64 to Image (Inputs, MIME calculation, image previews)
└── lib/                    # Global utilities (formatting, calculations, parsing helpers)
```

---

## 🚀 Getting Started

### Prerequisites

*   Node.js (v20.x or higher recommended)
*   npm (or pnpm/yarn)

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/base64-image-tool.git
cd base64-image-tool
npm install
```

### Development

Run the local development server:

```bash
npm run dev
```

### Production Build

Compile the production-ready build to the `dist/` directory:

```bash
npm run build
```
