<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    class?: string;
    children?: Snippet;
  }

  let { class: className = '', children }: Props = $props();
</script>

<div class="bg-neutral-900 border border-neutral-800/80 rounded-xl p-6 shadow-xl shadow-black/30 {className}">
  {#if children}
    {@render children()}
  {/if}
</div>