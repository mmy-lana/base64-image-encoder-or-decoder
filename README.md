# Secure Base64 Image Encoder/Decoder

A high-performance, fully secure, client-side application to seamlessly transform image files into transportable Base64 strings and reconstruct standard image formats back from raw textual signatures.

**Live Demo:** [https://base64-image-encoder-or-decoder.vercel.app/](https://base64-image-encoder-or-decoder.vercel.app/)

---

## Key Features

* **Drag-and-Drop Emphasis:** Highly-visible, interactive, drag-and-drop dropzones utilizing real-time tactile feedback.
* **100% Secure & Client-Side:** No server uploads, APIs, or databases. All image processing, encoding, and parsing occur entirely in your local browser sandbox.
* **Dual-Flow Engine:**
    * **Encoder:** Converts any browser-decodable image file (`accept="image/*"`) to both Standard Data-URIs and raw Base64 segments. Includes file metadata inspection (dimensions, size weight, MIME type).
    * **Decoder:** Parses raw Base64 code arrays back into viewable imagery with internal whitespace/formatting auto-sanitization, download exports, and visual rendering fallback screens.
* **Optimized Performance:** Built using modern **Svelte 5 (Runes)** and stylized with highly-responsive **Tailwind CSS**.

---

## Built With

* **Svelte 5** — Reactive UI paradigm using modern `$state` and `$effect` compiler runes.
* **Tailwind CSS** — Declarative utility styling framework.
* **Vite** — Extreme speed build and development tooling.
* **TypeScript** — Strict static typing contracts.

---

## Architecture

Designed around a lightweight, modular **Domain-Driven Design (DDD)** directory structure:

```text
src/
├── components/             # Shared shell (Header, Footer) and UI primitives (Listing, Segmented, SpecRows)
├── features/               # Feature domains containing localized components and business logic
│   ├── encoder/            # Image to Base64 (EncoderForm, file encoding and metadata)
│   └── decoder/            # Base64 to Image (DecoderForm, MIME sniffing, image previews)
└── lib/                    # Global utilities (byte formatting, listing and size helpers)
```

---

## Getting Started

### Prerequisites

* Node.js `^20.19.0 || >=22.12.0` (required by the Vite 8 / Svelte toolchain — see `engines` in `package.json`)
* npm (the repo ships a `package-lock.json`; use `npm install`)

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/mmy-lana/base64-image-encoder-or-decoder.git
cd base64-image-encoder-or-decoder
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

---

## Testing

```bash
# unit tests (encode/decode round-trips, validation contract)
npm test

# Playwright smoke (serves the build, exercises both tabs)
npx playwright install chromium   # first run only
npm run test:smoke
```

---

## Limitations

* The decoder accepts PNG, JPEG, GIF, WebP and SVG (raw Base64 or full data URI). Valid Base64 that is not one of these image formats renders an explicit "unknown" state rather than guessing.
* Invalid Base64 is rejected with a validation message; no metadata is shown for it.
* Uploads are capped at 10 MB client-side.
* All processing happens in the browser — no data leaves the page.

---

## License

MIT — see [LICENSE](LICENSE).
