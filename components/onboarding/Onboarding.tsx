'use client';

import { useState } from 'react';
import {
  ArrowRight, Landmark, ShoppingCart, Banknote, Sparkles, TrendingUp, Bell,
  PieChart, Coins, Gift,
} from 'lucide-react';
import { useVaultr } from '@/lib/store';
import type { Tier } from '@/lib/types';
import { Top, Dots, type StepKey, type StepProps } from './shared';
import { LoginStep, SignupStep, VerifyStep, PinStep } from './AuthSteps';
import { PlanStep, BankStep, ConnectedStep, AllSetStep } from './SetupSteps';

export function Onboarding() {
  const { completeOnboarding } = useVaultr();
  const [stack, setStack] = useState<StepKey[]>(['splash']);
  const [plan, setPlan] = useState<Tier>('rewards');
  const [bank, setBank] = useState('');

  const step = stack[stack.length - 1];
  const go = (s: StepKey) => setStack((prev) => [...prev, s]);
  const back = () => setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  const complete = (t?: Tier) => completeOnboarding(t ?? plan);
  const skip = () => complete();

  const props: StepProps = { go, back, skip, complete, setPlan, plan, bank, setBank };

  switch (step) {
    case 'splash':
      return <Splash go={go} />;
    case 'intro1':
      return <Intro1 {...props} />;
    case 'intro2':
      return <Intro2 {...props} />;
    case 'intro3':
      return <Intro3 {...props} />;
    case 'login':
      return <LoginStep {...props} />;
    case 'signup':
      return <SignupStep {...props} />;
    case 'verify':
      return <VerifyStep {...props} />;
    case 'pin':
      return <PinStep {...props} />;
    case 'plan':
      return <PlanStep {...props} />;
    case 'bank':
      return <BankStep {...props} />;
    case 'connected':
      return <ConnectedStep {...props} />;
    case 'allset':
      return <AllSetStep {...props} />;
  }
}

/* -------------------------------------------------- Splash */
function Splash({ go }: { go: (s: StepKey) => void }) {
  return (
    <div className="splash">
      <div className="splash-logo">
        <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M18 19 L32 45 L46 19" fill="none" stroke="#131313" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="splash-name">Vaultr</div>
      <div className="splash-tag">Track · Budget · Grow</div>
      <button className="splash-go" onClick={() => go('intro1')} aria-label="Get started">
        <ArrowRight size={26} strokeWidth={2.4} />
      </button>
    </div>
  );
}

/* -------------------------------------------------- Intro shell */
function Intro({
  index, illustration, title, sub, cta, props,
}: {
  index: number;
  illustration: React.ReactNode;
  title: string;
  sub: string;
  cta: string;
  props: StepProps;
}) {
  const { go, back, skip } = props;
  return (
    <div className="ob">
      <Top onBack={index > 0 ? back : undefined} onSkip={skip} />
      <div className="ob-body center ob-center">
        {illustration}
        <h1 className="ob-title" style={{ marginTop: 6 }}>{title}</h1>
        <p className="ob-sub" style={{ maxWidth: 280, margin: '10px auto 0' }}>{sub}</p>
      </div>
      <div className="ob-foot">
        <Dots index={index} count={3} />
        <button className="ob-btn" onClick={() => go(index < 2 ? (`intro${index + 2}` as StepKey) : 'login')}>
          {cta}
        </button>
      </div>
    </div>
  );
}

function Sparkle({ top, left, right, bottom, size = 16, delay = 0 }: { top?: string; left?: string; right?: string; bottom?: string; size?: number; delay?: number }) {
  return <Sparkles className="sparkle" size={size} style={{ top, left, right, bottom, animationDelay: `${delay}s` }} aria-hidden="true" />;
}

