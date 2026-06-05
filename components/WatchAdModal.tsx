'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Play, Coins, ShieldCheck, Zap } from 'lucide-react';

const TOTAL = 30; // displayed seconds (AdMob 30s minimum)

export function WatchAdModal({
  open,
  onClose,
  onClaim,
  auto = false,
  reward = 10,
  count = 0,
}: {
  open: boolean;
  onClose: () => void;
  onClaim: () => void;
  auto?: boolean;
  reward?: number;
  count?: number;
}) {
  const tick = auto ? 75 : 170; // boost plays faster for back-to-back videos
  const [left, setLeft] = useState(TOTAL);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const claimed = useRef(false);
  const claimRef = useRef(onClaim);
  claimRef.current = onClaim;

  useEffect(() => {
    if (!open) return;
    setLeft(TOTAL);
    setDone(false);
    claimed.current = false;
    timer.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          if (timer.current) clearInterval(timer.current);
          setDone(true);
          return 0;
        }
        return l - 1;
      });
    }, tick);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [open, tick]);

  // boost mode: auto-claim and roll straight into the next video.
  // Uses a ref for onClaim so a parent re-render can't cancel the pending claim.
  useEffect(() => {
    if (done && auto && !claimed.current) {
      claimed.current = true;
      const t = setTimeout(() => claimRef.current(), 550);
      return () => clearTimeout(t);
    }
  }, [done, auto]);

  if (!open) return null;
  const pct = ((TOTAL - left) / TOTAL) * 100;
  const canSkip = left <= TOTAL - 3;

  return (
    <div className="overlay center" role="dialog" aria-modal="true">
      <div className="ad-stage">
        <div className="ad-creative">
          <span className="ad-sponsor" style={auto ? { color: 'var(--lime)', display: 'inline-flex', alignItems: 'center', gap: 4 } : undefined}>
            {auto ? <><Zap size={11} /> Boost · ad {count}</> : 'Sponsored'}
          </span>
          <div className="ad-timer">{done ? '✓' : left}</div>
          <div style={{ textAlign: 'center', zIndex: 1 }}>
            <div style={{ fontSize: 13, color: 'var(--t2)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>Rewarded video</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#fff', maxWidth: 230, lineHeight: 1.25 }}>Compare 200+ AU banks in seconds</div>
            <div style={{ fontSize: 12, color: 'var(--t2)', marginTop: 10 }}>Ad by a Vaultr partner</div>
          </div>
          {canSkip && !done && (
            <button onClick={onClose} aria-label={auto ? 'Stop boost' : 'Skip ad'} style={{ position: 'absolute', bottom: 12, right: 12, display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--t2)', background: 'rgba(0,0,0,0.5)', padding: '5px 9px', borderRadius: 8, zIndex: 2 }}>
              {auto ? 'Stop' : 'Skip'} <X size={12} />
            </button>
          )}
        </div>

        <div className="ad-body">
          <div className="ad-progress">
            <div style={{ width: `${pct}%` }} />
          </div>

          {!done ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--t2)', fontSize: 12.5 }}>
              <Play size={15} />
              Watch the full ad to earn <strong style={{ color: 'var(--lime)' }}>+{reward} coins</strong>
            </div>
          ) : auto ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: 'var(--lime)' }}>
              <Coins size={15} /> +{reward} coins · loading next ad…
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginBottom: 12, color: 'var(--t2)', fontSize: 11.5 }}>
                <ShieldCheck size={14} style={{ color: 'var(--lime)' }} /> Reward verified · server-side
              </div>
              <button className="btn btn-lime btn-block" onClick={onClaim} style={{ padding: '13px' }}>
                <Coins size={16} /> Claim +{reward} coins
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
