'use client';

import { useEffect, useRef, useState } from 'react';
import { Coins, Check, EyeOff } from 'lucide-react';
import { useVaultr, INLINE_REWARD } from '@/lib/store';
import { coinStr } from '@/components/ui';

// A 15s ad that PLAYS inside its own space (no click, no modal). It only earns
// while it's actually on screen — scroll it out of view or leave the tab and the
// timer pauses, so no credit unless the user is watching. Hidden for Premium.
const ADS = [
  { brand: 'Macquarie', text: 'Compare 200+ AU banks', tint: 'var(--c-blue)' },
  { brand: 'HelloFresh', text: '8% cashback + $90 off', tint: 'var(--c-orange)' },
];
const DURATION = 15000;

export function InlineAd() {
  const { tier, coinsLeftToday, watchAd, coinMultiplier } = useVaultr();
  const reward = INLINE_REWARD * coinMultiplier;
  const active = tier === 'rewards' && coinsLeftToday > 0;

  const [cycle, setCycle] = useState(0);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'play' | 'reward'>('play');
  const [visible, setVisible] = useState(true);
  const to = useRef<ReturnType<typeof setTimeout>>();
  const credited = useRef(false);
  const watchRef = useRef(watchAd);
  watchRef.current = watchAd;
  const visibleRef = useRef(true);
  const root = useRef<HTMLDivElement>(null);
  const ad = ADS[cycle % ADS.length];

  // visibility gate — earning time only accrues while the ad is on screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        const v = e.isIntersecting && e.intersectionRatio >= 0.5;
        visibleRef.current = v;
        setVisible(v);
      },
      { root: el.closest('.screen') as Element | null, threshold: [0, 0.5, 1] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    setPhase('play');
    setProgress(0);
    credited.current = false;
    let last = performance.now();
    let elapsed = 0;
    let raf = requestAnimationFrame(function step(now: number) {
      const dt = now - last;
      last = now;
      if (visibleRef.current) elapsed += dt; // pause when not watching
      const p = Math.min(elapsed / DURATION, 1);
      setProgress(p * 100);
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else if (!credited.current) {
        credited.current = true;
        watchRef.current({ silent: true, reward: INLINE_REWARD * coinMultiplier, ignoreAdCap: true });
        setPhase('reward');
        to.current = setTimeout(() => setCycle((c) => c + 1), 1400);
      }
    });
    return () => {
      cancelAnimationFrame(raf);
      if (to.current) clearTimeout(to.current);
    };
  }, [cycle, active, coinMultiplier]);

  if (tier !== 'rewards') return null; // Premium = no ads; Free can't earn

  if (!active) {
    return (
      <div className="inline-ad done" ref={root}>
        <span className="ad-tag">Ad</span>
        <span className="ia-thumb" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}><Check size={16} /></span>
        <div style={{ flex: 1, fontSize: 11.5, color: 'var(--t2)' }}>That&apos;s all the ads for today — resets at midnight.</div>
      </div>
    );
  }

  const remaining = Math.ceil((DURATION / 1000) * (1 - progress / 100));
  const paused = !visible && phase === 'play';

  return (
    <div className="inline-ad" ref={root} aria-label="Sponsored ad playing">
      <span className="ad-tag">Ad · {paused ? 'paused' : 'playing'}</span>
      <span className="ia-thumb" style={{ background: `color-mix(in srgb, ${ad.tint} 20%, transparent)`, color: ad.tint }}>
        {ad.brand[0]}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {phase === 'reward' ? (
            <span style={{ color: 'var(--lime)', display: 'flex', alignItems: 'center', gap: 5 }}><Coins size={13} /> +{coinStr(reward)} coins added</span>
          ) : paused ? (
            <span style={{ color: 'var(--orange)', display: 'flex', alignItems: 'center', gap: 5 }}><EyeOff size={13} /> Keep ad in view to earn</span>
          ) : (
            <>{ad.brand} <span style={{ color: 'var(--t2)', fontWeight: 400 }}>· {ad.text}</span></>
          )}
        </div>
        <div className="ia-progress"><div style={{ width: `${progress}%`, background: paused ? 'var(--orange)' : 'var(--accent)' }} /></div>
      </div>
      <span className="ia-count">{phase === 'reward' ? <Check size={14} style={{ color: 'var(--lime)' }} /> : `${remaining}s`}</span>
    </div>
  );
}
