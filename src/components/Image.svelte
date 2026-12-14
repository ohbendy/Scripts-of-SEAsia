<script>
  let { src, alt = "" } = $props();

  let img = $state();
  let vertical = $state(false);

  const measure = () => (vertical = img.naturalHeight > img.naturalWidth);

  // Covers the two cases `onload` misses: an image already complete before
  // hydration attaches the handler, and a row reused for a different sample.
  $effect(() => {
    src;
    vertical = !!img?.complete && img.naturalWidth > 0 && img.naturalHeight > img.naturalWidth;
  });
</script>

<div class:is-vertical={vertical}>
  <img
    bind:this={img}
    onload={measure}
    class="has-filter"
    loading="lazy"
    decoding="async"
    {src}
    {alt}
  />
</div>
