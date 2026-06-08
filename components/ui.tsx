'use client';

import { useEffect, useState } from 'react';
import type { SpendSlice } from '@/lib/types';
import { money } from '@/lib/i18n';

/** Format an amount in the user's active currency (see lib/i18n). */
export function fmt(n: number, opts: { cents?: boolean; sign?: boolean } = {}) {
  return money(n, opts);
}

/** Coin/points formatter — shows up to 1 decimal (ads can pay 0.5). */
export function coinStr(n: number) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** Animated multi-segment donut. */
export function Donut({
  slices,
  size = 92,
  stroke = 9,
  label,
  value,
}: {
  slices: SpendSlice[];
  size?: number;
  stroke?: number;
  label?: string;
  value?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const r = size / 2 - stroke - 2;
  const circ = 2 * Math.PI * r;
  let cumulative = 0;

  return (
    <div className="donut-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        {slices.map((s, i) => {
          const len = (s.pct / 100) * circ;
          const seg = (
            <circle
              key={i}
              className="donut-seg"
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={mounted ? `${Math.max(len - 2, 0)} ${circ - Math.max(len - 2, 0)}` : `0 ${circ}`}
              strokeDashoffset={-cumulative}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          );
          cumulative += len;
          return seg;
        })}
      </svg>
      {(label || value) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
          }}
        >
          {label && <span style={{ fontSize: 9, color: 'var(--t3)' }}>{label}</span>}
          {value && <span style={{ fontSize: 15, fontWeight: 600 }}>{value}</span>}
        </div>
      )}
    </div>
  );
}

/** Single progress bar. */
export function Progress({ pct, color }: { pct: number; color: string }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(Math.min(pct, 100)), 60);
    return () => clearTimeout(t);
  }, [pct]);
  return (
    <div className="pbar">
      <div className="pfill" style={{ width: `${w}%`, background: color }} />
    </div>
  );
}

/** Ring progress (single value), used for budget usage. */
export function Ring({
  pct,
  size = 92,
  stroke = 8,
  color = 'var(--lime)',
  label,
  value,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  value?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);
  const r = size / 2 - stroke - 2;
  const circ = 2 * Math.PI * r;
  const len = (Math.min(pct, 100) / 100) * circ;
  return (
    <div className="donut-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <circle
          className="donut-seg"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={mounted ? `${len} ${circ - len}` : `0 ${circ}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {value && <span style={{ fontSize: 17, fontWeight: 600 }}>{value}</span>}
        {label && <span style={{ fontSize: 8.5, color: 'var(--t3)' }}>{label}</span>}
      </div>
    </div>
  );
}
