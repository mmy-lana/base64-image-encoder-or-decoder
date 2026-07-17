<script lang="ts">
  import Card from '../../../components/ui/card/Card.svelte';
  import Button from '../../../components/ui/button/Button.svelte';
  import { base64ToImageInfo, type DecodeResult } from '../services/decode';
  import { formatBytes } from '../../../lib/utils/file';

  let rawInput = $state('');
  let result = $state<DecodeResult | null>(null);
  let validationError = $state<string | null>(null);
  let imageRenderError = $state<boolean>(false);

  // Instantly process when user inputs data
  $effect(() => {
    const trimmed = rawInput.trim();
    if (trimmed === '') {
      result = null;
      validationError = null;
      imageRenderError = false;
      return;
    }
    
    try {
      result = base64ToImageInfo(trimmed);
      validationError = null;
      imageRenderError = false; // Reset render status on new input
    } catch (err) {
      validationError = "Invalid string sequence. Ensure formatting complies with standard Base64 encoding specifications.";
      result = null;
    }
  });

  // Setup sample mock data: Indigo Rounded Card (Base64 SVG)
  $effect(() => {
    rawInput = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzYzNjZmMSIgcng9IjE2Ii8+PC9zdmc+";
  });

  function downloadImage() {
    if (!result) return;
    const extension = result.type.split('/')[1]?.split('+')[0] || 'png';
    const a = document.createElement('a');
    a.href = result.imageUri;
    a.download = `decoded_output.${extension}`;
    a.click();
  }

  function clearInput() {
    rawInput = '';
    result = null;
    validationError = null;
    imageRenderError = false;
  }
</script>

<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
  <!-- Left Side: Code Input Area -->
  <Card class="lg:col-span-7 flex flex-col space-y-4">
    <div class="flex justify-between items-center">
      <div class="space-y-0.5">
        <h3 class="text-neutral-200 font-bold text-sm">Base64 Code Input</h3>
        <p class="text-neutral-500 text-xs">Supports raw sequences or full prefixed Data-URIs</p>
      </div>
      {#if rawInput}
        <Button variant="ghost" size="sm" onclick={clearInput}>Clear Payload</Button>
      {/if}
    </div>

    <div class="flex-1 relative">
      <textarea
        bind:value={rawInput}
        placeholder="Paste your base64 raw code or image URI string here..."
        class="w-full h-80 bg-neutral-950 text-neutral-300 font-mono text-xs rounded-xl p-4 border border-neutral-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 resize-none placeholder:text-neutral-700"
      ></textarea>
    </div>

    {#if validationError}
      <div class="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs">{validationError}</div>
    {/if}
  </Card>

  <!-- Right Side: Rendering Visualization Area -->
  <Card class="lg:col-span-5 flex flex-col justify-between space-y-6">
    <div class="space-y-4">
      <h3 class="text-neutral-400 font-semibold text-xs tracking-wider uppercase">Reconstructed Output Preview</h3>
      
      <div class="rounded-xl overflow-hidden bg-neutral-950 aspect-square flex items-center justify-center p-6 border border-neutral-800 relative group">
        {#if result && !imageRenderError}
          <img
            src={result.imageUri}
            alt="Decoded layout source"
            class="max-h-full max-w-full object-contain shadow-2xl transition-transform duration-300 group-hover:scale-[1.03]"
            onerror={() => imageRenderError = true}
          />
        {:else if imageRenderError}
          <!-- Render Error Placeholder -->
          <div class="text-center space-y-3 px-4">
            <div class="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto text-rose-500">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-neutral-300">Corrupt Stream Detected</p>
              <p class="text-xs text-neutral-500 mt-1">The text is decoded but the browser failed to render it as a visual image.</p>
            </div>
          </div>
        {:else}
          <!-- Default Awaiting State -->
          <div class="text-center space-y-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 text-neutral-800 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <p class="text-xs text-neutral-600">Awaiting visual base64 feed inputs</p>
          </div>
        {/if}
      </div>
    </div>

    {#if result}
      <div class="space-y-4">
        <div class="bg-neutral-950/60 rounded-xl p-4 border border-neutral-800 space-y-2">
          <div class="flex justify-between text-xs"><span class="text-neutral-500">MIME Type:</span> <span class="font-medium text-neutral-300">{result.type}</span></div>
          <div class="flex justify-between text-xs"><span class="text-neutral-500">Estimated Raw Weight:</span> <span class="font-medium text-indigo-400">{formatBytes(result.sizeEstimate)}</span></div>
        </div>

        <Button variant="primary" class="w-full" disabled={imageRenderError} onclick={downloadImage}>
          Download Reconstructed Image
        </Button>
      </div>
    {/if}
  </Card>
</div>