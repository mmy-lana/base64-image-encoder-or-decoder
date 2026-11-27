<script lang="ts">
  import Header from './components/layout/Header.svelte';
  import Footer from './components/layout/Footer.svelte';
  import EncoderForm from './features/encoder/components/EncoderForm.svelte';
  import DecoderForm from './features/decoder/components/DecoderForm.svelte';

  // Toggle tab state standard reactive variable
  let activeTab = $state<'encode' | 'decode'>('encode');
</script>

<Header />

<main class="max-w-6xl mx-auto px-4 py-8 md:py-12 flex-1">
  <!-- Interactive Headline -->
  <div class="text-center max-w-2xl mx-auto mb-10 space-y-3">
    <h2 class="text-2xl md:text-4xl font-extrabold tracking-tight text-white bg-clip-text">
      Secure Client-Side Image Converter
    </h2>
    <p class="text-sm text-neutral-400">
      Transform images into highly transportable Base64 strings, or reconstruct standard image formats from textual signatures instantly. No uploads required.
    </p>
  </div>

  <!-- Tab Switcher Navigation -->
  <div class="flex justify-center mb-8">
    <div class="bg-neutral-900 p-1 rounded-xl border border-neutral-800/80 inline-flex gap-1">
      <button
        onclick={() => activeTab = 'encode'}
        aria-pressed={activeTab === 'encode'}
        class="px-5 py-2 text-xs md:text-sm font-semibold rounded-lg transition-all duration-200 
          {activeTab === 'encode' ? 'bg-indigo-600 text-white shadow-md' : 'text-neutral-400 hover:text-neutral-200'}"
      >
        Image to Base64 (Encoder)
      </button>
      <button
        onclick={() => activeTab = 'decode'}
        aria-pressed={activeTab === 'decode'}
        class="px-5 py-2 text-xs md:text-sm font-semibold rounded-lg transition-all duration-200 
          {activeTab === 'decode' ? 'bg-indigo-600 text-white shadow-md' : 'text-neutral-400 hover:text-neutral-200'}"
      >
        Base64 to Image (Decoder)
      </button>
    </div>
  </div>

  <!-- Dynamic Content View Rendering -->
  <section class="min-h-[400px]">
    {#if activeTab === 'encode'}
      <EncoderForm />
    {:else}
      <DecoderForm />
    {/if}
  </section>
</main>

<Footer />