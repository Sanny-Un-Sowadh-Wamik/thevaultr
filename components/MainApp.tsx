'use client';

import { useEffect, useState } from 'react';
import { StatusBar } from '@/components/StatusBar';
import { BottomNav, type TabId } from '@/components/BottomNav';
import { Toasts } from '@/components/Toasts';
import { WatchAdModal } from '@/components/WatchAdModal';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { TransactionsScreen } from '@/components/screens/TransactionsScreen';
import { BillsScreen } from '@/components/screens/BillsScreen';
import { RewardsScreen } from '@/components/screens/RewardsScreen';
import { CoachScreen } from '@/components/screens/CoachScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { useVaultr } from '@/lib/store';
import { COIN_RULES } from '@/lib/data';

export function MainApp() {
  const { watchAd, boost, setBoost, adsLeft, coinsLeftToday, canEarn, coinMultiplier } = useVaultr();
  const [tab, setTab] = useState<TabId>('home');
  const [settings, setSettings] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const [adKey, setAdKey] = useState(0); // remount key → plays the next video
  const [boostCount, setBoostCount] = useState(0);
  const [burst, setBurst] = useState<number | null>(null);

  const perReward = COIN_RULES.perAd * coinMultiplier;

  const openAd = () => {
    setBoostCount(0);
    setAdKey((k) => k + 1);
    setAdOpen(true);
  };
  const openSettings = () => setSettings(true);
  const closeSettings = () => setSettings(false);

  // Boost toggled on → open the rewarded-ad modal and play back-to-back.
  useEffect(() => {
    if (!boost) return;
    if (!canEarn || adsLeft <= 0 || coinsLeftToday <= 0) {
      setBoost(false);
      return;
    }
    setBoostCount(1);
    setAdKey((k) => k + 1);
    setAdOpen(true);
    // intentionally only react to `boost` toggling
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boost]);

  const closeAd = () => {
    setAdOpen(false);
    if (boost) setBoost(false);
  };

  const onNav = (t: TabId) => {
    setSettings(false);
    setTab(t);
  };

  const claim = () => {
    const r = watchAd();
    if (r.ok) {
      setBurst(r.reward);
      setTimeout(() => setBurst(null), 1100);
    }
    if (boost) {
      const more = r.ok && adsLeft > 1 && coinsLeftToday > r.reward;
      if (more) {
        setBoostCount((c) => c + 1);
        setAdKey((k) => k + 1); // roll into the next video
      } else {
        setAdOpen(false);
        setBoost(false);
      }
    } else {
      setAdOpen(false);
    }
  };

  const screenKey = settings ? 'settings' : tab;

  return (
    <>
      <StatusBar />

      <div className="screen" key={screenKey}>
        {settings ? (
          <SettingsScreen onClose={closeSettings} openAd={openAd} />
        ) : tab === 'home' ? (
          <HomeScreen go={onNav} openAd={openAd} openSettings={openSettings} />
        ) : tab === 'spend' ? (
          <TransactionsScreen />
        ) : tab === 'bills' ? (
          <BillsScreen />
        ) : tab === 'rewards' ? (
          <RewardsScreen openAd={openAd} />
        ) : (
          <CoachScreen />
        )}
      </div>

      <BottomNav active={settings ? 'home' : tab} onChange={onNav} />

      <Toasts />

      {burst !== null && (
        <div className="coin-burst">
          <div className="coin-fly">+{burst}</div>
        </div>
      )}

      <WatchAdModal key={adKey} open={adOpen} auto={boost} reward={perReward} count={boostCount} onClose={closeAd} onClaim={claim} />
    </>
  );
}
