<script>
  let { sortState = { field: "", order: 0 }, field } = $props();
  const active = $derived(sortState.field === field);
</script>

<span class="sort-icon" class:active aria-hidden="true">
  {active && sortState.order === 2 ? "▼" : "▲"}
</span>
