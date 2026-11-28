<script lang="ts">
  import SpecRows from '../../../components/ui/SpecRows.svelte';
  import { base64ToImageInfo, type DecodeResult } from '../services/decode';
  import { formatBytes } from '../../../lib/utils/file';

  let rawInput = $state('');
  let failedUri = $state<string | null>(null);

  const parsed = $derived.by((): { result: DecodeResult | null; error: string | null } => {
    const trimmed = rawInput.trim();
    if (trimmed === '') return { result: null, error: null };
    try {
      return { result: base64ToImageInfo(trimmed), error: null };
    } catch {
      return {
        result: null,
        error: 'That is not valid Base64. Check for characters outside A–Z, a–z, 0–9, + and /, '
          + 'or a data: prefix that is missing its media type.',
      };
    }
  });

  const result = $derived(parsed.result);
  const renderError = $derived(result !== null && failedUri === result.imageUri);
  const payloadChars = $derived(rawInput.replace(/\s+/g, '').length);
  const unrecognised = $derived(result !== null && result.type === 'unknown');

  const rows = $derived(
    result === null
      ? []
      : [
          { key: 'Media type', value: result.type, accent: unrecognised },
          { key: 'Decoded bytes', value: formatBytes(result.sizeEstimate) },
          { key: 'Payload characters', value: String(payloadChars) },
        ],
  );

  function clearInput() {
    rawInput = '';
    failedUri = null;
  }

  function download() {
    if (result === null) return;
    const extension = result.type.split('/')[1]?.split('+')[0] || 'bin';
    const anchor = document.createElement('a');
    anchor.href = result.imageUri;
    anchor.download = `decoded.${extension}`;
    anchor.click();
  }
</script>

<section class="sheet" aria-labelledby="payload-heading">
  <div class="sheet-head">
    <h2 class="sheet-title" id="payload-heading">
      <span class="sheet-index" aria-hidden="true">01</span>
      Base64 payload
    </h2>
    <div class="sheet-actions">
      {#if rawInput !== ''}
        <button type="button" class="btn btn-quiet" onclick={clearInput}>Clear</button>
      {/if}
    </div>
  </div>

  <div class="sheet-body">
    <label class="label panel-label" for="payload">Paste the payload</label>
    <textarea
      id="payload"
      class="field"
      rows="8"
      bind:value={rawInput}
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      placeholder="data:image/png;base64,iVBORw0KGgo…"
      aria-describedby="payload-note"
    ></textarea>

    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <p class="fine" id="payload-note">
        A full data URI or a bare payload both work. Whitespace and line breaks are ignored.
      </p>
      <p class="fine mono">{payloadChars} chars</p>
    </div>

    {#if parsed.error}
      <p class="notice notice-alert" role="alert">
        <span class="notice-mark" aria-hidden="true">!</span>
        <span>{parsed.error}</span>
      </p>
    {/if}
  </div>
</section>

{#if result}
  <section class="sheet" aria-labelledby="decoded-heading">
    <div class="sheet-head">
      <h2 class="sheet-title" id="decoded-heading">
        <span class="sheet-index" aria-hidden="true">02</span>
        Recovered image
      </h2>
      <div class="sheet-actions">
        <button type="button" class="btn" onclick={download} disabled={renderError || unrecognised}>
          Download image
        </button>
      </div>
    </div>

    <div class="sheet-body">
      {#if unrecognised}
        <p class="notice notice-caution">
          <span class="notice-mark" aria-hidden="true">?</span>
          <span>
            The bytes decode, but their signature is not one this tool recognises, so the
            browser may not be able to draw them. The media type is reported as
            <span class="mono">unknown</span> rather than guessed.
          </span>
        </p>
      {/if}

      {#if renderError}
        <p class="notice notice-alert">
          <span class="notice-mark" aria-hidden="true">!</span>
          <span>These bytes decode as an image file but this browser cannot render them.</span>
        </p>
      {/if}

      <div class="split">
        <div>
          <p class="label panel-label">Read from the payload</p>
          <SpecRows rows={rows} />
        </div>

        <div>
          <p class="label panel-label">Preview</p>
          <div class="preview">
              {#if !renderError}
              <img
                src={result.imageUri}
                alt="Decoded from the pasted payload"
                onerror={() => (failedUri = result!.imageUri)}
              />
            {:else}
              <p class="fine">Not renderable here</p>
            {/if}
          </div>
        </div>
      </div>
    </div>
  </section>
{/if}
