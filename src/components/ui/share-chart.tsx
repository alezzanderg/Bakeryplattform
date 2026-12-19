"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

export type ShareSegment = {
  label: string;
  value: number;
  /** Any CSS color. Kept as a string so the same value paints the bar, the donut, and the swatch. */
  color: string;
};

type ShareChartProps = {
  segments: ShareSegment[];
  /** `bar` is the iPhone storage pill. `pie` is a donut with the same slices and legend. */
  variant?: "bar" | "pie";
  formatValue?: (value: number) => string;
  /** Capacity of the track. Defaults to the sum of the segments. Anything left over is empty track. */
  total?: number;
  className?: string;
};

const GAP_PX = 4;

export function ShareChart({
  segments,
  variant = "bar",
  formatValue = (value) => String(value),
  total,
  className,
}: ShareChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const sum = segments.reduce((totalValue, segment) => totalValue + Math.max(segment.value, 0), 0);
  const capacity = Math.max(total ?? sum, sum, 0);
  const drawn = segments
    .map((segment, index) => ({ ...segment, index, value: Math.max(segment.value, 0) }))
    .filter((segment) => segment.value > 0);
  const remainder = Math.max(capacity - sum, 0);

  return (
    <div className={className}>
      {variant === "pie" ? (
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
          <Donut
            segments={drawn}
            active={active}
            onHover={setActive}
            remainder={remainder}
            capacity={capacity}
          />
          <Legend
            segments={segments}
            active={active}
            onHover={setActive}
            formatValue={formatValue}
            className="w-full sm:min-w-0 sm:flex-1"
          />
        </div>
      ) : (
        <>
          <Bar
            segments={drawn}
            active={active}
            onHover={setActive}
            remainder={remainder}
            capacity={capacity}
            formatValue={formatValue}
          />
          <Legend
            segments={segments}
            active={active}
            onHover={setActive}
            formatValue={formatValue}
            className="mt-4"
          />
        </>
      )}
    </div>
  );
}

function Bar({
  segments,
  active,
  onHover,
  remainder,
  capacity,
  formatValue,
}: {
  segments: Array<ShareSegment & { index: number }>;
  active: number | null;
  onHover: (index: number | null) => void;
  remainder: number;
  capacity: number;
  formatValue: (value: number) => string;
}) {
  const showRemainder = remainder > capacity * 0.004;
  const last = segments.length - 1;

  return (
    <div
      className="flex h-8"
      style={{ gap: GAP_PX, filter: "drop-shadow(0 8px 5px rgb(51 7 15 / 0.2))" }}
      aria-hidden
    >
      {segments.map((segment, position) => {
        const shown = active === segment.index;
        return (
          <span
            key={segment.index}
            className={cn(
              "relative h-full rounded-[10px] motion-safe:transition-[flex-grow,opacity] motion-safe:duration-500 motion-safe:ease-out",
              active !== null && !shown && "opacity-40",
            )}
            style={{
              flexGrow: segment.value,
              flexBasis: segments.length > 1 ? "12px" : 0,
              backgroundImage: `linear-gradient(to bottom, ${segment.color}, color-mix(in srgb, ${segment.color} 80%, transparent))`,
            }}
            onMouseEnter={() => onHover(segment.index)}
            onMouseLeave={() => onHover(null)}
          >
            {shown ? (
              <span
                className={cn(
                  "absolute bottom-[calc(100%+10px)] z-10 flex min-w-40 items-center justify-between gap-2.5 rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md",
                  position === 0 ? "left-0" : position === last ? "right-0" : "left-1/2 -translate-x-1/2",
                )}
              >
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: segment.color }} />
                  {segment.label}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatValue(segment.value)}
                </span>
              </span>
            ) : null}
          </span>
        );
      })}
      {showRemainder ? (
        <span
          className="h-full rounded-[10px] bg-muted"
          style={{ flexGrow: remainder, flexBasis: 0 }}
        />
      ) : null}
    </div>
  );
}

function Donut({
  segments,
  active,
  onHover,
  remainder,
  capacity,
}: {
  segments: Array<ShareSegment & { index: number }>;
  active: number | null;
  onHover: (index: number | null) => void;
  remainder: number;
  capacity: number;
}) {
  const size = 148;
  const stroke = 18;
  const radius = (size - stroke) / 2;
  const center = size / 2;
  const gap = segments.length > 1 ? 3.5 : 0;
  const usable = 360 - gap * segments.length;
  // Ángulo inicial de cada porción, calculado antes de pintar.
  const starts = segments.reduce<number[]>((list, segment, i) => {
    const previous = i === 0 ? -90 : list[i - 1] + (capacity > 0 ? (segments[i - 1].value / capacity) * usable : 0) + gap;
    return [...list, previous];
  }, []);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="shrink-0">
      {remainder > capacity * 0.004 ? (
        <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
      ) : null}
      {segments.map((segment, i) => {
        const sweep = capacity > 0 ? (segment.value / capacity) * usable : 0;
        const start = starts[i] + gap / 2;
        const end = start + sweep;
        const alone = segments.length === 1 && remainder <= capacity * 0.004;
        const dimmed = active !== null && active !== segment.index;

        if (alone) {
          return (
            <circle
              key={segment.index}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={stroke}
              className={cn("motion-safe:transition-opacity motion-safe:duration-300", dimmed && "opacity-35")}
              onMouseEnter={() => onHover(segment.index)}
              onMouseLeave={() => onHover(null)}
            />
          );
        }

        return (
          <path
            key={segment.index}
            d={arc(center, center, radius, start, Math.max(end, start + 0.8))}
            fill="none"
            stroke={segment.color}
            strokeWidth={stroke}
            strokeLinecap="butt"
            className={cn("motion-safe:transition-opacity motion-safe:duration-300", dimmed && "opacity-35")}
            onMouseEnter={() => onHover(segment.index)}
            onMouseLeave={() => onHover(null)}
          />
        );
      })}
    </svg>
  );
}

function Legend({
  segments,
  active,
  onHover,
  formatValue,
  className,
}: {
  segments: ShareSegment[];
  active: number | null;
  onHover: (index: number | null) => void;
  formatValue: (value: number) => string;
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col", className)}>
      {segments.map((segment, index) => {
        const dimmed = active !== null && active !== index;
        return (
          <li key={segment.label}>
            <button
              type="button"
              className={cn(
                "flex w-full cursor-default items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/40 motion-safe:transition-opacity motion-safe:duration-300",
                dimmed && "opacity-40",
              )}
              onMouseEnter={() => onHover(index)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(index)}
              onBlur={() => onHover(null)}
            >
              <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: segment.color }} />
              <span className="min-w-0 flex-1 text-sm">{segment.label}</span>
              <span className="text-sm tabular-nums text-muted-foreground">{formatValue(Math.max(segment.value, 0))}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function arc(cx: number, cy: number, radius: number, start: number, end: number) {
  const point = (degree: number) => {
    const radians = (degree * Math.PI) / 180;
    return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
  };
  const from = point(start);
  const to = point(end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${from.x} ${from.y} A ${radius} ${radius} 0 ${large} 1 ${to.x} ${to.y}`;
}
