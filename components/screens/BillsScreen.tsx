'use client';

import { useState } from 'react';
import { Plus, AlertCircle, ChevronRight, Check, X, Pencil, Minus } from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { BILL_BUDGET } from '@/lib/data';
import { fmt, Ring, Progress } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { Portal } from '@/components/Portal';
import { t } from '@/lib/i18n';
import type { Bill, BudgetCat } from '@/lib/types';

const urgency = (d: number) =>
  d <= 3 ? { bg: 'var(--red-bg)', c: 'var(--red)' } : d <= 6 ? { bg: 'var(--orange-bg)', c: 'var(--orange)' } : { bg: 'var(--s2)', c: 'var(--t2)' };

export function BillsScreen({ embedded = false }: { embedded?: boolean } = {}) {
  const { bills, toggleBillPaid, addBill, tier, pushToast, budgets, setBudgetGoal } = useVaultr();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<BudgetCat | null>(null);

  const activeCount = bills.filter((b) => !b.paid).length;
  const usedPct = Math.round((BILL_BUDGET.used / BILL_BUDGET.total) * 100);
  const remaining = BILL_BUDGET.total - BILL_BUDGET.used;
  const overCat = budgets.find((c) => c.spent > c.budget);
  const sorted = [...bills].sort((a, b) => Number(a.paid) - Number(b.paid) || a.daysUntil - b.daysUntil);

  const onAddClick = () => {
    if (tier === 'free' && activeCount >= 3) {
      pushToast({ kind: 'error', msg: 'Free tier limit reached', sub: 'Upgrade for unlimited bill reminders' });
      return;
    }
    setAdding(true);
  };

  return (
    <div className={embedded ? '' : 'screen-pad'}>
      <div className="scr-head">
        {embedded ? <span style={{ flex: 1 }} /> : <span className="scr-title">{t('Bills')}</span>}
        <button className="icon-btn accent" onClick={onAddClick} aria-label="Add bill"><Plus size={18} /></button>
      </div>

      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Ring pct={usedPct} value={`${usedPct}%`} label="budget used" />
        <div>
          <div style={{ fontSize: 11.5, color: 'var(--t2)', marginBottom: 4 }}>Bill usage this month</div>
          <div style={{ fontSize: 23, fontWeight: 600, color: 'var(--lime)' }}>{fmt(BILL_BUDGET.used, { cents: true })}</div>
          <div style={{ fontSize: 11.5, color: 'var(--t2)', marginTop: 2 }}>Remaining: {fmt(remaining)}</div>
          <div style={{ fontSize: 10.5, color: 'var(--t3)', marginTop: 2 }}>{BILL_BUDGET.daysLeft} days left</div>
        </div>
      </div>

      {overCat && (
        <div className="banner banner-red">
          <AlertCircle size={18} style={{ color: 'var(--red)', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--red)' }}>Overspending alert</div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 1 }}>{overCat.name} exceeded budget by {fmt(overCat.spent - overCat.budget)}</div>
          </div>
          <button onClick={() => setEditing(overCat)} aria-label="Adjust budget"><ChevronRight size={15} style={{ color: 'var(--red)' }} /></button>
        </div>
      )}

      <div className="section-label">Due soon</div>
      <div className="card" style={{ padding: 0 }}>
        {sorted.map((b) => {
          const u = urgency(b.daysUntil);
          return (
            <div className="row" key={b.id} style={b.paid ? { opacity: 0.55 } : undefined}>
              <button onClick={() => toggleBillPaid(b.id)} aria-label={b.paid ? 'Mark unpaid' : 'Mark paid'} className="ic" style={b.paid ? { background: 'var(--lime-bg)', color: 'var(--lime)' } : undefined}>
                {b.paid ? <Check size={16} /> : <Icon name={b.icon} size={16} />}
              </button>
              <div className="row-main">
                <div className="row-t1" style={b.paid ? { textDecoration: 'line-through' } : undefined}>{b.name}</div>
                <div className="row-t2">{b.frequency}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="amt">{b.amountApprox ? '~' : ''}{fmt(b.amount, { cents: !b.amountApprox })}</div>
                {b.paid ? (
                  <span className="pill" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}>Paid</span>
                ) : (
                  <span className="pill" style={{ background: u.bg, color: u.c }}>{b.daysUntil} days</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="section-head">
        <h3 style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.09em', textTransform: 'uppercase', color: 'var(--t3)' }}>Budget categories</h3>
        <span style={{ fontSize: 10.5, color: 'var(--t3)' }}>tap to edit goal</span>
      </div>
      <div className="card card-pad">
        {budgets.map((c, i) => {
          const pct = Math.round((c.spent / c.budget) * 100);
          const over = c.spent > c.budget;
          return (
            <button key={c.name} onClick={() => setEditing(c)} style={{ width: '100%', textAlign: 'left', background: 'none', display: 'block', marginBottom: i === budgets.length - 1 ? 0 : 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5, alignItems: 'center' }}>
                <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>{c.name} <Pencil size={11} style={{ color: 'var(--t3)' }} /></span>
                <span style={{ color: over ? 'var(--red)' : 'var(--tx)' }}>{fmt(c.spent)} / {fmt(c.budget)} {over && `↑${pct}%`}</span>
              </div>
              <Progress pct={pct} color={c.color} />
            </button>
          );
        })}
      </div>

      {adding && <AddBillSheet onClose={() => setAdding(false)} onSave={addBill} />}
      {editing && <EditBudgetSheet cat={budgets.find((b) => b.name === editing.name) ?? editing} onClose={() => setEditing(null)} onChange={setBudgetGoal} />}
    </div>
  );
}

/* ---------------------------------------- edit budget goal */
function EditBudgetSheet({ cat, onClose, onChange }: { cat: BudgetCat; onClose: () => void; onChange: (name: string, budget: number) => void }) {
  const max = Math.max(Math.ceil((cat.spent * 1.8) / 50) * 50, 500);
  const pct = Math.round((cat.spent / cat.budget) * 100);
  const over = cat.spent > cat.budget;
  const nudge = (d: number) => onChange(cat.name, Math.max(50, cat.budget + d));

  return (
    <Portal>
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{cat.name} budget</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 6 }}>
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em' }}>{fmt(cat.budget)}</div>
          <div style={{ fontSize: 11.5, color: over ? 'var(--red)' : 'var(--t2)', marginTop: 2 }}>
            {fmt(cat.spent)} spent · {over ? `${fmt(cat.spent - cat.budget)} over` : `${fmt(cat.budget - cat.spent)} left`} ({pct}%)
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0 6px' }}>
          <button className="icon-btn" style={{ background: 'var(--s2)' }} onClick={() => nudge(-50)} aria-label="Decrease"><Minus size={18} /></button>
          <input
            type="range" min={50} max={max} step={10} value={Math.min(cat.budget, max)}
            onChange={(e) => onChange(cat.name, Number(e.target.value))}
            style={{ flex: 1, accentColor: 'var(--accent)' }} aria-label={`${cat.name} budget`}
          />
          <button className="icon-btn" style={{ background: 'var(--s2)' }} onClick={() => nudge(50)} aria-label="Increase"><Plus size={18} /></button>
        </div>

        <Progress pct={pct} color={over ? 'var(--red)' : cat.color} />

        <div style={{ display: 'flex', gap: 8, margin: '16px 0 4px' }}>
          {[cat.spent, Math.ceil((cat.spent * 1.1) / 10) * 10, Math.ceil((cat.spent * 1.25) / 10) * 10].map((v, idx) => (
            <button key={idx} className="chip" onClick={() => onChange(cat.name, v)} style={{ flex: 1, textAlign: 'center', justifyContent: 'center' }}>{fmt(v)}</button>
          ))}
        </div>

        <button className="btn btn-lime btn-block" onClick={onClose} style={{ marginTop: 14, padding: 13 }}>Done</button>
      </div>
    </div>
    </Portal>
  );
}

/* ---------------------------------------- add bill */
function AddBillSheet({ onClose, onSave }: { onClose: () => void; onSave: (b: Omit<Bill, 'id' | 'paid'>) => void }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<Bill['frequency']>('Monthly');
  const [days, setDays] = useState('7');
  const valid = name.trim().length > 0 && Number(amount) > 0;

  const save = () => {
    if (!valid) return;
    onSave({ name: name.trim(), amount: Number(amount), frequency, daysUntil: Math.max(0, Number(days) || 0), icon: 'cash' });
    onClose();
  };

  return (
    <Portal>
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>New bill reminder</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="field"><label>Bill name</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Disney+" autoFocus /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="field"><label>Amount</label><input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" inputMode="decimal" /></div>
          <div className="field"><label>Due in (days)</label><input value={days} onChange={(e) => setDays(e.target.value)} inputMode="numeric" /></div>
        </div>
        <div className="field"><label>Frequency</label>
          <select value={frequency} onChange={(e) => setFrequency(e.target.value as Bill['frequency'])}>
            <option>Weekly</option><option>Monthly</option><option>Quarterly</option><option>Annual</option>
          </select>
        </div>
        <button className="btn btn-lime btn-block" disabled={!valid} onClick={save} style={{ marginTop: 6, padding: '13px' }}>Add reminder</button>
      </div>
    </div>
    </Portal>
  );
}
