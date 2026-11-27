<script lang="ts">
  import Card from '../../../components/ui/card/Card.svelte';
  import Button from '../../../components/ui/button/Button.svelte';
  import { fileToBase64, type EncodeResult } from '../services/encode';
  import { formatBytes } from '../../../lib/utils/file';

  let isDragging = $state(false);
  let result = $state<EncodeResult | null>(null);
  let copied = $state(false);
  let error = $state<string | null>(null);
  let copyError = $state(false);

  // UI-001: no fabricated prefill — the form starts from its empty state.

   async function handleFile(file: File) {
    if (file.size > 10 * 1024 * 1024) {
      error = 'File exceeds the 10 MB limit. Please choose a smaller image.';
      return;
    }
    if (!file.type.startsWith('image/')) {
      error = "Unsupported file type. Please upload an image.";
      return;
    }
    error = null;
    try {
      result = await fileToBase64(file);
    } catch (e) {
      error = "Error parsing file context.";
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    isDragging = false;
    if (e.dataTransfer?.files?.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  }

  function onFileSelect(e: Event) {
    const target = e.target as HTMLInputElement;
    if (target.files?.length) {
      handleFile(target.files[0]);
    }
  }

  async function copyToClipboard(text: string) {
    copyError = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      // UI-002: report the failure instead of dying silently.
      copyError = true;
    }
  }

  function downloadText(text: string, filename: string) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

  <div class="space-y-6">
    <!-- Interactive Emphasized Drag and Drop Container -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="relative group cursor-pointer border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-indigo-400
        {isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-[0.99]' : 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 hover:bg-neutral-900/60'}"
      ondragover={(e) => { e.preventDefault(); isDragging = true; }}
      ondragleave={() => isDragging = false}
      ondrop={handleDrop}
    >
      <input
      id="file-input"
      type="file"
      accept="image/*"
      aria-label="Upload image file"
      class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      onchange={onFileSelect}
    />
    <div class="space-y-4">
      <div class="mx-auto w-16 h-16 rounded-2xl bg-neutral-900 flex items-center justify-center border border-neutral-800 shadow-md group-hover:scale-110 transition-transform duration-300">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <div>
        <p class="text-neutral-200 font-semibold text-lg">Drag & drop your image file here</p>
        <p class="text-neutral-400 text-xs mt-1">Accepts PNG, JPG, WEBP, GIF, SVG (Max 10MB)</p>
      </div>
      <label
        for="file-input"
        class="inline-flex items-center px-3 py-1.5 text-xs rounded-lg font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700/60 cursor-pointer"
      >
        Or Browse Storage
      </label>
    </div>
  </div>

  {#if error}
    <div class="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm">{error}</div>
  {/if}

  <!-- Output Layout Grid -->
  {#if result}
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Metadata and Original Preview Card -->
      <Card class="lg:col-span-4 flex flex-col justify-between h-full space-y-6">
        <div>
          <h3 class="text-neutral-400 font-semibold text-xs tracking-wider uppercase mb-3">Loaded Image</h3>
          <div class="rounded-lg overflow-hidden bg-neutral-950 aspect-square flex items-center justify-center p-4 border border-neutral-800">
            <img src={result.base64WithPrefix} alt="Payload preview" class="max-h-full max-w-full object-contain shadow-lg" />
          </div>
        </div>

        <div class="bg-neutral-950/60 rounded-xl p-4 border border-neutral-800 space-y-2">
          <div class="flex justify-between text-xs"><span class="text-neutral-400">Name:</span> <span class="font-medium text-neutral-300 truncate max-w-[160px]">{result.metadata.name}</span></div>
          <div class="flex justify-between text-xs"><span class="text-neutral-400">Dimensions:</span> <span class="font-medium text-neutral-300">{result.metadata.width} × {result.metadata.height} px</span></div>
          <div class="flex justify-between text-xs"><span class="text-neutral-400">File Type:</span> <span class="font-medium text-neutral-300">{result.metadata.type}</span></div>
          <div class="flex justify-between text-xs"><span class="text-neutral-400">Original Size:</span> <span class="font-medium text-indigo-400">{formatBytes(result.metadata.size)}</span></div>
        </div>
      </Card>

      <!-- Raw & Formatted Output Processing -->
      <Card class="lg:col-span-8 flex flex-col space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-neutral-400 font-semibold text-xs tracking-wider uppercase">Generated Base64 Output</h3>
          <div class="flex gap-2">
            <Button size="sm" variant="secondary" onclick={() => downloadText(result!.base64WithPrefix, `${result!.metadata.name.split('.')[0]}_base64.txt`)}>
              Download Text
            </Button>
            <Button size="sm" variant={copied ? "primary" : "secondary"} onclick={() => copyToClipboard(result!.base64WithPrefix)}>
              {copied ? 'Copied ✓' : 'Copy Full URI'}
            </Button>
          </div>
          {#if copyError}
            <p role="alert" class="mt-2 text-xs text-red-400">
              Copy failed — select the text manually and copy it.
            </p>
          {/if}
        </div>

        <div class="flex-1 flex flex-col space-y-3">
          <div>
            <p id="data-uri-label" class="block text-xs text-neutral-400 mb-1">Standard Data URI (ready for &lt;img src="..."&gt;)</p>
            <div role="group" aria-labelledby="data-uri-label" class="relative bg-neutral-950 rounded-lg p-3 border border-neutral-800 font-mono text-xs overflow-x-auto break-all h-24 select-all">
              {result.base64WithPrefix}
            </div>
          </div>

          <div>
            <p id="raw-string-label" class="block text-xs text-neutral-400 mb-1">Raw Base64 Code Segment</p>
            <div role="group" aria-labelledby="raw-string-label" class="relative bg-neutral-950 rounded-lg p-3 border border-neutral-800 font-mono text-xs overflow-x-auto break-all h-24 select-all">
              {result.base64Raw}
            </div>
          </div>
        </div>
      </Card>
    </div>
  {/if}
</div>