import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data.json" with { type: "json" };
import { bucket, sortKey, renderTextWithLink } from "./table-data.js";

test("status buckets", () => {
  assert.equal(bucket("Encoded"), "encoded");
  assert.equal(bucket(["Encoded in Thai range,"]), "encoded");
  assert.equal(bucket(["New Unicode range needed"]), "partial");
  assert.equal(bucket(["Proposal pending;https://x"]), "partial");
  assert.equal(bucket(["Requirements uncertain"]), "partial");
  assert.equal(bucket(["Not fully encoded — 'Tai Tham' will need extensions."]), "partial");
  assert.equal(bucket(""), "unknown");
  assert.equal(bucket(undefined), "unknown");

  // Every row lands in exactly one of the three filter options.
  const seen = new Set(data.map((r) => bucket(r.status)));
  assert.deepEqual([...seen].sort(), ["encoded", "partial", "unknown"]);
});

test("sort keys ignore urls and push empties last", () => {
  assert.equal(sortKey({ links: ["Wikipedia;https://x"] }, "links"), "wikipedia");
  assert.equal(sortKey({ note: "" }, "note"), "￿");
  assert.equal(sortKey({ status: undefined }, "status"), "￿");
  const sorted = [{ a: "b" }, { a: "" }, { a: "A" }]
    .toSorted((x, y) => sortKey(x, "a").localeCompare(sortKey(y, "a"), undefined, { numeric: true }))
    .map((r) => r.a);
  assert.deepEqual(sorted, ["A", "b", ""]);
});

test("link rendering", () => {
  assert.equal(
    renderTextWithLink(["Wikipedia;https://x", "Plain"]),
    '<a class="font-semibold underline" href="https://x" target="_blank" rel="noopener">Wikipedia</a><br>Plain'
  );
  assert.equal(renderTextWithLink("Encoded"), "Encoded");
  // Only a trailing ";http(s)://…" is a url; semicolons inside prose stay prose.
  assert.equal(
    renderTextWithLink("Devised around 2012; some adoption;https://y"),
    '<a class="font-semibold underline" href="https://y" target="_blank" rel="noopener">Devised around 2012; some adoption</a>'
  );
  assert.equal(renderTextWithLink("Devised around 2008; no adoption"), "Devised around 2008; no adoption");
  assert.equal(
    renderTextWithLink("Devised around 2012; [some adoption](https://y) seen"),
    'Devised around 2012; <a class="font-semibold underline" href="https://y" target="_blank" rel="noopener">some adoption</a> seen'
  );
  assert.equal(renderTextWithLink(undefined), "");
});
