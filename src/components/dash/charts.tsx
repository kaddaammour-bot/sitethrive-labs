"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { formatMoney } from "@/lib/format";

/**
 * 1. Financial Momentum Grouped Bar + Trend SVG Chart
 * Compares Collected Revenue (Petrol Teal) vs Signed Contract Value (Copper Gold)
 */
export function FinancialMomentumChart({
  locale,
  labels,
  collectedLabel,
  contractedLabel,
  collectedSeries,
  contractedSeries,
}: {
  locale: Locale;
  labels: string[];
  collectedLabel: string;
  contractedLabel: string;
  collectedSeries: number[]; // cents
  contractedSeries: number[]; // cents
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  const maxCents = Math.max(100000, ...collectedSeries, ...contractedSeries);
  const width = 560;
  const height = 230;
  const padTop = 20;
  const padBottom = 34;
  const padLeft = 14;
  const padRight = 14;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const step = plotW / labels.length;

  // Smooth trend polyline for contracted value
  const linePoints = contractedSeries
    .map((val, i) => {
      const x = padLeft + step * i + step / 2;
      const y = padTop + plotH - (val / maxCents) * plotH;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-2 text-ink-700">
            <span className="h-3 w-3 rounded-sm bg-brand-600" /> {collectedLabel}
          </span>
          <span className="inline-flex items-center gap-2 text-ink-700">
            <span className="h-3 w-3 rounded-sm bg-gold-400" /> {contractedLabel}
          </span>
        </div>
        {hovered !== null && (
          <div className="inline-flex items-center gap-3 rounded-full bg-brand-950 px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
            <span className="text-gold-300">{labels[hovered]}</span>
            <span>{collectedLabel}: {formatMoney(collectedSeries[hovered], locale)}</span>
            <span className="text-brand-200">{contractedLabel}: {formatMoney(contractedSeries[hovered], locale)}</span>
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible" role="img" aria-label={collectedLabel}>
        <defs>
          <linearGradient id="barTeal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f8c67" />
            <stop offset="100%" stopColor="#12515b" />
          </linearGradient>
          <linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e6a45e" />
            <stop offset="100%" stopColor="#bf6d29" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padTop + plotH * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padLeft}
              x2={width - padRight}
              y1={y}
              y2={y}
              stroke="#e7e0d2"
              strokeDasharray={ratio === 0 ? undefined : "4 4"}
              strokeWidth="1"
            />
          );
        })}

        {/* Bars per month */}
        {labels.map((label, i) => {
          const cx = padLeft + step * i + step / 2;
          const barW = Math.min(24, step * 0.28);
          const h1 = Math.max(4, (collectedSeries[i] / maxCents) * plotH);
          const h2 = Math.max(4, (contractedSeries[i] / maxCents) * plotH);
          const y1 = padTop + plotH - h1;
          const y2 = padTop + plotH - h2;
          const isHover = hovered === i;

          return (
            <g
              key={label}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {/* Hover column highlight */}
              <rect
                x={padLeft + step * i + 4}
                y={padTop}
                width={step - 8}
                height={plotH}
                rx="10"
                fill={isHover ? "rgba(22, 101, 113, 0.06)" : "transparent"}
              />
              <rect
                x={cx - barW - 3}
                y={y1}
                width={barW}
                height={h1}
                rx="6"
                fill="url(#barTeal)"
                opacity={hovered === null || isHover ? 1 : 0.45}
              />
              <rect
                x={cx + 3}
                y={y2}
                width={barW}
                height={h2}
                rx="6"
                fill="url(#barGold)"
                opacity={hovered === null || isHover ? 1 : 0.45}
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className="fill-ink-500 text-[11px] font-semibold"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Connecting trend curve across contracted values */}
        <polyline
          fill="none"
          stroke="#3762ba"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="4 3"
          points={linePoints}
          opacity="0.7"
        />
        {contractedSeries.map((val, i) => {
          const cx = padLeft + step * i + step / 2;
          const cy = padTop + plotH - (val / maxCents) * plotH;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={hovered === i ? 5 : 3.5}
              fill="#ffffff"
              stroke="#3762ba"
              strokeWidth="2.2"
            />
          );
        })}
      </svg>
    </div>
  );
}

/**
 * 2. Interactive Multi-Hue Pipeline Donut Chart
 */
export type PipelineSlice = {
  key: string;
  label: string;
  count: number;
  color: string;
};

export function PipelineDonutChart({
  slices,
  totalLabel,
}: {
  slices: PipelineSlice[];
  totalLabel: string;
}) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const total = slices.reduce((acc, s) => acc + s.count, 0);
  const activeSlice = slices.find((s) => s.key === activeKey);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[160px_1fr]">
      <div className="relative mx-auto h-40 w-40">
        <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
          <circle cx="75" cy="75" r={radius} fill="none" stroke="#f3efe6" strokeWidth="18" />
          {total > 0 &&
            slices.map((s) => {
              if (s.count === 0) return null;
              const fraction = s.count / total;
              const dash = fraction * circumference;
              const currentOffset = offset;
              offset += dash;
              const isDimmed = activeKey !== null && activeKey !== s.key;
              return (
                <circle
                  key={s.key}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={activeKey === s.key ? "22" : "18"}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-currentOffset}
                  opacity={isDimmed ? 0.35 : 1}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setActiveKey(s.key)}
                  onMouseLeave={() => setActiveKey(null)}
                />
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-ink-900">
            {activeSlice ? activeSlice.count : total}
          </span>
          <span className="max-w-[90px] truncate text-[11px] font-semibold text-ink-500">
            {activeSlice ? activeSlice.label : totalLabel}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {slices.map((s) => {
          const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
          const active = activeKey === s.key;
          return (
            <div
              key={s.key}
              onMouseEnter={() => setActiveKey(s.key)}
              onMouseLeave={() => setActiveKey(null)}
              className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-1.5 text-xs transition ${
                active ? "bg-sand-100 font-bold" : "hover:bg-sand-50"
              }`}
            >
              <span className="flex items-center gap-2.5 text-ink-700">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
                <span>{s.label}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="font-bold text-ink-900">{s.count}</span>
                <span className="w-9 text-end text-ink-500">{pct}%</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
