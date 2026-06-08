'use client';

import { useState } from 'react';
import { TransactionsScreen } from '@/components/screens/TransactionsScreen';
import { BillsScreen } from '@/components/screens/BillsScreen';
import { t } from '@/lib/i18n';

// Merged Spend hub: Transactions + Bills under one tab.
export function SpendScreen({ initial = 'txns' }: { initial?: 'txns' | 'bills' }) {
  const [view, setView] = useState<'txns' | 'bills'>(initial);
  return (
    <div className="screen-pad">
      <div className="scr-head">
        <span className="scr-title">{t('Spend')}</span>
      </div>
      <div className="seg" style={{ margin: '0 14px 10px' }}>
        <button className={`seg-btn ${view === 'txns' ? 'on' : ''}`} onClick={() => setView('txns')}>{t('Transactions')}</button>
        <button className={`seg-btn ${view === 'bills' ? 'on' : ''}`} onClick={() => setView('bills')}>{t('Bills')}</button>
      </div>
      {view === 'txns' ? <TransactionsScreen embedded /> : <BillsScreen embedded />}
    </div>
  );
}
