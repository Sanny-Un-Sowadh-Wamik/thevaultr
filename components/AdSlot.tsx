'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useVaultr } from '@/lib/store';

// The passive ad inventory shown in the fixed ad space (1–2 per day, rotating).
const ADS = [
  { brand: 'Macquarie', text: 'Earn 5.40% p.a. on savings — no monthly fees', cta: 'Learn more', tint: 'var(--c-blue)' },
  { brand: 'HelloFresh', text: '8% cashback + $90 off your first box', cta: 'Get offer', tint: 'var(--c-orange)' },
];

export function AdSlot({ compact = false }: { compact?: boolean }) {
  const { tier } = useVaultr();
  const [i, setI] = useState(0);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % ADS.length), 6000);
    return () => clearInterval(id);
  }, []);

  if (tier === 'premium' || closed) return null; // Premium = no ads
  const ad = ADS[i];

  return (
    <div className="adslot" style={compact ? { margin: '0 14px 12px' } : undefined}>
      <span className="ad-tag">Ad</span>
      <span className="adslot-logo" style={{ background: `color-mix(in srgb, ${ad.tint} 18%, transparent)`, color: ad.tint }}>
        {ad.brand[0]}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{ad.brand}</div>
        <div style={{ fontSize: 11, color: 'var(--t2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ad.text}</div>
      </div>
      <span className="adslot-cta">{ad.cta}</span>
      <button className="adslot-x" onClick={() => setClosed(true)} aria-label="Hide ad"><X size={13} /></button>
    </div>
  );
}
