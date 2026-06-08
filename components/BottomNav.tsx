'use client';

import { Home, ArrowLeftRight, Gauge, Gift, Sparkles } from 'lucide-react';
import { t } from '@/lib/i18n';

export type TabId = 'home' | 'spend' | 'credit' | 'rewards' | 'coach';

const TABS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'spend', label: 'Spend', icon: ArrowLeftRight },
  { id: 'credit', label: 'Credit', icon: Gauge },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'coach', label: 'Coach', icon: Sparkles },
];

export function BottomNav({ active, onChange }: { active: TabId; onChange: (t: TabId) => void }) {
  return (
    <nav className="bottomnav">
      {TABS.map((tab) => {
        const Ico = tab.icon;
        const on = active === tab.id;
        return (
          <button
            key={tab.id}
            className={`nav-btn ${on ? 'on' : ''}`}
            onClick={() => onChange(tab.id)}
            aria-label={tab.label}
            aria-current={on ? 'page' : undefined}
          >
            <span className="nav-ico">
              <Ico size={21} strokeWidth={on ? 2.4 : 2} />
            </span>
            <span>{t(tab.label)}</span>
          </button>
        );
      })}
    </nav>
  );
}
