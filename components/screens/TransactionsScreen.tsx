'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X, Check } from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { TXN_FILTERS } from '@/lib/data';
import { fmt } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { Portal } from '@/components/Portal';
import { t } from '@/lib/i18n';

type Sort = 'recent' | 'high' | 'low';
type Type = 'all' | 'income' | 'expense';

export function TransactionsScreen({ embedded = false }: { embedded?: boolean } = {}) {
  const { txns } = useVaultr();
  const [q, setQ] = useState('');
  const [chip, setChip] = useState('All');
  const [sheet, setSheet] = useState(false);
  const [sort, setSort] = useState<Sort>('recent');
  const [type, setType] = useState<Type>('all');
  const [minAmt, setMinAmt] = useState(0);

  const advanced = sort !== 'recent' || type !== 'all' || minAmt > 0;

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list = txns.filter((tx) => {
      if (query && !tx.merchant.toLowerCase().includes(query) && !tx.category.toLowerCase().includes(query)) return false;
      if (type === 'income' && tx.type !== 'income') return false;
      if (type === 'expense' && tx.type !== 'expense') return false;
      if (Math.abs(tx.amount) < minAmt) return false;
      if (chip === 'All') return true;
      if (chip === 'Income') return tx.type === 'income';
      if (chip === 'Expenses') return tx.type === 'expense';
      return tx.category.toLowerCase() === chip.toLowerCase();
    });
    if (sort === 'high') list = [...list].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
    else if (sort === 'low') list = [...list].sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));
    return list;
  }, [txns, q, chip, type, minAmt, sort]);

  const groups = useMemo(() => {
    if (sort !== 'recent') return [{ group: '', items: filtered }];
    const order: string[] = [];
    const map: Record<string, typeof filtered> = {};
    for (const tx of filtered) {
      if (!map[tx.group]) { map[tx.group] = []; order.push(tx.group); }
      map[tx.group].push(tx);
    }
    return order.map((g) => ({ group: g, items: map[g] }));
  }, [filtered, sort]);

  const net = filtered.reduce((a, tx) => a + tx.amount, 0);

  const reset = () => { setSort('recent'); setType('all'); setMinAmt(0); };

  return (
    <div className={embedded ? '' : 'screen-pad'}>
      <div className="scr-head">
        {embedded ? <span style={{ flex: 1 }} /> : <span className="scr-title">{t('Transactions')}</span>}
        <button className={`icon-btn ${advanced ? 'accent' : ''}`} aria-label="Filter" onClick={() => setSheet(true)} style={{ position: 'relative' }}>
          <SlidersHorizontal size={19} />
          {advanced && <span style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }} />}
        </button>
      </div>

      <div className="searchbox">
        <Search size={15} style={{ color: 'var(--t3)' }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search transactions…" aria-label="Search transactions" />
      </div>

      <div className="chip-row">
        {TXN_FILTERS.map((f) => (
          <button key={f} className={`chip ${chip === f ? 'on' : ''}`} onClick={() => setChip(f)}>{f}</button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 18px 8px', fontSize: 11.5 }}>
        <span className="muted">{filtered.length} transactions{advanced ? ' · filtered' : ''}</span>
        <span className="muted">Net <strong className={net >= 0 ? 'pos' : 'neg'}>{fmt(net, { cents: true, sign: true })}</strong></span>
      </div>

      {groups.every((g) => g.items.length === 0) && (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--t3)', fontSize: 13 }}>No transactions match your filters.</div>
      )}

      {groups.map(({ group, items }) => (
        <div key={group || 'all'}>
          {group && <div className="section-label">{group}</div>}
          <div className="card" style={{ padding: 0, marginTop: group ? 0 : 4 }}>
            {items.map((tx) => (
              <div className="row tap" key={tx.id}>
                <span className="ic" style={tx.accent ? { background: 'var(--lime-bg)', color: 'var(--lime)' } : undefined}><Icon name={tx.icon} size={16} /></span>
                <div className="row-main">
                  <div className="row-t1">{tx.merchant}</div>
                  <div className="row-t2">{tx.category} · {tx.time}</div>
                </div>
                <span className={`amt ${tx.type === 'income' ? 'pos' : 'neg'}`}>{fmt(tx.amount, { cents: true, sign: true })}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {sheet && (
        <Portal>
        <div className="overlay" onClick={() => setSheet(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grip" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>Filter &amp; sort</span>
              <button className="icon-btn" onClick={() => setSheet(false)} aria-label="Close"><X size={18} /></button>
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <label>Sort by</label>
              <div className="seg">
                {([['recent', 'Recent'], ['high', 'Highest'], ['low', 'Lowest']] as [Sort, string][]).map(([s, lbl]) => (
                  <button key={s} className={`seg-btn ${sort === s ? 'on' : ''}`} onClick={() => setSort(s)}>{lbl}</button>
                ))}
              </div>
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <label>Type</label>
              <div className="seg">
                {([['all', 'All'], ['income', 'Income'], ['expense', 'Expense']] as [Type, string][]).map(([ty, lbl]) => (
                  <button key={ty} className={`seg-btn ${type === ty ? 'on' : ''}`} onClick={() => setType(ty)}>{lbl}</button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Minimum amount · {fmt(minAmt)}</label>
              <input type="range" min={0} max={200} step={10} value={minAmt} onChange={(e) => setMinAmt(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent)' }} aria-label="Minimum amount" />
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="btn btn-ghost" style={{ flex: 1, padding: 13 }} onClick={reset}>Reset</button>
              <button className="btn btn-lime" style={{ flex: 2, padding: 13 }} onClick={() => setSheet(false)}>
                <Check size={15} /> Show {filtered.length}
              </button>
            </div>
          </div>
        </div>
        </Portal>
      )}
    </div>
  );
}
