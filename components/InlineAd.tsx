'use client';

import { useEffect, useRef, useState } from 'react';
import { Coins, Check } from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { COIN_RULES } from '@/lib/data';

// A small ad that PLAYS inside its own space (no click, no modal). Each time a
// spot finishes it silently credits coins, then auto-loads the next — until the
// daily cap. Hidden for Premium (no ads) and Free (can't earn rewarded coins).
const ADS = [
  { brand: 'Macquarie', text: 'Compare 200+ AU banks', tint: 'var(--c-blue)' },
  { brand: 'HelloFresh', text: '8% cashback + $90 off', tint: 'var(--c-orange)' },
];
const DURATION = 5000;

export function InlineAd() {
  const { tier, adsLeft, coinsLeftToday, watchAd, coinMultiplier } = useVaultr();
  const reward = COIN_RULES.perAd * coinMultiplier;
  const active = tier === 'rewards' && adsLeft > 0 && coinsLeftToday > 0;

  const [cycle, setCycle] = useState(0);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'play' | 'reward'>('play');
  const to = useRef<ReturnType<typeof setTimeout>>();
  const credited = useRef(false);
  const watchRef = useRef(watchAd);
  watchRef.current = watchAd;
  const ad = ADS[cycle % ADS.length];

  // Drive the loop only by `cycle`/`active` (watchAd via ref) so a credit can't
  // restart the timer — each spot plays its full duration and credits once.
  useEffect(() => {
    if (!active) return;
    setPhase('play');
    setProgress(0);
    credited.current = false;
    const start = performance.now();
    let raf = requestAnimationFrame(function step(now: number) {
      const p = Math.min((now - start) / DURATION, 1);
      setProgress(p * 100);
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else if (!credited.current) {
        credited.current = true;
        watchRef.current({ silent: true }); // every completed ad adds coins
        setPhase('reward');
        to.current = setTimeout(() => setCycle((c) => c + 1), 1400);
      }
    });
    return () => {
      cancelAnimationFrame(raf);
      if (to.current) clearTimeout(to.current);
    };
  }, [cycle, active]);

  if (tier !== 'rewards') return null;

  if (!active) {
    return (
      <div className="inline-ad done">
        <span className="ad-tag">Ad</span>
        <span className="ia-thumb" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}><Check size={16} /></span>
        <div style={{ flex: 1, fontSize: 11.5, color: 'var(--t2)' }}>That&apos;s all the ads for today — resets at midnight.</div>
      </div>
    );
  }

  const remaining = Math.ceil((DURATION / 1000) * (1 - progress / 100));

  return (
    <div className="inline-ad" aria-label="Sponsored ad playing">
      <span className="ad-tag">Ad · playing</span>
      <span className="ia-thumb" style={{ background: `color-mix(in srgb, ${ad.tint} 20%, transparent)`, color: ad.tint }}>
        {ad.brand[0]}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {phase === 'reward' ? (
            <span style={{ color: 'var(--lime)', display: 'flex', alignItems: 'center', gap: 5 }}><Coins size={13} /> +{reward} coins added</span>
          ) : (
            <>{ad.brand} <span style={{ color: 'var(--t2)', fontWeight: 400 }}>· {ad.text}</span></>
          )}
        </div>
        <div className="ia-progress"><div style={{ width: `${progress}%` }} /></div>
      </div>
      <span className="ia-count">{phase === 'reward' ? <Check size={14} style={{ color: 'var(--lime)' }} /> : `${remaining}s`}</span>
    </div>
  );
}
