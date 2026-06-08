'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft, ChevronRight, ShieldCheck, Fingerprint, Bell, Moon, Tag,
  DollarSign, Globe, Crown, Coins, Play, LogOut, X, Check, Lock, KeyRound,
  Landmark, Plus, Download, Trash2, Smartphone, Sparkles, FileText,
} from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { USER, SUMMARY, MILESTONES } from '@/lib/data';
import { fmt, coinStr } from '@/components/ui';
import { Portal } from '@/components/Portal';
import { t, CURRENCIES, CURRENCY_CODES, LANGUAGES } from '@/lib/i18n';

const TIER_LABEL: Record<string, { label: string; color: string }> = {
  free: { label: 'Free plan', color: 'var(--t2)' },
  rewards: { label: 'Rewards member', color: 'var(--lime)' },
  premium: { label: 'Premium member', color: 'var(--lime)' },
};

export function SettingsScreen({ onClose, openAd }: { onClose: () => void; openAd: () => void }) {
  const { tier, coins, settings, setSetting, reset } = useVaultr();
  const [view, setView] = useState<'main' | 'security'>('main');
  const [picker, setPicker] = useState<null | 'currency' | 'language'>(null);
  const [upgrade, setUpgrade] = useState(false);

  if (view === 'security') return <SecurityScreen onBack={() => setView('main')} />;

  const tl = TIER_LABEL[tier];
  const credit = (coins / MILESTONES[0].cost) * 4.99;
  const savings = SUMMARY.income - SUMMARY.expense;
  const langLabel = LANGUAGES.find((l) => l.code === settings.language)?.label ?? 'English';

  return (
    <div className="screen-pad">
      <div className="scr-head">
        <button className="icon-btn" onClick={onClose} aria-label="Back"><ChevronLeft size={22} /></button>
        <span className="scr-title" style={{ fontSize: 17 }}>{t('Settings')}</span>
        <span style={{ width: 38 }} />
      </div>

      {/* profile */}
      <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'var(--lime-bg)', border: '1.5px solid var(--lime)', display: 'grid', placeItems: 'center', fontSize: 21, fontWeight: 600, color: 'var(--lime)', flexShrink: 0 }}>{USER.initial}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{USER.name}</div>
            <div style={{ fontSize: 12, color: 'var(--t2)' }}>{USER.email}</div>
            <span className="pill" style={{ background: 'var(--lime-bg)', color: tl.color, marginTop: 5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {(tier === 'premium' || tier === 'rewards') && <Crown size={10} />}{tl.label}
            </span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, borderTop: '1px solid var(--bd)', paddingTop: 14 }}>
          <Stat label="Coins" value={coinStr(coins)} />
          <Stat label="Saved / mo" value={fmt(savings)} />
          <Stat label="Member" value={USER.memberSince} />
        </div>
      </div>

      <div className="section-label">{t('Account')}</div>
      <div className="card" style={{ padding: 0 }}>
        <NavRow icon={<ShieldCheck size={17} />} title={t('Security & Privacy')} sub="Banks, biometrics, 2FA, data" onClick={() => setView('security')} />
        <ToggleRow icon={<Fingerprint size={17} />} title="Biometric login" sub="Face ID / fingerprint" on={settings.biometric} onToggle={() => setSetting('biometric', !settings.biometric)} />
        <ToggleRow icon={<Bell size={17} />} title={t('Notifications')} sub="Bills & coin milestones" on={settings.notifications} onToggle={() => setSetting('notifications', !settings.notifications)} />
      </div>

      <div className="section-label">{t('Preferences')}</div>
      <div className="card" style={{ padding: 0 }}>
        <ToggleRow icon={<Moon size={17} />} title={t('Dark mode')} on={settings.darkMode} onToggle={() => setSetting('darkMode', !settings.darkMode)} />
        <ToggleRow icon={<Tag size={17} />} title="Deal alerts" sub="New cashback & rate drops" on={settings.dealAlerts} onToggle={() => setSetting('dealAlerts', !settings.dealAlerts)} />
        <NavRow icon={<DollarSign size={17} />} title={t('Currency')} value={settings.currency} onClick={() => setPicker('currency')} />
        <NavRow icon={<Globe size={17} />} title={t('Language')} value={langLabel} onClick={() => setPicker('language')} />
      </div>

      {/* rewards */}
      <div className="section-label">{t('Rewards')}</div>
      <div style={{ margin: '0 14px 12px', padding: 16, background: 'var(--lime-bg)', border: '1px solid var(--lime-bg2)', borderRadius: 'var(--r-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--accent)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Coins size={20} style={{ color: 'var(--ink)' }} /></span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11.5, color: 'var(--t2)' }}>Your coins</div>
            <div style={{ fontSize: 22, fontWeight: 600 }}>{coinStr(coins)} <span style={{ fontSize: 12, color: 'var(--t2)', fontWeight: 400 }}>pts</span></div>
            <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 1 }}>≈ {fmt(credit, { cents: true })} subscription credit</div>
          </div>
        </div>
        {tier !== 'premium' && <button className="btn btn-lime btn-block" onClick={openAd} style={{ marginTop: 14 }}><Play size={14} /> {t('Watch ad')} · earn +10</button>}
      </div>

      {tier !== 'premium' && (
        <div style={{ margin: '0 14px 12px' }}>
          <button className="btn btn-block" onClick={() => setUpgrade(true)} style={{ background: 'var(--s1)', border: '1px solid var(--lime-bg2)', color: 'var(--lime)', padding: '13px' }}>
            <Crown size={15} /> Upgrade to Premium
          </button>
        </div>
      )}

      <div style={{ margin: '0 14px' }}>
        <button className="btn btn-block" onClick={() => { reset(); onClose(); }} style={{ color: 'var(--red)', padding: '13px' }}>
          <LogOut size={15} /> {t('Log out')}
        </button>
      </div>
      <div style={{ textAlign: 'center', fontSize: 10.5, color: 'var(--t3)', marginTop: 8 }}>Vaultr v1.0 · Made in Australia</div>

      {picker === 'currency' && (
        <PickerSheet title="Currency" onClose={() => setPicker(null)}
          options={CURRENCY_CODES.map((c) => ({ id: c, label: `${CURRENCIES[c].symbol}  ${c}`, sub: c === 'AUD' ? 'Australian Dollar' : undefined }))}
          active={settings.currency} onPick={(c) => { setSetting('currency', c); setPicker(null); }} />
      )}
      {picker === 'language' && (
        <PickerSheet title="Language" onClose={() => setPicker(null)}
          options={LANGUAGES.map((l) => ({ id: l.code, label: l.label }))}
          active={settings.language} onPick={(c) => { setSetting('language', c); setPicker(null); }} />
      )}
      {upgrade && <UpgradeSheet onClose={() => setUpgrade(false)} />}
    </div>
  );
}

