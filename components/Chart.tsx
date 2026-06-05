'use client';

import { useRef, useState } from 'react';

/** Interactive area chart with drag-to-scrub crosshair (trading-app style). */
export function TrendChart({
  values,
  labels,
  height = 140,
  format,
  onActive,
}: {
  values: number[];
  labels: string[];
  height?: number;
  format: (n: number) => string;
  onActive?: (i: number | null) => void;
}) {
  const [idx, setIdx] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const W = 320;
  const H = height;
  const pad = 12;
  const n = values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const x = (i: number) => (n <= 1 ? 0 : (i / (n - 1)) * W);
  const y = (v: number) => pad + (1 - (v - min) / range) * (H - 2 * pad);

  const line = values.map((v, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L ${W.toFixed(1)} ${H} L 0 ${H} Z`;

  const set = (clientX: number) => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const i = Math.round(ratio * (n - 1));
    setIdx(i);
    onActive?.(i);
  };
  const clear = () => {
    setIdx(null);
    onActive?.(null);
  };

  const ai = idx ?? n - 1;
  const leftPct = n <= 1 ? 0 : (ai / (n - 1)) * 100;

  return (
    <div
      className="chart"
      ref={wrap}
      style={{ height: H }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1 || e.pointerType === 'touch') set(e.clientX);
      }}
      onPointerUp={clear}
      onPointerCancel={clear}
      onPointerLeave={clear}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H} style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id="trend-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.3" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#trend-grad)" />
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        {idx !== null && (
          <>
            <line x1={x(ai)} y1={0} x2={x(ai)} y2={H} stroke="var(--bd2)" strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
            <circle cx={x(ai)} cy={y(values[ai])} r={4.5} fill="var(--accent)" stroke="var(--bg)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {idx !== null && (
        <div className="chart-tip" style={{ left: `${leftPct}%` }}>
          <div className="ct-val">{format(values[ai])}</div>
          <div className="ct-lab">{labels[ai]}</div>
        </div>
      )}
    </div>
  );
}
