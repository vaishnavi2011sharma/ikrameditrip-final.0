import type { ContentBlock, ListItem } from "./content-types";

export type Row = { category: string | null; items: ListItem[] } | { note: ContentBlock };

const isLabel = (b: ContentBlock | undefined, next: ContentBlock | undefined) =>
  b?.t === "p" && next?.t === "list" && b.text.length <= 70 && !/[.:;]$/.test(b.text.trim());

export function buildRows(blocks: ContentBlock[]): { intro: string[]; rows: Row[] } {
  const intro: string[] = [];
  const rows: Row[] = [];
  let label: string | null = null;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!;
    const next = blocks[i + 1];
    if (b.t === "h") {
      if (next?.t === "list") { label = b.text; continue; }
      rows.push({ note: b });
      continue;
    }
    if (isLabel(b, next)) { label = (b as { text: string }).text; continue; }
    if (b.t === "list") { rows.push({ category: label, items: b.items }); label = null; continue; }
    if (b.t === "p" && rows.length === 0 && !label) { intro.push(b.text); continue; }
    rows.push({ note: b });
  }
  return { intro, rows };
}