/* ---------------------------------------- Security & Privacy */
function SecurityScreen({ onBack }: { onBack: () => void }) {
  const { settings, setSetting, pushToast } = useVaultr();
  const [twoFA, setTwoFA] = useState(true);
  const [appLock, setAppLock] = useState(true);
  const [banks, setBanks] = useState([
    { name: 'Commonwealth Bank', mask: '4587', initials: 'CB', bg: '#FFCC00', fg: '#000' },
  ]);

  const addBank = () => {
    const pool = [
      { name: 'Westpac', mask: '8821', initials: 'W', bg: '#D5002B', fg: '#fff' },
      { name: 'ING', mask: '3390', initials: 'ING', bg: '#FF6200', fg: '#fff' },
      { name: 'ANZ', mask: '1043', initials: 'ANZ', bg: '#004165', fg: '#fff' },
    ];
    const next = pool.find((p) => !banks.some((b) => b.name === p.name));
    if (!next) return pushToast({ kind: 'info', msg: 'All demo banks linked' });
    setBanks((b) => [...b, next]);
    pushToast({ kind: 'success', msg: `${next.name} connected`, sub: 'Consent granted via Basiq' });
  };

  return (
    <div className="screen-pad">
      <div className="scr-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back"><ChevronLeft size={22} /></button>
        <span className="scr-title" style={{ fontSize: 17 }}>Security &amp; Privacy</span>
        <span style={{ width: 38 }} />
      </div>

      <div className="secure-note" style={{ margin: '0 14px 12px' }}>
        <ShieldCheck size={15} style={{ color: 'var(--lime)', flexShrink: 0 }} />
        256-bit encryption · Vaultr never stores your bank login — Basiq holds CDR consent.
      </div>

      <div className="section-label">Connected banks</div>
      <div className="card" style={{ padding: 0 }}>
        {banks.map((b) => (
          <div className="row" key={b.name}>
            <span className="bank-logo" style={{ width: 34, height: 34, borderRadius: 9, background: b.bg, color: b.fg, fontSize: 12 }}>{b.initials}</span>
            <div className="row-main">
              <div className="row-t1">{b.name}</div>
              <div className="row-t2">Everyday · ···{b.mask}</div>
            </div>
            <span className="pill" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}>Active</span>
          </div>
        ))}
        <button className="row tap" onClick={addBank} style={{ width: '100%', textAlign: 'left' }}>
          <span className="ic" style={{ background: 'var(--lime-bg)', color: 'var(--lime)' }}><Plus size={16} /></span>
          <div className="row-main"><div className="row-t1" style={{ color: 'var(--lime)' }}>Connect another bank</div><div className="row-t2">200+ AU banks via Basiq</div></div>
          <ChevronRight size={16} style={{ color: 'var(--t3)' }} />
        </button>
      </div>

      <div className="section-label">Sign-in security</div>
      <div className="card" style={{ padding: 0 }}>
        <ToggleRow icon={<Fingerprint size={17} />} title="Biometric login" sub="Face ID / fingerprint" on={settings.biometric} onToggle={() => setSetting('biometric', !settings.biometric)} />
        <ToggleRow icon={<Smartphone size={17} />} title="App lock" sub="Require PIN on every open" on={appLock} onToggle={() => setAppLock((v) => !v)} />
        <ToggleRow icon={<KeyRound size={17} />} title="Two-factor authentication" sub="SMS code on new devices" on={twoFA} onToggle={() => setTwoFA((v) => !v)} />
        <NavRow icon={<Lock size={17} />} title="Change PIN" onClick={() => pushToast({ kind: 'info', msg: 'PIN change', sub: 'Enter your current PIN to continue' })} />
      </div>

      <div className="section-label">Privacy &amp; data</div>
      <div className="card" style={{ padding: 0 }}>
        <NavRow icon={<FileText size={17} />} title="CDR consent" sub="Manage open-banking permissions" value="Active" onClick={() => pushToast({ kind: 'info', msg: 'CDR consent active', sub: 'Expires in 88 days · renew anytime' })} />
        <NavRow icon={<Download size={17} />} title="Download my data" onClick={() => pushToast({ kind: 'success', msg: 'Export requested', sub: "We'll email your data within 24h" })} />
        <NavRow icon={<FileText size={17} />} title="Privacy policy" onClick={() => pushToast({ kind: 'info', msg: 'Opening privacy policy' })} />
        <button className="row tap" onClick={() => pushToast({ kind: 'error', msg: 'Delete account', sub: 'This is permanent — confirm in email' })} style={{ width: '100%', textAlign: 'left' }}>
          <span className="ic" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}><Trash2 size={16} /></span>
          <div className="row-main"><div className="row-t1" style={{ color: 'var(--red)' }}>Delete account</div></div>
        </button>
      </div>
      <div style={{ height: 8 }} />
    </div>
  );
}

