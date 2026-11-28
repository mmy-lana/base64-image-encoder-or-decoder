<script lang="ts">
  import Listing from '../../../components/ui/Listing.svelte';
  import SpecRows from '../../../components/ui/SpecRows.svelte';
  import { fileToBase64, type EncodeResult } from '../services/encode';
  import { formatBytes } from '../../../lib/utils/file';
  import { formatCount } from '../../../lib/utils/size';
  import { sizeDelta } from '../../../lib/utils/size';

  let result = $state<EncodeResult | null>(null);
  let error = $state<string | null>(null);
  let dragging = $state(false);
  let copied = $state<'uri' | 'raw' | null>(null);
  let copyError = $state(false);

  const delta = $derived(
    result === null ? null : sizeDelta(result.metadata.size, result.base64WithPrefix.length),
  );

  const sourceRows = $derived(
    result === null
      ? []
      : [
          { key: 'File', value: result.metadata.name },
          { key: 'Media type', value: result.metadata.type || 'unknown' },
          {
            key: 'Dimensions',
            value: `${result.metadata.width} × ${result.metadata.height} px`,
            accent: false,
          },
          { key: 'Binary size', value: formatBytes(result.metadata.size) },
        ],
  );

  const outputRows = $derived(
    result === null || delta === null
      ? []
      : [
          { key: 'Prefix', value: result.base64WithPrefix.slice(0, result.base64WithPrefix.indexOf(',')) },
          { key: 'Characters', value: String(result.base64WithPrefix.length) },
          { key: 'Text size', value: formatBytes(delta.encoded) },
          { key: 'Growth', value: `+${delta.overheadPercent}%`, accent: true },
        ],
  );

  async function handleFile(file: File) {
    if (file.size > 10 * 1024 * 1024) {
      error = 'That file is larger than the 10 MB limit. Pick a smaller image.';
      result = null;
      return;
    }
    if (!file.type.startsWith('image/')) {
      error = 'That file is not an image. Choose a PNG, JPEG, GIF, WebP or SVG.';
      result = null;
      return;
    }

    error = null;
    try {
      result = await fileToBase64(file);
    } catch {
      error = 'The image could not be read. It may be corrupt — try another file.';
      result = null;
    }
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    dragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) void handleFile(file);
  }

  function handleSelect(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (file) void handleFile(file);
    input.value = '';
  }

  function clearAll() {
    result = null;
    error = null;
    copied = null;
    copyError = false;
  }

  async function copy(text: string, which: 'uri' | 'raw') {
    copyError = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = which;
      setTimeout(() => {
        if (copied === which) copied = null;
      }, 2400);
    } catch {
      // UI-002: report the failure instead of dying silently.
      copied = null;
      copyError = true;
    }
  }

  function download() {
    if (result === null) return;
    const blob = new Blob([result.base64WithPrefix], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${result.metadata.name.replace(/\.[^.]+$/, '') || 'image'}.base64.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
</script>

<section class="sheet" aria-labelledby="source-heading">
  <div class="sheet-head">
    <h2 class="sheet-title" id="source-heading">
      <span class="sheet-index" aria-hidden="true">01</span>
      Source image
    </h2>
    <div class="sheet-actions">
      {#if result}
        <button type="button" class="btn btn-quiet" onclick={clearAll}>Clear</button>
      {/if}
    </div>
  </div>

  <div class="sheet-body">
    <div class="split">
      <div>
        <input
          id="image-file"
          class="sr-only file-input"
          type="file"
          accept="image/*"
          aria-describedby="image-file-note"
          onchange={handleSelect}
        />
        <p class="label panel-label">Drop target</p>
        <div class="plate">
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <label
            for="image-file"
            class="dropzone"
            class:is-dragging={dragging}
            ondragover={(event) => {
              event.preventDefault();
              dragging = true;
            }}
            ondragleave={() => (dragging = false)}
            ondrop={handleDrop}
          >
            <span class="dropzone-copy">Drag &amp; drop your image file here</span>
            <span class="dropzone-note" id="image-file-note">
              PNG · JPEG · GIF · WebP · SVG — up to 10 MB
            </span>
            <span class="dropzone-action">Choose a file</span>
          </label>
        </div>

        {#if error}
          <p class="notice notice-alert mt-3" role="alert">
            <span class="notice-mark" aria-hidden="true">!</span>
            <span>{error}</span>
          </p>
        {/if}

        {#if result}
          <p class="label panel-label mt-5">Read from the file</p>
          <SpecRows rows={sourceRows} />
        {/if}
      </div>

      <div>
        <p class="label panel-label">Preview</p>
        <div class="preview">
          {#if result}
            <img src={result.base64WithPrefix} alt="Selected source file" />
          {:else}
            <p class="fine text-center">
              Nothing loaded yet.<br />
              The file you pick appears here, drawn from the same data URI the encoder produces.
            </p>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

{#if result && delta}
  <section class="sheet" aria-labelledby="encoded-heading">
    <div class="sheet-head">
      <h2 class="sheet-title" id="encoded-heading">
        <span class="sheet-index" aria-hidden="true">02</span>
        Encoded text
      </h2>
      <div class="sheet-actions">
        <button type="button" class="btn" onclick={download}>Download .txt</button>
        <button
          type="button"
          class="btn btn-primary"
          onclick={() => copy(result!.base64WithPrefix, 'uri')}
        >
          {copied === 'uri' ? 'Copied' : 'Copy data URI'}
        </button>
      </div>
    </div>

    <div class="sheet-body">
      {#if copied === 'uri'}
        <p class="notice notice-confirm" role="status">
          <span class="notice-mark" aria-hidden="true">✓</span>
          <span>The full data URI is on your clipboard.</span>
        </p>
      {:else if copied === 'raw'}
        <p class="notice notice-confirm" role="status">
          <span class="notice-mark" aria-hidden="true">✓</span>
          <span>The bare base64 payload is on your clipboard.</span>
        </p>
      {/if}

      {#if copyError}
        <p class="notice notice-alert" role="alert">
          <span class="notice-mark" aria-hidden="true">!</span>
          <span>Copying was blocked by the browser. Select the text below and copy it by hand.</span>
        </p>
      {/if}

      <div class="split">
        <div>
          <p class="label panel-label">Size against the original</p>
          <div class="meter">
            <div class="meter-track" aria-hidden="true">
              <span class="meter-binary" style="width: {delta.binaryShare * 100}%"></span>
              <span class="meter-encoded" style="width: {(1 - delta.binaryShare) * 100}%"></span>
            </div>
            <div class="meter-legend">
              <span class="legend-key">
                <span class="legend-swatch is-binary" aria-hidden="true"></span>
                binary {formatBytes(delta.binary)}
              </span>
              <span class="legend-key">
                <span class="legend-swatch is-encoded" aria-hidden="true"></span>
                base64 {formatBytes(delta.encoded)} (+{delta.overheadPercent}%)
              </span>
            </div>
          </div>
        </div>

        <div>
          <p class="label panel-label">Measured output</p>
          <SpecRows rows={outputRows} />
        </div>
      </div>

      <div>
        <div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <p class="label">
            Data URI
            <span class="mono listing-count">{formatCount(result.base64WithPrefix.length)} characters</span>
          </p>
          <button
            type="button"
            class="btn btn-quiet"
            onclick={() => copy(result!.base64Raw, 'raw')}
          >
            Copy raw base64
          </button>
        </div>
        <Listing text={result.base64WithPrefix} label="Data URI, numbered by character offset" />
      </div>

      <div>
        <p class="label mb-2">
          Bare base64
          <span class="mono listing-count">{formatCount(result.base64Raw.length)} characters</span>
        </p>
        <Listing
          text={result.base64Raw}
          label="Bare base64 payload, numbered by character offset"
        />
      </div>
    </div>
  </section>
{/if}
