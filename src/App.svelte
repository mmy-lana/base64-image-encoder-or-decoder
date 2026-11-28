<script lang="ts">
  import Header from './components/layout/Header.svelte';
  import Footer from './components/layout/Footer.svelte';
  import Segmented from './components/ui/Segmented.svelte';
  import EncoderForm from './features/encoder/components/EncoderForm.svelte';
  import DecoderForm from './features/decoder/components/DecoderForm.svelte';

  type Mode = 'encode' | 'decode';

  const MODES = [
    { value: 'encode', label: 'Image → Base64' },
    { value: 'decode', label: 'Base64 → image' },
  ];

  const NOTES = {
    encode: 'The image is read in memory. Nothing is uploaded, so nothing leaves this tab.',
    decode: 'The payload is decoded in memory. No request is made for the image it holds.',
  };

  let mode = $state<Mode>('encode');
</script>

<div class="page">
  <a class="skip-link" href="#worksheet">Skip to the worksheet</a>

  <Header />

  <main id="worksheet" class="measure flex-1 pt-8 pb-16 md:pt-12">
    <h1 class="hero-title max-w-[24ch]">
      Images and <strong>Base64 text</strong>, converted without an upload.
    </h1>
    <p class="prose mt-3 max-w-[62ch]">
      Drop an image to get its data URI, or paste a payload to get the image back.
      The file is read with <span class="mono">FileReader</span> and rendered by your
      own browser — nothing is sent anywhere.
    </p>

    <div class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
      <Segmented
        options={MODES}
        value={mode}
        label="Conversion direction"
        onchange={(next) => (mode = next as Mode)}
      />
      <p class="fine max-w-[40ch]">{NOTES[mode]}</p>
    </div>

    <section class="mt-6" aria-label={mode === 'encode' ? 'Encode worksheet' : 'Decode worksheet'}>
      {#if mode === 'encode'}
        <EncoderForm />
      {:else}
        <DecoderForm />
      {/if}
    </section>
  </main>

  <Footer />
</div>
