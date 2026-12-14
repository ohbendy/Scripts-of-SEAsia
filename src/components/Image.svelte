<script>
  let { src, alt = "" } = $props();

  let loaded = $state(false);
  let isVertical = $state(false);

  // Re-runs when src changes: rows are reused in place when the list is
  // filtered or sorted, so this cannot be a one-shot onMount.
  $effect(() => {
    const img = document.createElement("img");
    let stale = false;

    img.onload = () => {
      if (stale) return;
      isVertical = img.width / img.height < 1;
      loaded = true;
    };
    img.onerror = () => {
      if (!stale) loaded = false;
    };
    img.src = src;

    return () => {
      stale = true;
      loaded = false;
    };
  });
</script>

{#if loaded}
  {#if isVertical}
    <figure class="is-vertical">
      <img class="has-filter" {src} {alt} />
    </figure>
  {:else}
    <img class="has-filter" {src} {alt} />
  {/if}
{/if}
