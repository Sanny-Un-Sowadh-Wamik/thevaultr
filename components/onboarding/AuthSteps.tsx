'use client';

import { useEffect, useRef, useState } from 'react';
import { Apple, Mail, Lock, Fingerprint, Delete, Check, ShieldCheck } from 'lucide-react';
import { Top, type StepProps } from './shared';

/* -------------------------------------------------- Login */
export function LoginStep({ go, back, complete }: StepProps) {
  const [email, setEmail] = useState('wamik@vaultr.app');
  const [pw, setPw] = useState('••••••••');

  return (
    <div className="ob">
      <Top onBack={back} />
      <div className="ob-body center">
        <div className="seg">
          <button className="seg-btn on">Log In</button>
          <button className="seg-btn" onClick={() => go('signup')}>Sign Up</button>
        </div>
        <h1 className="ob-title">Welcome back</h1>
        <p className="ob-sub" style={{ marginBottom: 22 }}>Sign in to pick up where you left off.</p>

        <div className="field">
          <label>Email address</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
        </div>
        <div className="field">
          <label>Password</label>
          <input value={pw} onChange={(e) => setPw(e.target.value)} type="password" />
        </div>

        <div className="divider">or continue with</div>
        <div className="social-row">
          <button className="social-btn" onClick={() => complete()}>
            <Apple size={16} /> Apple
          </button>
          <button className="social-btn" onClick={() => complete()}>
            <span style={{ fontWeight: 700, color: '#4285F4' }}>G</span> Google
          </button>
        </div>
      </div>
      <div className="ob-foot">
        <button className="ob-btn" onClick={() => complete()}>Log in</button>
        <div className="ob-link-row">
          Don&apos;t have an account?{' '}
          <span className="ob-link" onClick={() => go('signup')} style={{ cursor: 'pointer' }}>Sign up</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------- Sign up */
function pwScore(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const PW_COLORS = ['var(--s3)', 'var(--red)', 'var(--orange)', 'var(--lime-dim)', 'var(--lime)'];
const PW_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export function SignupStep({ go, back, skip }: StepProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);

  const score = pwScore(pw);
  const valid = name.trim() && /\S+@\S+/.test(email) && pw.length >= 8 && pw === confirm && agree;

  return (
    <div className="ob">
      <Top onBack={back} onSkip={skip} />
      <div className="ob-body">
        <h1 className="ob-title">Create account</h1>
        <p className="ob-sub" style={{ marginBottom: 20 }}>Fill in your details to get started.</p>

        <div className="field">
          <label>Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Wamik" autoFocus />
        </div>
        <div className="field">
          <label>Email address</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@email.com" />
        </div>
        <div className="field">
          <label>Password</label>
          <input value={pw} onChange={(e) => setPw(e.target.value)} type="password" placeholder="At least 8 characters" />
          {pw.length > 0 && (
            <>
              <div className="pw-bars">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className="pw-seg" style={{ background: i <= score ? PW_COLORS[score] : 'var(--s3)' }} />
                ))}
              </div>
              <div style={{ fontSize: 10.5, color: PW_COLORS[score], marginTop: 5 }}>{PW_LABELS[score]}</div>
            </>
          )}
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} type="password" placeholder="Re-enter password" />
          {confirm.length > 0 && confirm !== pw && (
            <div style={{ fontSize: 10.5, color: 'var(--red)', marginTop: 5 }}>Passwords don&apos;t match</div>
          )}
        </div>

        <label className="checkrow" onClick={() => setAgree((a) => !a)}>
          <span className={`checkbox ${agree ? 'on' : ''}`}>{agree && <Check size={13} strokeWidth={3} />}</span>
          <span>I agree to the <span className="ob-link">Terms of Service</span> and <span className="ob-link">Privacy Policy</span></span>
        </label>
      </div>
      <div className="ob-foot">
        <button className="ob-btn" disabled={!valid} onClick={() => go('verify')}>Create account</button>
        <div className="ob-link-row">
          Already have an account?{' '}
          <span className="ob-link" onClick={() => go('login')} style={{ cursor: 'pointer' }}>Log in</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------- Verify email */
export function VerifyStep({ go, back, skip }: StepProps) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [secs, setSecs] = useState(45);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[i] = d;
    setCode(next);
    if (d && i < 5) refs.current[i + 1]?.focus();
  };
  const onKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const filled = code.every((c) => c !== '');

  return (
    <div className="ob">
      <Top onBack={back} onSkip={skip} />
      <div className="ob-body center ob-center">
        <span style={{ width: 76, height: 76, borderRadius: 22, background: 'var(--lime-bg)', display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}>
          <Mail size={32} style={{ color: 'var(--lime)' }} />
        </span>
        <h1 className="ob-title">Verify your email</h1>
        <p className="ob-sub" style={{ marginBottom: 22 }}>Enter the 6-digit code we sent to<br /><strong style={{ color: 'var(--tx)' }}>wamik@vaultr.app</strong></p>

        <div className="otp-row">
          {code.map((c, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              className={`otp-box ${c ? 'filled' : ''}`}
              value={c}
              inputMode="numeric"
              maxLength={1}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
              aria-label={`Digit ${i + 1}`}
            />
          ))}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--t3)', marginTop: 16 }}>
          {secs > 0 ? (
            <>Resend code in 0:{secs.toString().padStart(2, '0')}</>
          ) : (
            <span className="ob-link" style={{ cursor: 'pointer' }} onClick={() => setSecs(45)}>Resend code</span>
          )}
        </div>
        <div style={{ fontSize: 10.5, color: 'var(--t3)', marginTop: 8 }}>Demo — enter any 6 digits</div>
      </div>
      <div className="ob-foot">
        <button className="ob-btn" disabled={!filled} onClick={() => go('pin')}>Verify</button>
      </div>
    </div>
  );
}

/* -------------------------------------------------- Create PIN */
export function PinStep({ go, back }: StepProps) {
  const [pin, setPin] = useState('');
  const [bio, setBio] = useState(true);

  useEffect(() => {
    if (pin.length === 6) {
      const t = setTimeout(() => go('plan'), 380);
      return () => clearTimeout(t);
    }
  }, [pin, go]);

  const press = (d: string) => setPin((p) => (p.length < 6 ? p + d : p));
  const del = () => setPin((p) => p.slice(0, -1));

  return (
    <div className="ob">
      <Top onBack={back} />
      <div className="ob-body center ob-center">
        <span style={{ width: 70, height: 70, borderRadius: 20, background: 'var(--lime-bg)', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
          <Lock size={28} style={{ color: 'var(--lime)' }} />
        </span>
        <h1 className="ob-title">Create your PIN</h1>
        <p className="ob-sub" style={{ marginBottom: 18 }}>Set a 6-digit PIN to secure your account.</p>

        <div className="pin-dots">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className={`pin-dot ${i < pin.length ? 'on' : ''}`} />
          ))}
        </div>

        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} className="key" onClick={() => press(d)}>{d}</button>
          ))}
          <button className="key" aria-label="Biometric" onClick={() => setBio((b) => !b)} style={{ color: bio ? 'var(--lime)' : 'var(--t3)' }}>
            <Fingerprint size={24} />
          </button>
          <button className="key" onClick={() => press('0')}>0</button>
          <button className="key" aria-label="Delete" onClick={del} style={{ color: 'var(--t2)' }}>
            <Delete size={23} />
          </button>
        </div>
      </div>
      <div className="ob-foot">
        <div className="checkrow" style={{ justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={14} style={{ color: 'var(--lime)' }} /> Your PIN is encrypted on this device
        </div>
      </div>
    </div>
  );
}
