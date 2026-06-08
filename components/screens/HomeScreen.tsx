'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell, ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Coins, Sparkles,
  AlertTriangle, Landmark, ChevronRight, ChevronDown, Target,
} from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { SUMMARY, USER, MILESTONES, BEST_RATE, C, SPEND_PERIODS, SPEND_PERIOD_KEYS } from '@/lib/data';
import { fmt, Donut, coinStr } from '@/components/ui';
import { TrendChart } from '@/components/Chart';
import { NotificationsSheet } from '@/components/NotificationsSheet';
import { InlineAd } from '@/components/InlineAd';
import { t } from '@/lib/i18n';
import type { TabId } from '@/components/BottomNav';
import type { BudgetCat } from '@/lib/types';

function useCountUp(target: number, run: boolean, ms = 900) {
  const [v, setV] = useState(0);
  const ref = useRef<number>();
  useEffect(() => {
    if (!run) { setV(target); return; }
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - start) / ms, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) ref.current = requestAnimationFrame(step);
    };
    ref.current = requestAnimationFrame(step);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [target, run, ms]);
  return v;
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function seedRand(seed: number) {
  let s = seed % 233280;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
const RANGES = ['1W', '1M', '3M', '1Y'] as const;
type Range = (typeof RANGES)[number];

function series(range: Range) {
  const map: Record<Range, { n: number; unit: 'd' | 'w' | 'm' }> = {
    '1W': { n: 7, unit: 'd' }, '1M': { n: 30, unit: 'd' }, '3M': { n: 13, unit: 'w' }, '1Y': { n: 12, unit: 'm' },
  };
  const { n, unit } = map[range];
  const rnd = seedRand(n * 13 + unit.charCodeAt(0));
  const vals = new Array<number>(n);
  let v = SUMMARY.balance;
  for (let i = n - 1; i >= 0; i--) {
    vals[i] = Math.round(v);
    v = v * (1 - (rnd() - 0.42) * 0.035);
  }
  const labels = new Array<string>(n);
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const back = n - 1 - i;
    const d = new Date(now);
    if (unit === 'd') d.setDate(d.getDate() - back);
    else if (unit === 'w') d.setDate(d.getDate() - back * 7);
    else d.setMonth(d.getMonth() - back);
    labels[i] = unit === 'm' ? MON[d.getMonth()] : `${d.getDate()} ${MON[d.getMonth()]}`;
  }
  return { values: vals, labels };
}