/* ---------------------------------------- Upgrade carousel */
const SLIDES = [
  { icon: <Landmark size={30} />, title: 'Unlimited bank sync', desc: 'Connect every account and refresh in real time.' },
  { icon: <Sparkles size={30} />, title: 'AI insights & alerts', desc: 'Personalised tips, overspend warnings, smart goals.' },
  { icon: <Tag size={30} />, title: 'Cashback & no ads', desc: 'Full deals feed, zero interruptions, more savings.' },
  { icon: <Crown size={30} />, title: 'Priority everything', desc: 'Faster support and early access to new features.' },
];

function UpgradeSheet({ onClose }: { onClose: () => void }) {
  const { upgrade, coins, redeem } = useVaultr();
  const premium = MILESTONES[0];
  const canRedeem = coins >= premium.cost;
  const [i, setI] = useState(0);
  const [annual, setAnnual] = useState(true);
  const drag = useRef<{ x: number } | null>(null);
  const price = annual ? '3.99' : '4.99';

  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % SLIDES.length), 3600);
    return () => clearInterval(id);
  }, []);

  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);

  return (
    <Portal>
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7 }}><Crown size={17} style={{ color: 'var(--lime)' }} /> Vaultr Premium</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div
          className="upsell"
          onPointerDown={(e) => (drag.current = { x: e.clientX })}
          onPointerUp={(e) => {
            if (!drag.current) return;
            const dx = e.clientX - drag.current.x;
            if (dx > 40) go(i - 1);
            else if (dx < -40) go(i + 1);
            drag.current = null;
          }}
        >
          <div className="upsell-track" style={{ transform: `translateX(-${i * 100}%)` }}>
            {SLIDES.map((s, idx) => (
              <div className="upsell-slide" key={idx}>
                <span className="upsell-ico">{s.icon}</span>
                <div style={{ fontSize: 18, fontWeight: 600, marginTop: 14 }}>{s.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--t2)', marginTop: 6, lineHeight: 1.5, maxWidth: 260 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="ob-dots" style={{ margin: '14px 0 18px' }}>
          {SLIDES.map((_, idx) => <span key={idx} className={`ob-dot ${idx === i ? 'on' : ''}`} onClick={() => go(idx)} style={{ cursor: 'pointer' }} />)}
        </div>

        <div className="seg" style={{ marginBottom: 14 }}>
          <button className={`seg-btn ${!annual ? 'on' : ''}`} onClick={() => setAnnual(false)}>Monthly · $4.99</button>
          <button className={`seg-btn ${annual ? 'on' : ''}`} onClick={() => setAnnual(true)}>Annual · $3.99/mo</button>
        </div>

        <button className="ob-btn" onClick={() => { upgrade(); onClose(); }}>
          Start Premium · ${price}/mo
        </button>
        <button className="ob-btn ghost" disabled={!canRedeem} onClick={() => { if (redeem(premium)) onClose(); }} style={{ marginTop: 10 }}>
          <Coins size={15} /> {canRedeem ? `Pay with ${premium.cost.toLocaleString()} coins` : `${coinStr(premium.cost - coins)} more coins to unlock`}
        </button>
        <div style={{ textAlign: 'center', fontSize: 10.5, color: 'var(--t3)', marginTop: 10 }}>
          {annual ? 'Billed $47.88/year · cancel anytime' : 'Cancel anytime · 7-day free trial'}
        </div>
      </div>
    </div>
    </Portal>
  );
}

/* ---------------------------------------- shared bits */
function PickerSheet({ title, options, active, onPick, onClose }: {
  title: string; options: { id: string; label: string; sub?: string }[]; active: string; onPick: (id: string) => void; onClose: () => void;
}) {
  return (
    <Portal>
    <div className="overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{title}</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="card" style={{ margin: 0, padding: 0 }}>
          {options.map((o) => (
            <button key={o.id} className="row tap" onClick={() => onPick(o.id)} style={{ width: '100%', textAlign: 'left' }}>
              <div className="row-main">
                <div className="row-t1">{o.label}</div>
                {o.sub && <div className="row-t2">{o.sub}</div>}
              </div>
              {active === o.id && <Check size={17} style={{ color: 'var(--lime)' }} />}
            </button>
          ))}
        </div>
      </div>
    </div>
    </Portal>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ textAlign: 'center', background: 'var(--s2)', borderRadius: 'var(--r-sm)', padding: '9px 4px' }}>
      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{value}</div>
      <div style={{ fontSize: 10, color: 'var(--t3)', marginTop: 2 }}>{label}</div>
    </div>
  );
}

function NavRow({ icon, title, sub, value, onClick }: { icon: React.ReactNode; title: string; sub?: string; value?: string; onClick?: () => void }) {
  return (
    <button className="row tap" onClick={onClick} style={{ width: '100%', textAlign: 'left' }}>
      <span className="ic">{icon}</span>
      <div className="row-main">
        <div className="row-t1">{title}</div>
        {sub && <div className="row-t2">{sub}</div>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--t2)' }}>
        {value && <span style={{ fontSize: 12.5 }}>{value}</span>}
        <ChevronRight size={16} style={{ color: 'var(--t3)' }} />
      </div>
    </button>
  );
}

function ToggleRow({ icon, title, sub, on, onToggle }: { icon: React.ReactNode; title: string; sub?: string; on: boolean; onToggle: () => void }) {
  return (
    <div className="row">
      <span className="ic">{icon}</span>
      <div className="row-main">
        <div className="row-t1">{title}</div>
        {sub && <div className="row-t2">{sub}</div>}
      </div>
      <button className={`toggle ${on ? 'on' : ''}`} onClick={onToggle} aria-pressed={on} aria-label={title} />
    </div>
  );
}
