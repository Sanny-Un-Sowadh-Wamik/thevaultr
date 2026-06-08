'use client';

import { Info, TrendingUp, Lightbulb, ShieldCheck } from 'lucide-react';
import { CREDIT } from '@/lib/data';
import { Ring, Progress } from '@/components/ui';
import { TrendChart } from '@/components/Chart';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function CreditScreen() {
  const c = CREDIT;
  const pct = ((c.score - c.min) / (c.max - c.min)) * 100;
  const now = new Date();
  const labels = c.history.map((_, i) => MON[(now.getMonth() - (c.history.length - 1 - i) + 12) % 12]);

  return (
    <div className="screen-pad">
      <div className="scr-head">
        <span className="scr-title">Credit health</span>
        <button className="icon-btn" aria-label="About credit score"><Info size={19} /></button>
      </div>

      {/* score gauge */}
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <Ring pct={pct} size={104} stroke={9} value={`${c.score}`} label={c.band} color="var(--lime)" />
        <div>
          <div style={{ fontSize: 11.5, color: 'var(--t2)' }}>Equifax score</div>
          <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--lime)' }}>{c.band}</div>
          <div style={{ fontSize: 11.5, color: 'var(--lime)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <TrendingUp size={13} /> +{c.change} pts vs last month
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--t3)', marginTop: 2 }}>{c.min}–{c.max} · updated {c.updated}</div>
        </div>
      </div>

      {/* score trend */}
      <div className="card card-pad">
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Score trend</div>
        <TrendChart values={c.history} labels={labels} height={110} format={(v) => Math.round(v).toString()} />
      </div>

      {/* factors */}
      <div className="section-label">What&apos;s affecting your score</div>
      <div className="card card-pad">
        {c.factors.map((f, i) => (
          <div key={f.name} style={{ marginBottom: i === c.factors.length - 1 ? 0 : 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
              <span style={{ fontSize: 12.5, fontWeight: 500 }}>{f.name}</span>
              <span className="pill" style={{ background: 'var(--s2)', color: 'var(--t2)' }}>{f.impact}</span>
            </div>
            <Progress pct={f.pct} color={f.color} />
            <div style={{ fontSize: 10.5, color: 'var(--t2)', marginTop: 5 }}>{f.status}</div>
          </div>
        ))}
      </div>

      {/* tips */}
      <div className="section-label">Ways to improve</div>
      <div className="card" style={{ padding: 0 }}>
        {c.tips.map((tip, i) => (
          <div className="row" key={i}>
            <span className="ic" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}><Lightbulb size={15} /></span>
            <div className="row-main"><div className="row-t2" style={{ color: 'var(--tx)', fontSize: 12.5 }}>{tip}</div></div>
          </div>
        ))}
      </div>

      <div className="secure-note" style={{ margin: '12px 14px 0' }}>
        <ShieldCheck size={15} style={{ color: 'var(--lime)', flexShrink: 0 }} />
        Soft check only — viewing your score here never affects it.
      </div>
    </div>
  );
}
