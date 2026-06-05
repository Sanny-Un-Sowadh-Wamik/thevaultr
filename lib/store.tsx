'use client';

import {
  createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode,
} from 'react';
import {
  INITIAL, BILLS, TXNS, COIN_HISTORY, COIN_RULES, MILESTONES, BUDGET_CATS,
} from './data';
import type { Bill, Txn, CoinEntry, Tier, Milestone, BudgetCat } from './types';
import { setCurrency, setLang } from './i18n';

const STORAGE_KEY = 'vaultr_state_v4';

export type ToastKind = 'coin' | 'success' | 'info' | 'error';
export interface Toast {
  id: string;
  msg: string;
  sub?: string;
  kind: ToastKind;
}

interface Settings {
  biometric: boolean;
  notifications: boolean;
  darkMode: boolean;
  dealAlerts: boolean;
  currency: string;
  language: string;
}

interface State {
  tier: Tier;
  coins: number;
  earnedToday: number;
  adsToday: number;
  bills: Bill[];
  txns: Txn[];
  history: CoinEntry[];
  budgets: BudgetCat[];
  settings: Settings;
  onboarded: boolean;
  boost: boolean;
  streak: number;
  lastWatchDate: string;
}

interface Ctx extends State {
  ready: boolean;
  toasts: Toast[];
  // derived
  adsLeft: number;
  coinsLeftToday: number;
  canEarn: boolean;
  coinMultiplier: number;
  dailyCoinCap: number;
  // actions
  watchAd: (opts?: { silent?: boolean; reward?: number; ignoreAdCap?: boolean }) => { ok: boolean; reward: number };
  setBoost: (b: boolean) => void;
  redeem: (m: Milestone) => boolean;
  upgrade: () => void;
  completeOnboarding: (tier?: Tier) => void;
  toggleBillPaid: (id: string) => void;
  addBill: (b: Omit<Bill, 'id' | 'paid'>) => void;
  setBudgetGoal: (name: string, budget: number) => void;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  pushToast: (t: Omit<Toast, 'id'>) => void;
  reset: () => void;
}

const DEFAULT: State = {
  tier: INITIAL.tier,
  coins: INITIAL.coins,
  earnedToday: INITIAL.earnedToday,
  adsToday: INITIAL.adsToday,
  bills: BILLS,
  txns: TXNS,
  history: COIN_HISTORY,
  budgets: BUDGET_CATS,
  settings: {
    biometric: true,
    notifications: true,
    darkMode: true,
    dealAlerts: true,
    currency: 'AUD',
    language: 'en',
  },
  onboarded: false,
  boost: false,
  streak: 3,
  lastWatchDate: '',
};

const VaultrContext = createContext<Ctx | null>(null);

let counter = 0;
const uid = () => `${Date.now().toString(36)}${(counter++).toString(36)}`;

