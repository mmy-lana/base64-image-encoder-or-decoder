<script lang="ts">
  import Card from '../../../components/ui/card/Card.svelte';
  import Button from '../../../components/ui/button/Button.svelte';
  import { fileToBase64, type EncodeResult } from '../services/encode';
  import { formatBytes } from '../../../lib/utils/file';

  let isDragging = $state(false);
  let result = $state<EncodeResult | null>(null);
  let copied = $state(false);
  let error = $state<string | null>(null);

  // Setup sample mock data for immediate initialization
  $effect(() => {
    // 1x1 Transparent PNG Mock
    const mockBase64 = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzYzNjZmMSIgcng9IjE2Ii8+PC9zdmc+";
    result = {
      base64WithPrefix: mockBase64,
      base64Raw: "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzYzNjZmMSIgcng9IjE2Ii8+PC9zdmc+",
      metadata: {
        name: "vector_placeholder.svg",
        size: 119,
        type: "image/svg+xml",
        width: 100,
        height: 100
      }
    };
  });

   async function handleFile(file: File) {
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

  function onDrop(e: DragEvent) {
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
    await navigator.clipboard.writeText(text);
    copied = true;
    setTimeout(() => (copied = false), 2000);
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
      class="relative group cursor-pointer border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300
        {isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-[0.99]' : 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 hover:bg-neutral-900/60'}"
      ondragover={(e) => { e.preventDefault(); isDragging = true; }}
      ondragleave={() => isDragging = false}
      ondrop={handleDrop}
    >
      <input
      type="file"
      accept="image/*"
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
        <p class="text-neutral-400 text-xs mt-1">Accepts PNG, JPG, WEBP, GIF, SVG (Max recommended: 10MB)</p>
      </div>
      <Button variant="secondary" size="sm" class="pointer-events-none">Or Browse Storage</Button>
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
          <div class="flex justify-between text-xs"><span class="text-neutral-500">Name:</span> <span class="font-medium text-neutral-300 truncate max-w-[160px]">{result.metadata.name}</span></div>
          <div class="flex justify-between text-xs"><span class="text-neutral-500">Dimensions:</span> <span class="font-medium text-neutral-300">{result.metadata.width} × {result.metadata.height} px</span></div>
          <div class="flex justify-between text-xs"><span class="text-neutral-500">File Type:</span> <span class="font-medium text-neutral-300">{result.metadata.type}</span></div>
          <div class="flex justify-between text-xs"><span class="text-neutral-500">Original Size:</span> <span class="font-medium text-indigo-400">{formatBytes(result.metadata.size)}</span></div>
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
        </div>

        <div class="flex-1 flex flex-col space-y-3">
          <div>
            <label for="data-uri" class="block text-xs text-neutral-500 mb-1">Standard Data URI (ready for &lt;img src="..."&gt;)</label>
            <div class="relative bg-neutral-950 rounded-lg p-3 border border-neutral-800 font-mono text-xs overflow-x-auto break-all h-24 select-all">
              {result.base64WithPrefix}
            </div>
          </div>

          <div>
            <label for="raw-string" class="block text-xs text-neutral-500 mb-1">Raw Base64 Code Segment</label>
            <div class="relative bg-neutral-950 rounded-lg p-3 border border-neutral-800 font-mono text-xs overflow-x-auto break-all h-24 select-all">
              {result.base64Raw}
            </div>
          </div>
        </div>
      </Card>
    </div>
  {/if}
</div>