<script lang="ts">
  import { formatOffset, toListingRows } from '../../lib/utils/listing';

  interface Props {
    text: string;
    label: string;
    width?: number;
  }

  let { text, label, width = 76 }: Props = $props();

  const rows = $derived(toListingRows(text, width));
</script>

<!-- A scrollable region has to be reachable by keyboard, so this static
     container takes a tabindex on purpose (WCAG 2.1.1). The offsets are a
     visual gutter only, so they stay out of the accessibility tree. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="listing" role="region" aria-label={label} tabindex="0">
  {#each rows as row (row.offset)}
    <div class="listing-row">
      <span class="listing-offset" aria-hidden="true">{formatOffset(row.offset)}</span>
      <span class="listing-text">{row.chunk}</span>
    </div>
  {/each}
</div>
