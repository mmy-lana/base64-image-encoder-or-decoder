<script lang="ts">
  import Card from '../../../components/ui/card/Card.svelte';
  import Button from '../../../components/ui/button/Button.svelte';
  import { base64ToImageInfo, type DecodeResult } from '../services/decode';
  import { formatBytes } from '../../../lib/utils/file';

  let rawInput = $state('');
  let result = $state<DecodeResult | null>(null);
  let error = $state<string | null>(null);

  // Instantly process when user inputs data
  $effect(() => {
    if (rawInput.trim() === '') {
      result = null;
      error = null;
      return;
    }
    
    try {
      result = base64ToImageInfo(rawInput);
      error = null;
    } catch (err) {
      error = "Invalid string sequence. Ensure formatting complies with standard Base64 encoding specifications.";
      result = null;
    }
  });

  // Setup sample mock data for immediate layout presentation
  $effect(() => {
    rawInput = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYRxVOKpoAAB56A/3y824HAAAAABJRU5ErkJggg==";
  });

  function downloadImage() {
    if (!result) return;
    const extension = result.type.split('/')[1] || 'png';
    const a = document.createElement('a');
    a.href = result.imageUri;
    a.download = `decoded_output.${extension}`;
    a.click();
  }

  function clearInput() {
    rawInput = '';
    result = null;
    error = null;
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

    {#if error}
      <div class="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs">{error}</div>
    {/if}
  </Card>

  <!-- Right Side: Rendering Visualization Area -->
  <Card class="lg:col-span-5 flex flex-col justify-between space-y-6">
    <div class="space-y-4">
      <h3 class="text-neutral-400 font-semibold text-xs tracking-wider uppercase">Reconstructed Output Preview</h3>
      
      <div class="rounded-xl overflow-hidden bg-neutral-950 aspect-square flex items-center justify-center p-6 border border-neutral-800 relative group">
        {#if result}
          <img
            src={result.imageUri}
            alt="Decoded layout source"
            class="max-h-full max-w-full object-contain shadow-2xl transition-transform duration-300 group-hover:scale-[1.03]"
            onerror={() => error = "Malformed URI or corrupt stream data rendering."}
          />
        {:else}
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

        <Button variant="primary" class="w-full" onclick={downloadImage}>
          Download Reconstructed Image
        </Button>
      </div>
    {/if}
  </Card>
</div>