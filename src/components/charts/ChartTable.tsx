import type { ReactNode } from 'react';

interface ChartTableProps {
  caption: string;
  columns: string[];
  rows: ReactNode[][];
  /** Columns (by index) that hold numbers and align right. */
  numeric?: number[];
}

/** Table view twin of a chart: every value the chart shows, reachable without hover. */
export function ChartTable({ caption, columns, rows, numeric = [] }: ChartTableProps) {
  return (
    <details className="group mt-4 border-t border-line pt-3">
      <summary className="t-label inline-flex min-h-9 cursor-pointer list-none items-center gap-2 text-ink-soft hover:text-ink [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="inline-block transition-transform group-open:rotate-90">›</span>
        View as table
      </summary>
      <div className="mt-3 max-h-96 overflow-auto" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-white">
            <tr className="border-b border-ink">
              {columns.map((col, i) => (
                <th key={col} scope="col" className={`t-label py-2 pr-4 font-normal text-meta ${numeric.includes(i) ? 'text-right' : ''}`}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-b border-line">
                {row.map((cell, i) => (
                  <td key={i} className={`py-2 pr-4 ${numeric.includes(i) ? 't-num text-right' : ''}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
