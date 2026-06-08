'use client';

import { Sparkles, Tag, Crown, Check, Coins } from 'lucide-react';
import { useVaultr, MILESTONES } from '@/lib/store';
import { coinStr } from '@/components/ui';

const COPY = {
  coach: {
    icon: <Sparkles size={30} />,
    title: 'Your AI money coach',
    pitch: 'Premium unlocks an AI that answers all your money questions — ask about any expense, budget or bill and get real answers from your own data.',
    bullets: ['Answers any question about your spending', 'Personalised ways to save, on demand', 'Budget & bill insights in plain English'],
  },
  deals: {
    icon: <Tag size={30} />,
    title: 'AI-picked cashback',
    pitch: 'Premium gives you AI that surfaces real deals in the exact categories you spend on — so you save more on what you already buy.',
    bullets: ['Real cashback ranked to your spending', 'Verified, scam-free AU networks', 'The more you spend, the more it finds'],
  },
};

export function PremiumLock({ variant }: { variant: 'coach' | 'deals' }) {
  const { coins, redeem, upgrade } = useVaultr();
  const c = COPY[variant];
  const premiumMilestone = MILESTONES[0];
  const canRedeem = coins >= premiumMilestone.cost;
  const short = premiumMilestone.cost - coins;

  return (
    <div className="screen-pad" style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <div className="premlock">
        <span className="premlock-badge"><Crown size={12} /> Premium</span>
        <span className="premlock-ico">{c.icon}</span>
        <h2 className="premlock-title">{c.title}</h2>
        <p className="premlock-pitch">{c.pitch}</p>

        <div className="premlock-bullets">
          {c.bullets.map((b) => (
            <div key={b} className="premlock-bullet">
              <span className="premlock-check"><Check size={13} strokeWidth={3} /></span>{b}
            </div>
          ))}
        </div>

        <button className="ob-btn" onClick={upgrade} style={{ marginTop: 4 }}>
          <Crown size={16} /> Upgrade · $4.99/mo · earn 2× coins
        </button>
        <button
          className="ob-btn ghost"
          disabled={!canRedeem}
          onClick={() => redeem(premiumMilestone)}
          style={{ marginTop: 10 }}
        >
          <Coins size={15} />
          {canRedeem ? 'Unlock free with 3,000 coins' : `${coinStr(short)} coins to unlock free`}
        </button>
        <div style={{ textAlign: 'center', fontSize: 10.5, color: 'var(--t3)', marginTop: 12 }}>
          Keep earning coins on the Earn tab — they pay for Premium.
        </div>
      </div>
    </div>
  );
}
