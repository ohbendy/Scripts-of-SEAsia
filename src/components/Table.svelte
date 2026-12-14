<script>
  import data from "../data.json";
  import Fuse from "fuse.js";
  import Image from "./Image.svelte";
  import config from "../site.config";
  import SortingOrderIcon from "./SortingOrderIcon.svelte";
  import { flat, bucket, sortKey, renderTextWithLink } from "../lib/table-data.js";

  const rows = data.map((r) => ({ ...r, bucket: bucket(r.status) }));

  const fuse = new Fuse(rows, {
    keys: [{ name: "script", weight: 2 }, "orthography", "languages", "location", "status", "note"],
    shouldSort: false,
    threshold: 0.12,
    ignoreLocation: true,
  });

  let searchQuery = $state(
    typeof location === "undefined" ? "" : (new URLSearchParams(location.search).get("q") ?? "")
  );
  let statusFilter = $state("all");
  let sortState = $state({ field: "", order: 0 });
  let searchInput;
  let zoom = $state(null);
  let zoomDialog;

  const filteredData = $derived.by(() => {
    let out = searchQuery.trim() ? fuse.search(searchQuery).map((r) => r.item) : rows;
    if (statusFilter !== "all") out = out.filter((r) => r.bucket === statusFilter);
    if (sortState.field) {
      const f = sortState.field;
      out = out.toSorted((a, b) =>
        sortKey(a, f).localeCompare(sortKey(b, f), undefined, { numeric: true })
      );
      if (sortState.order === 2) out.reverse();
    }
    return out;
  });

  const statistics = {
    scripts: new Set(data.map((r) => r.script)).size,
    orthographies: data.length,
  };

  $effect(() => {
    const url = new URL(location.href);
    searchQuery ? url.searchParams.set("q", searchQuery) : url.searchParams.delete("q");
    history.replaceState(null, "", url);
  });

  function performSort(field) {
    const order = sortState.field === field ? (sortState.order + 1) % 3 : 1;
    sortState = { field: order === 0 ? "" : field, order };
  }

  function onKeydown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput?.focus();
    }
    if (event.key === "Escape" && document.activeElement === searchInput) {
      if (searchQuery === "") searchInput.blur();
      searchQuery = "";
    }
  }

  /** Delegated: any script sample opens full size, on touch as well as hover. */
  function onTableClick(event) {
    const img = event.target.closest("img");
    if (!img) return;
    zoom = { src: img.src, alt: img.alt };
    zoomDialog.showModal();
  }

  // Width is a share of the table; the table's own min/max width in `ch`
  // turns each share into a min/max column width. Shares total 100.
  const columns = [
    { field: "script", label: "Script", width: "9%" },
    { field: "orthography", label: "Orthography", width: "12%" },
    { field: "languages", label: "Languages", width: "17%" },
    { field: "location", label: "Location", width: "11%" },
    { field: null, label: "Image", width: "16%" },
    { field: "status", label: "Unicode Status", width: "13%" },
    { field: "links", label: "Links", width: "8%" },
    { field: null, label: "Notes", width: "14%" },
  ];
</script>

<svelte:window onkeydown={onKeydown} />

<section class="table-controls sticky z-30 flex flex-wrap items-center gap-x-4 gap-y-2">
  <label class="font-semibold" for="search-input">Search:</label>
  <input
    bind:value={searchQuery}
    bind:this={searchInput}
    autocomplete="off"
    type="search"
    id="search-input"
    placeholder="(Cmd/Ctrl + K)"
    class="text-black bg-gray-50 border border-gray-500 rounded-md focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64 py-1 px-2"
  />

  <label class="font-semibold" for="status-filter">Unicode:</label>
  <select
    bind:value={statusFilter}
    id="status-filter"
    class="text-black bg-gray-50 border border-gray-500 rounded-md focus:ring-blue-500 focus:border-blue-500 py-1 px-2"
  >
    <option value="all">All</option>
    <option value="encoded">Encoded</option>
    <option value="partial">Not fully encoded</option>
    <option value="unknown">Status unknown</option>
  </select>

  <output class="text-sm text-gray-600" aria-live="polite">
    {filteredData.length} of {statistics.orthographies}
  </output>
</section>

<div class="table-panel mb-10">
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <table class="script-table bg-[#f8f8f8]" onclick={onTableClick}>
    <colgroup>
      {#each columns as { width }}
        <col style="width: {width}" />
      {/each}
    </colgroup>
    <thead>
      <tr>
        {#each columns as { field, label }}
          <th
            scope="col"
            aria-sort={sortState.field !== field
              ? "none"
              : sortState.order === 2
                ? "descending"
                : "ascending"}
          >
            {#if field}
              <button onclick={() => performSort(field)}>
                <span class="underline decoration-dotted">{label}</span>
                <SortingOrderIcon {sortState} {field} />
              </button>
            {:else}
              {label}
            {/if}
          </th>
        {/each}
      </tr>
    </thead>

    <tbody>
      {#each filteredData as item, index}
        {@const prev = filteredData[index - 1]}
        <tr class="group hover:bg-zinc-100">
          <th scope="row" data-label="Script" class="script-cell font-bold">
            {#if !prev || prev.script !== item.script}
              <span>{@html item.script}</span>
            {:else}
              <span class="select-none opacity-0 group-hover:opacity-30 max-lg:!opacity-100"
                >{@html item.script}</span
              >
            {/if}
          </th>
          <td data-label="Orthography" class="script-cell">
            {#if !prev || prev.orthography !== item.orthography || item.orthography === ""}
              <span>{@html item.orthography}</span>
            {:else}
              <span class="select-none opacity-0 group-hover:opacity-30 max-lg:!opacity-100"
                >{@html item.orthography}</span
              >
            {/if}
          </td>
          <td data-label="Languages">{@html item.languages}</td>
          <td data-label="Location">{@html item.location}</td>
          <td data-label="Image" class:is-empty={!item.image}>
            {#if item.image}
              <Image
                src={config.base + "/images/" + item.image}
                alt={item.script + " – " + item.orthography}
              />
            {/if}
          </td>
          <td data-label="Unicode Status" class:is-empty={!flat(item.status)}>
            {@html renderTextWithLink(item.status)}
          </td>
          <td data-label="Links" class="text-balance" class:is-empty={!flat(item.links)}>
            {@html renderTextWithLink(item.links)}
          </td>
          <td data-label="Notes" class:is-empty={!flat(item.note)}>
            {@html renderTextWithLink(item.note)}
          </td>
        </tr>
      {:else}
        <tr>
          <td colspan={columns.length} class="text-center py-10 text-gray-600">
            No orthographies match “{searchQuery}”.
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<dialog
  bind:this={zoomDialog}
  class="zoom-dialog backdrop:bg-black/60"
  onclick={() => zoomDialog.close()}
  onclose={() => (zoom = null)}
>
  {#if zoom}
    <img src={zoom.src} alt={zoom.alt} />
  {/if}
</dialog>

<p class="text-center text-sm text-gray-600 mt-12 mb-8">
  {statistics.scripts} scripts, {statistics.orthographies} orthographies currently listed.
  <br />
  <a
    href="https://github.com/ohbendy/Scripts-of-SEAsia/issues/new?template=missing-script.yml"
    target="_blank"
    rel="noopener noreferrer"
    class="underline hover:text-amber-900"
  >
    Please click here to submit any script that we've missed.
  </a>
</p>
