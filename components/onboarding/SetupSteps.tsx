'use client';

import { useState } from 'react';
import {
  Check, ChevronRight, Search, ShieldCheck, Plus, Sparkles, Coins, PartyPopper,
  Lock, Eye, FileLock2,
} from 'lucide-react';
import { Top, type StepProps } from './shared';

/* -------------------------------------------------- Choose plan */
const FREE_FEATURES = ['Track expenses manually', '1 connected bank account', 'Basic monthly budgets', 'Savings-rate finder'];
const PREMIUM_FEATURES = ['Unlimited bank sync', 'AI insights & alerts', 'Cashback & deals feed', 'No ads', 'Priority support'];

export function PlanStep({ go, back, skip, setPlan }: StepProps) {
  const [annual, setAnnual] = useState(false);
  const price = annual ? '3.99' : '4.99';

  const choose = (t: 'free' | 'premium') => {
    setPlan(t);
    go('bank');
  };

  return (
    <div className="ob">
      <Top onBack={back} onSkip={skip} />
      <div className="ob-body">
        <h1 className="ob-title">Choose your plan</h1>
        <p className="ob-sub" style={{ marginBottom: 16 }}>Start free, upgrade anytime.</p>

        <div className="seg" style={{ maxWidth: 200, margin: '0 auto 18px' }}>
          <button className={`seg-btn ${!annual ? 'on' : ''}`} onClick={() => setAnnual(false)}>Monthly</button>
          <button className={`seg-btn ${annual ? 'on' : ''}`} onClick={() => setAnnual(true)}>Annual</button>
        </div>

        {/* Premium (featured) */}
        <div className="plan-card featured" style={{ marginBottom: 12 }}>
          <span className="plan-badge">Most popular</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--lime)' }}>PREMIUM</span>
          </div>
          <div className="plan-price" style={{ margin: '4px 0 10px' }}>
            ${price}<span style={{ fontSize: 13, color: 'var(--t2)', fontWeight: 400 }}>/mo{annual ? ' · billed yearly' : ''}</span>
          </div>
          <div style={{ marginBottom: 12 }}>
            {PREMIUM_FEATURES.map((f) => (
              <div className="plan-feat" key={f}><Check size={15} strokeWidth={3} /> {f}</div>
            ))}
          </div>
          <button className="ob-btn" onClick={() => choose('premium')}>Start Premium</button>
        </div>

        {/* Free */}
        <div className="plan-card">
          <span style={{ fontSize: 13, fontWeight: 600 }}>FREE</span>
          <div className="plan-price" style={{ margin: '4px 0 10px' }}>
            $0<span style={{ fontSize: 13, color: 'var(--t2)', fontWeight: 400 }}>/forever</span>
          </div>
          <div style={{ marginBottom: 12 }}>
            {FREE_FEATURES.map((f) => (
              <div className="plan-feat" key={f}><Check size={15} strokeWidth={3} style={{ color: 'var(--t3)' }} /> {f}</div>
            ))}
          </div>
          <button className="ob-btn ghost" onClick={() => choose('free')}>Start Free</button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------- Connect bank */
const BANKS: { name: string; initials: string; bg: string; fg: string }[] = [
  { name: 'Commonwealth Bank', initials: 'CB', bg: '#FFCC00', fg: '#000' },
  { name: 'Westpac', initials: 'W', bg: '#D5002B', fg: '#fff' },
  { name: 'ANZ', initials: 'ANZ', bg: '#004165', fg: '#fff' },
  { name: 'NAB', initials: 'NAB', bg: '#E50000', fg: '#fff' },
  { name: 'Macquarie Bank', initials: 'M', bg: '#1f1f1f', fg: '#fff' },
  { name: 'ING', initials: 'ING', bg: '#FF6200', fg: '#fff' },
  { name: 'Bendigo Bank', initials: 'B', bg: '#7A1F2B', fg: '#fff' },
];

export function BankStep({ go, back, skip, setBank }: StepProps) {
  const [q, setQ] = useState('');
  const [consentData, setConsentData] = useState(false);
  const [consentTerms, setConsentTerms] = useState(false);
  const consented = consentData && consentTerms;
  const list = BANKS.filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));

  const pick = (name: string) => {
    setBank(name);
    go('connected');
  };

  // Phase 1 — CDR consent / security check before any bank can be linked
  if (!consented) {
    return (
      <div className="ob">
        <Top onBack={back} onSkip={skip} />
        <div className="ob-body">
          <span style={{ width: 64, height: 64, borderRadius: 18, background: 'var(--lime-bg)', display: 'grid', placeItems: 'center', margin: '6px auto 16px' }}>
            <Lock size={28} style={{ color: 'var(--lime)' }} />
          </span>
          <h1 className="ob-title ob-center">Your security comes first</h1>
          <p className="ob-sub ob-center" style={{ marginBottom: 18 }}>Before linking a bank, here&apos;s exactly how your data is protected.</p>

          <div className="card" style={{ margin: '0 0 16px', padding: 0 }}>
            <SecurePoint icon={<Eye size={16} />} title="Read-only access" sub="Vaultr can see transactions — never move money" />
            <SecurePoint icon={<FileLock2 size={16} />} title="Bank login never stored" sub="Basiq holds your CDR consent, not Vaultr" />
            <SecurePoint icon={<ShieldCheck size={16} />} title="256-bit encryption" sub="Data encrypted in transit and at rest" />
          </div>

          <label className="checkrow" onClick={() => setConsentData((v) => !v)} style={{ marginBottom: 12 }}>
            <span className={`checkbox ${consentData ? 'on' : ''}`}>{consentData && <Check size={13} strokeWidth={3} />}</span>
            <span>I consent to share read-only banking data via Basiq under the <span className="ob-link">Consumer Data Right</span>.</span>
          </label>
          <label className="checkrow" onClick={() => setConsentTerms((v) => !v)}>
            <span className={`checkbox ${consentTerms ? 'on' : ''}`}>{consentTerms && <Check size={13} strokeWidth={3} />}</span>
            <span>I agree to the <span className="ob-link">Terms of Service</span> and <span className="ob-link">Privacy Policy</span>.</span>
          </label>
        </div>
        <div className="ob-foot">
          <button className="ob-btn" disabled={!consented} onClick={() => setConsentData(true)}>Agree &amp; continue</button>
        </div>
      </div>
    );
  }

  // Phase 2 — pick a bank
  return (
    <div className="ob">
      <Top onBack={() => { setConsentData(false); setConsentTerms(false); }} onSkip={skip} />
      <div className="ob-body">
        <h1 className="ob-title">Connect your bank</h1>
        <p className="ob-sub" style={{ marginBottom: 16 }}>Choose your bank to securely sync transactions.</p>

        <div className="searchbox" style={{ margin: '0 0 14px' }}>
          <Search size={15} style={{ color: 'var(--t3)' }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for your bank" aria-label="Search banks" />
        </div>

        <div style={{ fontSize: 10.5, color: 'var(--t3)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
          Popular in Australia
        </div>
        <div className="card" style={{ margin: 0, padding: 0 }}>
          {list.map((b) => (
            <button key={b.name} className="bank-row" style={{ width: '100%', textAlign: 'left' }} onClick={() => pick(b.name)}>
              <span className="bank-logo" style={{ background: b.bg, color: b.fg }}>{b.initials}</span>
              <span className="row-main"><span className="row-t1">{b.name}</span></span>
              <ChevronRight size={17} style={{ color: 'var(--t3)' }} />
            </button>
          ))}
          {list.length === 0 && <div style={{ padding: 20, textAlign: 'center', color: 'var(--t3)', fontSize: 12.5 }}>No banks match “{q}”.</div>}
        </div>

        <div className="secure-note">
          <ShieldCheck size={15} style={{ color: 'var(--lime)', flexShrink: 0 }} />
          Consent active · 256-bit encryption · powered by Basiq
        </div>
      </div>
    </div>
  );
}

function SecurePoint({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="row">
      <span className="ic" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}>{icon}</span>
      <div className="row-main">
        <div className="row-t1">{title}</div>
        <div className="row-t2">{sub}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------- Bank connected */
export function ConnectedStep({ go, bank }: StepProps) {
  const bankName = bank || 'Commonwealth Bank';
  return (
    <div className="ob">
      <Top />
      <div className="ob-body center ob-center">
        <div className="check-ring">
          <svg viewBox="0 0 120 120">
            <circle className="cr-bg" cx="60" cy="60" r="52" />
            <circle className="cr-stroke" cx="60" cy="60" r="52" transform="rotate(-90 60 60)" />
            <path className="cr-check" d="M40 62 L54 76 L82 46" />
          </svg>
        </div>
        <h1 className="ob-title" style={{ marginTop: 18 }}>Bank connected!</h1>
        <p className="ob-sub" style={{ marginBottom: 22 }}>Your {bankName} account is linked. We&apos;re syncing your transactions now.</p>

        <div className="card" style={{ margin: 0, padding: 14, textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="bank-logo" style={{ background: '#FFCC00', color: '#000' }}>CB</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{bankName}</div>
              <div style={{ fontSize: 11.5, color: 'var(--t2)' }}>Everyday · ···4587</div>
            </div>
            <span className="pill" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}>Connected</span>
          </div>
          <div style={{ borderTop: '1px solid var(--bd)', marginTop: 12, paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11.5, color: 'var(--t2)' }}>Available balance</span>
            <span style={{ fontSize: 18, fontWeight: 600 }}>$24,580.50</span>
          </div>
        </div>
      </div>
      <div className="ob-foot">
        <button className="ob-btn" onClick={() => go('allset')}>Continue to dashboard</button>
        <button className="ob-btn ghost" onClick={() => go('bank')} style={{ background: 'none', color: 'var(--t2)' }}>
          <Plus size={15} /> Add another bank
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------- All set */
const CONFETTI = ['#c8f135', '#4ecdc4', '#ff9f43', '#845ec2', '#ff5252'];

export function AllSetStep({ complete, plan }: StepProps) {
  return (
    <div className="ob">
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 28 }).map((_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              background: CONFETTI[i % CONFETTI.length],
              animationDuration: `${2.4 + (i % 5) * 0.5}s`,
              animationDelay: `${(i % 7) * 0.18}s`,
            }}
          />
        ))}
      </div>
      <Top />
      <div className="ob-body center ob-center" style={{ position: 'relative', zIndex: 2 }}>
        <span style={{ width: 84, height: 84, borderRadius: 26, background: 'var(--lime-bg)', display: 'grid', placeItems: 'center', margin: '0 auto 18px', boxShadow: '0 0 50px rgba(200,241,53,0.25)' }}>
          <PartyPopper size={38} style={{ color: 'var(--lime)' }} />
        </span>
        <h1 className="ob-title">You&apos;re all set!</h1>
        <p className="ob-sub" style={{ marginBottom: 18 }}>Start your financial journey and earn rewards along the way.</p>

        <div className="welcome-badge" style={{ marginBottom: 22 }}>
          <Coins size={24} style={{ color: 'var(--lime)' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 20, fontWeight: 600, lineHeight: 1 }}>50 coins</div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>welcome bonus</div>
          </div>
        </div>

        <div className="card" style={{ margin: 0, padding: '6px 0', textAlign: 'left' }}>
          <Task label="Account created" done />
          <Task label="Bank connected" done />
          <Task label={`${plan === 'premium' ? 'Premium' : plan === 'free' ? 'Free' : 'Rewards'} plan activated`} done />
          <Task label="Set up your first budget" />
        </div>
      </div>
      <div className="ob-foot" style={{ position: 'relative', zIndex: 2 }}>
        <button className="ob-btn" onClick={() => complete(plan)}>
          <Sparkles size={16} /> Start earning
        </button>
      </div>
    </div>
  );
}

function Task({ label, done }: { label: string; done?: boolean }) {
  return (
    <div className="task-row">
      <span className={`task-check ${done ? 'done' : ''}`}>{done && <Check size={15} strokeWidth={3} />}</span>
      <span style={{ fontSize: 13, color: done ? 'var(--t2)' : 'var(--tx)', textDecoration: done ? 'line-through' : 'none' }}>{label}</span>
    </div>
  );
}
