'use client';

import { Landmark, Coins, Tag, Bell, ShieldCheck } from 'lucide-react';
import { useVaultr } from '@/lib/store';
import { MainApp } from '@/components/MainApp';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { StatusBar } from '@/components/StatusBar';

export default function Page() {
  const { ready, onboarded } = useVaultr();

  return (
    <main className="app-shell">
      {/* desktop brand rail */}
      <aside className="brand-rail">
        <div className="brand-mark">
          <div className="brand-logo">
            <svg width="22" height="22" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M18 19 L32 45 L46 19" fill="none" stroke="#131313" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="brand-name">Vaultr</span>
        </div>
        <p className="brand-tag">
          Track every dollar. Watch ads, earn coins, and turn them into a free Premium month or Aussie gift cards.
        </p>
        <ul className="brand-points">
          <li><Landmark size={17} /> Bank sync across 200+ AU banks via Basiq</li>
          <li><Coins size={17} /> Earn coins with rewarded ads — 100/day cap</li>
          <li><Tag size={17} /> Live cashback feed + savings-rate finder</li>
          <li><Bell size={17} /> Bill reminders &amp; category budgets</li>
          <li><ShieldCheck size={17} /> CDR-compliant · bank-grade encryption</li>
        </ul>
        <p className="brand-foot">
          Interactive demo · Next.js 14 · AUD. Starts with the full onboarding, then a working dashboard. Everything is tappable; state is saved locally. Sign out (Settings) to replay onboarding.
        </p>
      </aside>

      {/* phone */}
      <div className="phone">
        <div className="phone-screen">
          <div className="notch" />
          {!ready ? (
            <LoadingSplash />
          ) : !onboarded ? (
            <>
              <StatusBar />
              <Onboarding />
            </>
          ) : (
            <MainApp />
          )}
          <div id="modal-root" />
        </div>
      </div>
    </main>
  );
}

function LoadingSplash() {
  return (
    <div className="splash">
      <div className="splash-logo">
        <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M18 19 L32 45 L46 19" fill="none" stroke="#131313" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="splash-name">Vaultr</div>
      <div className="splash-loader" />
    </div>
  );
}
