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

const anchor = (label, href) =>
  `<a class="font-semibold underline" href="${href}" target="_blank" rel="noopener">${label}</a>`;

/**
 * Renders one value per line. A whole value links as "label;url" — only a trailing
 * ";http(s)://…" counts, so prose keeps its own semicolons — and any "[label](url)"
 * inside the text links just that phrase.
 */
export function renderTextWithLink(text) {
  return (Array.isArray(text) ? text : [text])
    .map((val) => {
      const [, label, href] = String(val ?? "").match(/^(.*?)(?:;(https?:\/\/\S+))?$/s);
      const inline = label.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, l, u) => anchor(l, u));
      return href ? anchor(inline, href) : inline;
    })
    .join("<br>");
}
