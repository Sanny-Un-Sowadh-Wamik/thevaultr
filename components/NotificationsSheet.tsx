'use client';

import { useState } from 'react';
import { X, Bell, Coins, AlertTriangle, Tag, ShieldCheck, Crown } from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { Portal } from '@/components/Portal';
import { coinStr } from '@/components/ui';
import { money } from '@/lib/i18n';

interface Notif { id: string; icon: React.ReactNode; tint: string; title: string; body: string; time: string; }

export function NotificationsSheet({ onClose }: { onClose: () => void }) {
  const { bills, budgets, coins, tier } = useVaultr();
  const [readAll, setReadAll] = useState(false);

  const nextBill = [...bills].filter((b) => !b.paid).sort((a, b) => a.daysUntil - b.daysUntil)[0];
  const over = budgets.find((b) => b.spent > b.budget);
  const toPremium = Math.max(0, 3000 - coins);

  const items: Notif[] = [];
  if (nextBill) items.push({ id: 'n-bill', icon: <Bell size={15} />, tint: 'var(--c-orange)', title: `${nextBill.name} due soon`, body: `${money(nextBill.amount, { cents: true })} due in ${nextBill.daysUntil} days`, time: '2h' });
  items.push({ id: 'n-coins', icon: <Coins size={15} />, tint: 'var(--c-lime)', title: 'Coins update', body: toPremium > 0 ? `${coinStr(toPremium)} coins to a free Premium month` : 'You can redeem Premium now 🎉', time: '5h' });
  if (over) items.push({ id: 'n-over', icon: <AlertTriangle size={15} />, tint: 'var(--c-red)', title: 'Overspending alert', body: `${over.name} is ${money(over.spent - over.budget)} over budget`, time: '1d' });
  items.push({ id: 'n-deal', icon: <Tag size={15} />, tint: 'var(--c-teal)', title: 'New cashback', body: tier === 'premium' ? 'Crocs jumped to 14% on Cashrewards' : 'Go Premium to unlock AI-picked cashback', time: '1d' });
  if (tier !== 'premium') items.push({ id: 'n-prem', icon: <Crown size={15} />, tint: 'var(--c-purple)', title: 'Premium perk', body: 'Subscribers earn 2× coins on every ad', time: '2d' });
  items.push({ id: 'n-bank', icon: <ShieldCheck size={15} />, tint: 'var(--c-lime)', title: 'Bank synced', body: 'Commonwealth Bank balance refreshed', time: '2d' });

  const unread = readAll ? 0 : Math.min(3, items.length);

  return (
    <Portal>
      <div className="overlay" onClick={onClose}>
        <div className="sheet" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '82%' }}>
          <div className="sheet-grip" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7 }}>
              Notifications
              {unread > 0 && <span className="pill" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}>{unread} new</span>}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button className="ob-skip" onClick={() => setReadAll(true)} style={{ fontSize: 11.5 }}>Mark all read</button>
              <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
            </div>
          </div>

          <div className="card" style={{ margin: 0, padding: 0 }}>
            {items.map((n, idx) => (
              <div className="row" key={n.id}>
                <span className="ic" style={{ background: `color-mix(in srgb, ${n.tint} 16%, transparent)`, color: n.tint }}>{n.icon}</span>
                <div className="row-main">
                  <div className="row-t1">{n.title}</div>
                  <div className="row-t2">{n.body}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 10.5, color: 'var(--t3)' }}>{n.time}</div>
                  {!readAll && idx < 3 && <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', marginTop: 4 }} />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Portal>
  );
}