export function HomeScreen({ go, openAd, openSettings }: { go: (t: TabId) => void; openAd: () => void; openSettings: () => void }) {
  const { coins, tier, budgets } = useVaultr();
  const [hidden, setHidden] = useState(false);
  const [range, setRange] = useState<Range>('1M');
  const [scrub, setScrub] = useState<number | null>(null);
  const [notif, setNotif] = useState(false);
  const [period, setPeriod] = useState<string>('month');
  const [periodOpen, setPeriodOpen] = useState(false);
  const bal = useCountUp(SUMMARY.balance, !hidden);
  const sp = SPEND_PERIODS[period];

  const trend = useMemo(() => series(range), [range]);
  const periodChange = ((trend.values[trend.values.length - 1] - trend.values[0]) / trend.values[0]) * 100;
  const shownIdx = scrub ?? trend.values.length - 1;

  const premiumCost = MILESTONES[0].cost;
  const premiumPct = Math.min(100, Math.round((coins / premiumCost) * 100));
  const adsToPremium = Math.max(0, Math.ceil((premiumCost - coins) / 10));

  return (
    <div className="screen-pad">
      {/* header */}
      <div className="scr-head">
        <button onClick={openSettings} style={{ display: 'flex', alignItems: 'center', gap: 11, background: 'none' }} aria-label="Open profile and settings">
          <div style={{ position: 'relative' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--lime-bg)', border: '1.5px solid var(--lime)', display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 600, color: 'var(--lime)' }}>{USER.initial}</div>
            <span style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)', border: '2px solid var(--bg)' }} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 11.5, color: 'var(--t2)' }}>{t('Good morning')}</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{USER.name}</div>
          </div>
        </button>
        <button className="icon-btn" onClick={() => setNotif(true)} aria-label="Notifications" style={{ position: 'relative' }}>
          <Bell size={20} />
          <span style={{ position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', border: '1.5px solid var(--bg)' }} />
        </button>
      </div>

      {/* balance */}
      <div className="card card-pad" style={{ paddingTop: 18, paddingBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
          <span style={{ fontSize: 11.5, color: 'var(--t2)' }}>{t('Total balance')}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ fontSize: 11, color: 'var(--t3)' }}>···{USER.accountMask}</span>
            <button onClick={() => setHidden((h) => !h)} aria-label="Toggle balance" style={{ color: 'var(--t3)', display: 'grid', placeItems: 'center' }}>
              {hidden ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
        <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 8 }}>
          {hidden ? '••••••' : fmt(bal, { cents: true })}
        </div>
        <span style={{ fontSize: 11.5, color: 'var(--lime)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <ArrowDownLeft size={13} style={{ transform: 'rotate(45deg)' }} /> +{SUMMARY.balanceChange}% vs last month
        </span>
      </div>

      {/* auto-playing rewarded ad — runs in this space, adds coins each spot */}
      <InlineAd />

      {/* interactive trend chart */}
      <div className="card card-pad">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Balance trend</div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 1 }}>
              {scrub != null ? trend.labels[shownIdx] : `${range} · drag to explore`}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{fmt(trend.values[shownIdx])}</div>
            <div style={{ fontSize: 11, color: periodChange >= 0 ? 'var(--lime)' : 'var(--red)' }}>
              {periodChange >= 0 ? '▲' : '▼'} {Math.abs(periodChange).toFixed(1)}%
            </div>
          </div>
        </div>
        <TrendChart values={trend.values} labels={trend.labels} format={(v) => fmt(v)} onActive={setScrub} />
        <div className="range" style={{ marginTop: 10, justifyContent: 'space-between' }}>
          {RANGES.map((r) => (
            <button key={r} className={r === range ? 'on' : ''} onClick={() => { setRange(r); setScrub(null); }} style={{ flex: 1 }}>{r}</button>
          ))}
        </div>
        <div className="chart-stats">
          <ChartStat label="High" value={Math.max(...trend.values)} />
          <ChartStat label="Low" value={Math.min(...trend.values)} />
          <ChartStat label="Average" value={Math.round(trend.values.reduce((a, b) => a + b, 0) / trend.values.length)} />
        </div>
      </div>

      {/* income / expense */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '0 14px 12px' }}>
        <div className="card" style={{ margin: 0, padding: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
            <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--lime-bg)', display: 'grid', placeItems: 'center' }}><ArrowDownLeft size={13} style={{ color: 'var(--lime)' }} /></span>
            <span style={{ fontSize: 11.5, color: 'var(--t2)' }}>{t('Income')}</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{fmt(SUMMARY.income)}</div>
          <div style={{ fontSize: 10.5, color: 'var(--lime)', marginTop: 3 }}>▲ +{SUMMARY.incomeChange}%</div>
        </div>
        <div className="card" style={{ margin: 0, padding: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
            <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--red-bg)', display: 'grid', placeItems: 'center' }}><ArrowUpRight size={13} style={{ color: 'var(--red)' }} /></span>
            <span style={{ fontSize: 11.5, color: 'var(--t2)' }}>{t('Expense')}</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{fmt(SUMMARY.expense)}</div>
          <div style={{ fontSize: 10.5, color: 'var(--red)', marginTop: 3 }}>▲ +{SUMMARY.expenseChange}%</div>
        </div>
      </div>

      {/* spending donut + period dropdown */}
      <div className="card card-pad">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{t('Spending overview')}</span>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setPeriodOpen((o) => !o)} style={{ fontSize: 11.5, color: 'var(--t2)', display: 'flex', alignItems: 'center', gap: 3 }}>
              {sp.label} <ChevronDown size={13} style={{ transform: periodOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            {periodOpen && (
              <>
                <div onClick={() => setPeriodOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
                <div className="dropdown">
                  {SPEND_PERIOD_KEYS.map((k) => (
                    <button key={k} className={`dropdown-item ${k === period ? 'on' : ''}`} onClick={() => { setPeriod(k); setPeriodOpen(false); }}>
                      {SPEND_PERIODS[k].label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Donut key={period} slices={sp.slices} size={96} label="Total" value={fmt(sp.total, { cents: period === 'today' || period === 'week' })} />
          <div className="legend">
            {sp.slices.map((s) => (
              <div className="legend-row" key={s.name}>
                <span className="lg-name"><span className="dot" style={{ background: s.color }} />{s.name}</span>
                <span style={{ fontWeight: 600 }}>{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI recommendations */}
      <Recommendations go={go} openAd={openAd} tier={tier} adsToPremium={adsToPremium} budgets={budgets} />

      {/* coins banner */}
      {tier !== 'premium' ? (
        <div className="banner banner-lime" style={{ justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--lime)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Coins size={14} /> {coinStr(coins)} coins — {premiumPct}% to Premium
            </div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>Watch {adsToPremium} more ads to earn a free month</div>
          </div>
          <button className="btn btn-lime" style={{ padding: '8px 13px', fontSize: 11.5 }} onClick={openAd}>Earn ↗</button>
        </div>
      ) : (
        <div className="banner banner-lime">
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--lime)' }}>Premium active ✦</div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>Unlimited accounts · real-time sync · no ads</div>
          </div>
        </div>
      )}

      {notif && <NotificationsSheet onClose={() => setNotif(false)} />}
    </div>
  );
}

function ChartStat({ label, value }: { label: string; value: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - start) / 700, 1);
      setV(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div className="chart-stat">
      <div className="cs-val">{fmt(Math.round(v))}</div>
      <div className="cs-lab">{label}</div>
    </div>
  );
}

function Recommendations({ go, openAd, tier, adsToPremium, budgets }: { go: (t: TabId) => void; openAd: () => void; tier: string; adsToPremium: number; budgets: BudgetCat[] }) {
  const over = budgets.find((b) => b.spent > b.budget);
  const saved = SUMMARY.income - SUMMARY.expense;
  const goal = 1500;

  const recs: { icon: React.ReactNode; tint: string; title: string; sub: string; cta: string; action: () => void }[] = [];
  if (over) {
    recs.push({
      icon: <AlertTriangle size={16} />, tint: C.red,
      title: `Rein in ${over.name}`,
      sub: `${fmt(over.spent - over.budget)} over budget — tighten the goal`,
      cta: 'Adjust', action: () => go('spend'),
    });
  }
  recs.push({
    icon: <Target size={16} />, tint: C.lime,
    title: 'Hit your savings goal',
    sub: `${fmt(saved)} saved — ${fmt(Math.max(0, goal - saved))} to reach ${fmt(goal)}/mo`,
    cta: 'Plan', action: () => go('coach'),
  });
  recs.push({
    icon: <Landmark size={16} />, tint: C.teal,
    title: `Earn ${BEST_RATE.rate}% on savings`,
    sub: `Move idle cash to ${BEST_RATE.bank} and earn more`,
    cta: 'View', action: () => go('rewards'),
  });
  if (tier !== 'premium') {
    recs.push({
      icon: <Coins size={16} />, tint: C.orange,
      title: 'Free Premium is close',
      sub: `${adsToPremium} ads from a free month of Premium`,
      cta: 'Earn', action: openAd,
    });
  }

  return (
    <div className="card" style={{ padding: 0 }}>
      <div className="section-head">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={14} style={{ color: 'var(--lime)' }} /> {t('AI recommendations')}
        </h3>
        <span style={{ fontSize: 10.5, color: 'var(--t3)' }}>for your goals</span>
      </div>
      {recs.map((r, i) => (
        <button key={i} className="row tap" onClick={r.action} style={{ width: '100%', textAlign: 'left' }}>
          <span className="ic" style={{ background: `color-mix(in srgb, ${r.tint} 15%, transparent)`, color: r.tint }}>{r.icon}</span>
          <div className="row-main">
            <div className="row-t1">{r.title}</div>
            <div className="row-t2">{r.sub}</div>
          </div>
          <span className="pill" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}>{r.cta}</span>
        </button>
      ))}
    </div>
  );
}
