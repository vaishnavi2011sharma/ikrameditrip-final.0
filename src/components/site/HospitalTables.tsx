import type { ContentBlock, ListItem } from "@/data/content-types";
import { buildRows } from "@/data/hospital-table-rows";
import { RichContent } from "@/components/site/RichContent";

/**
 * Hospital Facilities / Support services / Treatments offered as a compact grouped table (category | services).
 * It only RE-LAYS-OUT the hospital's own supplied profile blocks: nothing is added, reworded, dropped or copied between hospitals.
 *  - a short label paragraph directly before a list, or a level-3 heading, becomes the CATEGORY cell for that list
 *  - a list with no label becomes a row without a category
 *  - any other paragraph / block is kept, in order (intro text above the table, other blocks as full-width rows)
 */
function Items({ items }: { items: ListItem[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-1.5 text-sm text-foreground sm:grid-cols-2 xl:grid-cols-3">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2 leading-snug">
          <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
          <span>
            {it.href ? <a href={it.href} className="text-primary hover:underline">{it.text}</a> : it.text}
            {it.children?.length ? <span className="block text-xs text-muted-foreground">{it.children.map((c) => c.text).join(" · ")}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function GroupTable({ title, blocks }: { title: string; blocks: ContentBlock[] }) {
  const { intro, rows } = buildRows(blocks);
  const labelled = rows.some((r) => "items" in r && r.category);
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center gap-2 border-b border-border bg-accent/50 px-4 py-3 sm:px-5">
        <span aria-hidden className="h-5 w-1 rounded-full gradient-brand" />
        <h3 className="text-base font-semibold text-foreground sm:text-lg">{title}</h3>
      </div>
      {intro.length ? <div className="space-y-1 border-b border-border px-4 py-3 text-sm text-muted-foreground sm:px-5">{intro.map((t, i) => <p key={i}>{t}</p>)}</div> : null}
      <table className="block w-full text-left md:table">
        {labelled ? (
          <thead className="hidden bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-header-group">
            <tr><th scope="col" className="w-1/4 border-r border-border px-5 py-2.5">Category</th><th scope="col" className="px-5 py-2.5">Services</th></tr>
          </thead>
        ) : null}
        <tbody className="block md:table-row-group">
          {rows.map((r, i) =>
            "note" in r ? (
              <tr key={i} className="block border-t border-border first:border-t-0 md:table-row">
                <td colSpan={2} className="block px-4 py-3 text-sm sm:px-5 md:table-cell"><RichContent blocks={[r.note]} /></td>
              </tr>
            ) : (
              <tr key={i} className="block border-t border-border first:border-t-0 md:table-row">
                {labelled ? (
                  <th scope="row" className="block bg-accent/30 px-4 pb-1 pt-3 text-sm font-semibold text-primary sm:px-5 md:table-cell md:w-1/4 md:border-r md:border-border md:py-3.5 md:align-top">
                    {r.category ?? ""}
                  </th>
                ) : null}
                <td className="block px-4 pb-3 pt-2 sm:px-5 md:table-cell md:py-3.5 md:align-top"><Items items={r.items} /></td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}
