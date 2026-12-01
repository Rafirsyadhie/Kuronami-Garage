import { useState } from 'react';
import { Link } from 'react-router';
import { chartColor as c, linear, ticks, useWidth } from './chart-utils';

export interface ScatterPoint {
  id: string;
  x: number;
  y: number;
  /** Full name, shown in the tooltip and the accessible name. */
  label: string;
  /** Short name for the direct label beside the dot (defaults to `label`). */
  shortLabel?: string;
  /** Secondary tooltip line. */
  detail: string;
  /** Formatted value that leads the tooltip. */
  value: string;
  href?: string;
  emphasis?: boolean;
  /** Drawn hollow, e.g. for gross (pre-1985) ratings. */
  hollow?: boolean;
}

interface Axis {
  min: number;
  max: number;
  step: number;
  title: string;
  format?: (v: number) => string;
}

interface ScatterPlotProps {
  points: ScatterPoint[];
  x: Axis;
  y: Axis;
  /** Point ids that get a direct label (keep it to a few). */
  labelled?: string[];
  /** Horizontal reference line, e.g. the 280 PS ceiling. */
  refY?: { value: number; label: string };
  /** Shaded x range, e.g. the years of the agreement. */
  bandX?: { from: number; to: number; label: string };
  ariaLabel: string;
  height?: number;
}

const M = { top: 28, right: 20, bottom: 44, left: 52 };

/**
 * Direct labels: right of the dot, else left of it, else above it.
 * A label that would cover another dot or label is dropped; the tooltip and
 * the table still carry that name.
 */
function placeLabels(points: ScatterPoint[], pos: Map<string, { cx: number; cy: number }>, w: number) {
  type Placed = { id: string; text: string; x: number; y: number; anchor: 'start' | 'end'; x0: number; x1: number };
  const placed: Placed[] = [];
  const dots = [...pos.entries()];
  for (const p of [...points].sort((a, b) => pos.get(a.id)!.cy - pos.get(b.id)!.cy)) {
    const { cx, cy } = pos.get(p.id)!;
    const text = p.shortLabel ?? p.label;
    const width = text.length * 6.6;
    // Candidates in order of preference: right of the dot, left of it, above it.
    const candidates: Placed[] = [
      { id: p.id, text, x: cx + 10, y: cy, anchor: 'start', x0: cx + 10, x1: cx + 10 + width },
      { id: p.id, text, x: cx - 10, y: cy, anchor: 'end', x0: cx - 10 - width, x1: cx - 10 },
      { id: p.id, text, x: cx + 5, y: cy - 14, anchor: 'end', x0: cx + 5 - width, x1: cx + 5 },
    ];
    const fits = (l: Placed) =>
      l.x0 >= M.left &&
      l.x1 <= w - M.right + 4 &&
      !placed.some((q) => Math.abs(q.y - l.y) < 15 && q.x0 < l.x1 && l.x0 < q.x1) &&
      !dots.some(([id, d]) => id !== p.id && Math.abs(d.cy - l.y) < 10 && d.cx + 7 > l.x0 && d.cx - 7 < l.x1);
    const choice = candidates.find(fits);
    if (choice) placed.push(choice);
  }
  return placed;
}

/**
 * Accessible SVG scatter plot. Every dot is a link (when it has one) with a
 * 24px hit area; hover and keyboard focus show the same tooltip. Hairline
 * grid, one y-axis, selective direct labels.
 */