/* -------------------------------------------------- Intro 1 */
function Intro1(props: StepProps) {
  return (
    <Intro
      index={0}
      props={props}
      title="Track every expense"
      sub="Connect your Australian bank accounts and automatically sync every transaction in real time."
      cta="Next"
      illustration={
        <div className="ill">
          <div className="float-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 10.5, color: 'var(--t2)' }}>Total balance</span>
              <Landmark size={15} style={{ color: 'var(--lime)' }} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>$2,489.75</div>
            <svg width="100%" height="38" viewBox="0 0 178 38" style={{ marginTop: 8 }} preserveAspectRatio="none" aria-hidden="true">
              <polyline points="0,30 26,22 52,26 78,12 104,18 130,6 156,14 178,4" fill="none" stroke="var(--lime)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="float-chip" style={{ top: 30, left: 6 }}>
            <ShoppingCart size={13} style={{ color: 'var(--t2)' }} /> -$43.20
          </div>
          <div className="float-chip" style={{ bottom: 34, right: 4 }}>
            <Banknote size={13} style={{ color: 'var(--lime)' }} /> +$2,100
          </div>
          <span className="coin-ill" style={{ width: 34, height: 34, bottom: 18, left: 26, fontSize: 15 }}>$</span>
          <Sparkle top="22px" right="46px" size={18} />
          <Sparkle bottom="60px" left="10px" size={13} delay={0.8} />
        </div>
      }
    />
  );
}

/* -------------------------------------------------- Intro 2 */
function Intro2(props: StepProps) {
  return (
    <Intro
      index={1}
      props={props}
      title="AI financial advisor"
      sub="Get personalised spending insights, budget alerts and smart savings tips — powered by AI."
      cta="Next"
      illustration={
        <div className="ill">
          <div className="ai-orb">
            <Sparkles size={46} strokeWidth={1.8} />
          </div>
          <div className="float-chip" style={{ top: 36, left: 4 }}>
            <TrendingUp size={13} style={{ color: 'var(--lime)' }} /> Save $120/mo
          </div>
          <div className="float-chip" style={{ bottom: 40, right: 2 }}>
            <Bell size={13} style={{ color: 'var(--orange)' }} /> Budget alert
          </div>
          <div className="float-chip" style={{ bottom: 30, left: 14 }}>
            <PieChart size={13} style={{ color: 'var(--teal)' }} /> 25% on food
          </div>
          <Sparkle top="30px" right="40px" size={18} />
          <Sparkle top="80px" right="20px" size={12} delay={0.6} />
          <Sparkle bottom="80px" left="6px" size={14} delay={1.1} />
        </div>
      }
    />
  );
}

/* -------------------------------------------------- Intro 3 */
function Intro3(props: StepProps) {
  return (
    <Intro
      index={2}
      props={props}
      title="Earn rewards"
      sub="Watch short finance tips to earn coins. Redeem them toward your subscription — the app that pays you back."
      cta="Get started"
      illustration={
        <div className="ill">
          <div className="reward-pop">
            <Coins size={28} style={{ color: 'var(--lime)' }} />
            <div style={{ fontSize: 38, fontWeight: 600, color: 'var(--lime)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>+250</div>
            <div style={{ fontSize: 11.5, color: 'var(--t2)' }}>coins earned</div>
          </div>
          <div className="float-chip" style={{ top: 40, left: 8 }}>
            <Gift size={13} style={{ color: 'var(--orange)' }} /> $5 gift card
          </div>
          <span className="coin-ill" style={{ width: 40, height: 40, top: 30, right: 24, fontSize: 17 }}>$</span>
          <span className="coin-ill" style={{ width: 28, height: 28, bottom: 30, right: 40, fontSize: 13 }}>$</span>
          <span className="coin-ill" style={{ width: 24, height: 24, bottom: 56, left: 24, fontSize: 11 }}>$</span>
          <Sparkle top="26px" left="30px" size={18} />
          <Sparkle bottom="40px" right="10px" size={13} delay={0.7} />
        </div>
      }
    />
  );
}
