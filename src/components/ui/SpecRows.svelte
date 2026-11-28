<script lang="ts">
  interface Row {
    key: string;
    value: string;
    accent?: boolean;
  }

  interface Props {
    rows: Row[];
  }

  let { rows }: Props = $props();
</script>

<dl class="spec">
  {#each rows as row (row.key)}
    <div class="spec-row">
      <dt class="spec-key">{row.key}</dt>
      <dd class="spec-value" class:is-accent={row.accent}>{row.value}</dd>
    </div>
  {/each}
</dl>
