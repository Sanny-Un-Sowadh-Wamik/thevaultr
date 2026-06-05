'use client';

import { ChevronLeft } from 'lucide-react';
import type { Tier } from '@/lib/types';

export type StepKey =
  | 'splash' | 'intro1' | 'intro2' | 'intro3'
  | 'login' | 'signup' | 'verify' | 'pin'
  | 'plan' | 'bank' | 'connected' | 'allset';

export interface StepProps {
  go: (s: StepKey) => void;
  back: () => void;
  skip: () => void;
  complete: (tier?: Tier) => void;
  setPlan: (t: Tier) => void;
  plan: Tier;
  bank: string;
  setBank: (b: string) => void;
}

/** Lime rounded-square "V" logo mark. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <span
      className="brand-logo"
      style={{ width: size, height: size, borderRadius: size * 0.3 }}
      aria-hidden="true"
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 64 64">
        <path d="M18 19 L32 45 L46 19" fill="none" stroke="#131313" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** Onboarding top bar: optional back, centered logo, optional skip. */
export function Top({ onBack, onSkip }: { onBack?: () => void; onSkip?: () => void }) {
  return (
    <div className="ob-top">
      <div style={{ width: 60, display: 'flex' }}>
        {onBack && (
          <button className="icon-btn" onClick={onBack} aria-label="Back">
            <ChevronLeft size={22} />
          </button>
        )}
      </div>
      <div className="ob-logo">
        <Mark size={26} />
        Vaultr
      </div>
      <div style={{ width: 60, display: 'flex', justifyContent: 'flex-end' }}>
        {onSkip && (
          <button className="ob-skip" onClick={onSkip}>
            Skip
          </button>
        )}
      </div>
    </div>
  );
}

export function Dots({ index, count = 3 }: { index: number; count?: number }) {
  return (
    <div className="ob-dots">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className={`ob-dot ${i === index ? 'on' : ''}`} />
      ))}
    </div>
  );
}