export const STREAK_BONUS = 5;
export const INLINE_REWARD = 0.5; // passive auto-playing ad → tiny per-spot reward
/** Local YYYY-MM-DD for today + offset days. */
function dayStr(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export { dayStr };

export function VaultrProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<State>;
        setState((s) => ({ ...s, ...saved, settings: { ...s.settings, ...saved.settings } }));
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  // persist
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, ready]);

  // apply light/dark theme to the document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.darkMode ? 'dark' : 'light');
  }, [state.settings.darkMode]);

  const removeToast = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    delete timers.current[id];
  }, []);

  const pushToast = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = uid();
      setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
      timers.current[id] = setTimeout(() => removeToast(id), 2800);
    },
    [removeToast],
  );

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  // Premium subscribers earn 2× coins; their daily cap scales too.
  const coinMultiplier = state.tier === 'premium' ? 2 : 1;
  const dailyCoinCap = COIN_RULES.dailyCoinCap * coinMultiplier;
  const adsLeft = Math.max(0, COIN_RULES.maxAdsPerDay - state.adsToday);
  const coinsLeftToday = Math.max(0, dailyCoinCap - state.earnedToday);
  const canEarn = state.tier !== 'free';

  const watchAd = useCallback((opts?: { silent?: boolean; reward?: number; ignoreAdCap?: boolean }): { ok: boolean; reward: number } => {
    if (state.tier === 'free' || (!opts?.ignoreAdCap && adsLeft <= 0) || coinsLeftToday <= 0) {
      return { ok: false, reward: 0 };
    }
    const base = opts?.reward ?? COIN_RULES.perAd * coinMultiplier;
    const reward = Math.min(base, coinsLeftToday);

    // daily streak — first ad of the day extends the streak and grants a bonus
    const today = dayStr();
    const firstToday = state.lastWatchDate !== today;
    const consecutive = state.lastWatchDate === dayStr(-1) || state.lastWatchDate === '';
    const newStreak = firstToday ? (consecutive ? state.streak + 1 : 1) : state.streak;
    const bonus = firstToday ? STREAK_BONUS : 0;

    const entries: CoinEntry[] = [{ id: uid(), label: 'Ad watched', when: 'just now', delta: reward, icon: 'play' }];
    if (bonus) entries.unshift({ id: uid(), label: `${newStreak}-day streak bonus`, when: 'just now', delta: bonus, icon: 'coins' });

    setState((s) => ({
      ...s,
      coins: s.coins + reward + bonus,
      earnedToday: s.earnedToday + reward,
      adsToday: s.adsToday + (opts?.ignoreAdCap ? 0 : 1),
      streak: newStreak,
      lastWatchDate: today,
      history: [...entries, ...s.history].slice(0, 14),
    }));
    if (!opts?.silent) pushToast({ kind: 'coin', msg: `+${reward} coins earned`, sub: coinMultiplier > 1 ? '2× Premium · SSV verified' : 'Verified via AdMob SSV' });
    if (bonus) pushToast({ kind: 'success', msg: `🔥 ${newStreak}-day streak!`, sub: `+${bonus} bonus coins` });
    return { ok: true, reward };
  }, [state.tier, state.lastWatchDate, state.streak, adsLeft, coinsLeftToday, coinMultiplier, pushToast]);

  const setBoost = useCallback(
    (b: boolean) => {
      setState((s) => ({ ...s, boost: b }));
      if (b) pushToast({ kind: 'info', msg: 'Boost mode on', sub: 'Ads will auto-play to grow your coins' });
    },
    [pushToast],
  );

  const redeem = useCallback(
    (m: Milestone): boolean => {
      if (state.coins < m.cost) {
        pushToast({ kind: 'error', msg: 'Not enough coins yet', sub: `${(m.cost - state.coins).toLocaleString()} more needed` });
        return false;
      }
      const isPremium = m.id === 'm1';
      setState((s) => ({
        ...s,
        coins: s.coins - m.cost,
        tier: isPremium ? 'premium' : s.tier,
        history: [
          { id: uid(), label: isPremium ? 'Premium redeemed' : `${m.label} redeemed`, when: 'just now', delta: -m.cost, icon: m.icon },
          ...s.history,
        ].slice(0, 12),
      }));
      pushToast({
        kind: 'success',
        msg: isPremium ? 'Premium unlocked 🎉' : `${m.label} on its way`,
        sub: isPremium ? '1 month of Vaultr Premium' : 'Fulfilled via Tremendous',
      });
      return true;
    },
    [state.coins, pushToast],
  );

  const upgrade = useCallback(() => {
    setState((s) => ({ ...s, tier: 'premium' }));
    pushToast({ kind: 'success', msg: 'Welcome to Premium', sub: 'Unlimited everything is on' });
  }, [pushToast]);

  const completeOnboarding = useCallback(
    (tier?: Tier) => {
      setState((s) => ({ ...s, onboarded: true, tier: tier ?? s.tier }));
      pushToast({ kind: 'coin', msg: 'Welcome to Vaultr 🎉', sub: '+50 welcome coins added' });
    },
    [pushToast],
  );

  const toggleBillPaid = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        bills: s.bills.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b)),
      }));
    },
    [],
  );

  const addBill = useCallback(
    (b: Omit<Bill, 'id' | 'paid'>) => {
      setState((s) => ({ ...s, bills: [{ ...b, id: uid(), paid: false }, ...s.bills] }));
      pushToast({ kind: 'success', msg: 'Bill reminder added', sub: `${b.name} · ${b.frequency}` });
    },
    [pushToast],
  );

  const setBudgetGoal = useCallback((name: string, budget: number) => {
    setState((s) => ({ ...s, budgets: s.budgets.map((b) => (b.name === name ? { ...b, budget } : b)) }));
  }, []);

  const setSetting = useCallback(<K extends keyof Settings>(k: K, v: Settings[K]) => {
    setState((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
  }, []);

  const reset = useCallback(() => {
    setState(DEFAULT);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    pushToast({ kind: 'info', msg: 'Signed out', sub: 'Demo state reset' });
  }, [pushToast]);

  // keep formatters in sync with settings (read synchronously by children this render)
  setCurrency(state.settings.currency);
  setLang(state.settings.language);

  const value: Ctx = {
    ...state,
    ready,
    toasts,
    adsLeft,
    coinsLeftToday,
    canEarn,
    coinMultiplier,
    dailyCoinCap,
    watchAd,
    setBoost,
    redeem,
    upgrade,
    completeOnboarding,
    toggleBillPaid,
    addBill,
    setBudgetGoal,
    setSetting,
    pushToast,
    reset,
  };

  return <VaultrContext.Provider value={value}>{children}</VaultrContext.Provider>;
}

export function useVaultr() {
  const ctx = useContext(VaultrContext);
  if (!ctx) throw new Error('useVaultr must be used within VaultrProvider');
  return ctx;
}

export { MILESTONES };
