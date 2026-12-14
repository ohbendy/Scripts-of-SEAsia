/** Fields in data.json hold either a string or an array of strings. */
export const flat = (v) => (Array.isArray(v) ? v.join(" ") : v || "");

/**
 * Coarse Unicode-encoding bucket for the status filter.
 * ponytail: keyword heuristic over free-text status; add a real field to data.json if it drifts.
 */
export function bucket(status) {
  const t = flat(status).toLowerCase();
  if (!t.trim()) return "unknown";
  return /need|pending|forthcoming|submitted|uncertain|not encoded|not fully|not yet/.test(t)
    ? "partial"
    : "encoded";
}

/** Sort key for a column; empty values sort last rather than first. */
export const sortKey = (row, field) =>
  flat(row[field]).split(";")[0].trim().toLowerCase() || "￿";

/** Renders "label;url" pairs as links, one per line. */
export function renderTextWithLink(text) {
  return (Array.isArray(text) ? text : [text])
    .map((val) => {
      const [label, href] = String(val ?? "").split(";");
      return href
        ? `<a class="font-semibold underline" href="${href}" target="_blank" rel="noopener">${label}</a>`
        : label;
    })
    .join("<br>");
}