export function ScatterPlot({ points, x, y, labelled = [], refY, bandX, ariaLabel, height = 380 }: ScatterPlotProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<string | null>(null);
  const w = Math.max(width, 300);
  const sx = linear(x.min, x.max, M.left, w - M.right);
  const sy = linear(y.min, y.max, height - M.bottom, M.top);
  const fx = x.format ?? String;
  const fy = y.format ?? String;
  const hovered = points.find((p) => p.id === active);

  // Dodge: points that land on the same spot (two 1991 cars at 280 PS) are
  // spread sideways so every dot stays visible and reachable.
  const pos = new Map<string, { cx: number; cy: number }>();
  const groups = new Map<string, ScatterPoint[]>();
  for (const p of points) {
    const key = `${Math.round(sx(p.x) / 6)}:${Math.round(sy(p.y) / 6)}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  for (const group of groups.values())
    group.forEach((p, i) => pos.set(p.id, { cx: sx(p.x) + (i - (group.length - 1) / 2) * 12, cy: sy(p.y) }));
  // Fewer x ticks on narrow screens so labels never collide.
  const xStep = w < 520 ? x.step * 2 : x.step;

  return (
    <div ref={ref} className="relative [contain:inline-size]">
      <svg width={w} height={height} role="group" aria-label={ariaLabel} className="block overflow-visible">
        {bandX && (
          <g aria-hidden>
            <rect x={sx(bandX.from)} y={M.top} width={sx(bandX.to) - sx(bandX.from)} height={height - M.top - M.bottom} fill={c.band} />
            <text x={sx(bandX.from) + 6} y={M.top - 10} fontSize={11} fill={c.text} className="t-label">
              {bandX.label}
            </text>
          </g>
        )}

        <g aria-hidden>
          {ticks(y.min, y.max, y.step).map((v) => (
            <g key={v}>
              <line x1={M.left} x2={w - M.right} y1={sy(v)} y2={sy(v)} stroke={v === y.min ? c.axis : c.grid} strokeWidth={1} />
              <text x={M.left - 8} y={sy(v)} dy="0.32em" textAnchor="end" fontSize={11} fill={c.text} className="t-num">
                {fy(v)}
              </text>
            </g>
          ))}
          {ticks(x.min, x.max, xStep).map((v) => (
            <text key={v} x={sx(v)} y={height - M.bottom + 18} textAnchor="middle" fontSize={11} fill={c.text} className="t-num">
              {fx(v)}
            </text>
          ))}
          <text x={(M.left + w - M.right) / 2} y={height - 6} textAnchor="middle" fontSize={11} fill={c.text} className="t-label">
            {x.title}
          </text>
          <text x={12} y={M.top - 10} fontSize={11} fill={c.text} className="t-label">
            {y.title}
          </text>
        </g>

        {refY && (
          <g aria-hidden>
            <line x1={M.left} x2={w - M.right} y1={sy(refY.value)} y2={sy(refY.value)} stroke={c.ink} strokeWidth={1} />
            <text x={M.left + 6} y={sy(refY.value) - 7} fontSize={11} fill={c.ink} fontWeight={640}>
              {refY.label}
            </text>
          </g>
        )}

        {/* De-emphasised points first, so accent points sit on top. */}
        {[...points]
          .sort((a, b) => Number(a.emphasis ?? false) - Number(b.emphasis ?? false))
          .map((p) => {
            const { cx, cy } = pos.get(p.id)!;
            const color = p.emphasis ? c.accent : c.muted;
            const isActive = active === p.id;
            const mark = (
              <>
                <circle cx={cx} cy={cy} r={12} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 6.5 : 5}
                  fill={p.hollow ? c.surface : color}
                  stroke={p.hollow ? color : c.surface}
                  strokeWidth={2}
                  style={{ transition: 'r 120ms ease-out' }}
                />
              </>
            );
            const handlers = {
              onPointerEnter: () => setActive(p.id),
              onPointerLeave: () => setActive((a) => (a === p.id ? null : a)),
              onFocus: () => setActive(p.id),
              onBlur: () => setActive((a) => (a === p.id ? null : a)),
            };
            const name = `${p.label}: ${p.value}, ${p.detail}`;
            return p.href ? (
              <Link key={p.id} to={p.href} viewTransition aria-label={name} className="cursor-pointer outline-none focus-visible:[&>circle:last-child]:stroke-ink" {...handlers}>
                {mark}
              </Link>
            ) : (
              <g key={p.id} tabIndex={0} role="img" aria-label={name} className="outline-none" {...handlers}>
                {mark}
              </g>
            );
          })}

        <g aria-hidden pointerEvents="none">
          {placeLabels(points.filter((p) => labelled.includes(p.id)), pos, w).map((l) => (
            <text key={l.id} x={l.x} y={l.y} dy="0.32em" textAnchor={l.anchor} fontSize={12} fill={c.ink}>
              {l.text}
            </text>
          ))}
        </g>
      </svg>

      {hovered && (
        <div
          role="presentation"
          className="pointer-events-none absolute z-10 min-w-40 border border-ink bg-white px-3 py-2 shadow-[0_6px_18px_-8px_rgb(37_37_37/0.35)]"
          style={{
            left: Math.min(Math.max(pos.get(hovered.id)!.cx - 80, 0), w - 180),
            top: Math.max(pos.get(hovered.id)!.cy - 74, 0),
          }}
        >
          <p className="t-num text-lg font-[720] leading-tight">{hovered.value}</p>
          <p className="text-sm font-[600] leading-snug">{hovered.label}</p>
          <p className="text-xs text-meta">{hovered.detail}</p>
        </div>
      )}
    </div>
  );
}
