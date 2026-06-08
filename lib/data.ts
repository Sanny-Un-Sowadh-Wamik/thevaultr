import type {
  Txn, Bill, BudgetCat, SpendSlice, CoinEntry, Deal, Milestone, Tier,
} from './types';

// Chart / category colors resolve to theme tokens (see globals.css :root / [data-theme]).
export const C = {
  lime: 'var(--c-lime)',
  teal: 'var(--c-teal)',
  orange: 'var(--c-orange)',
  purple: 'var(--c-purple)',
  red: 'var(--c-red)',
  blue: 'var(--c-blue)',
};

export const USER = {
  name: 'Wamik',
  email: 'wamik@vaultr.app',
  initial: 'W',
  memberSince: 'Jan 2026',
  accountMask: '4587',
};

export const SUMMARY = {
  balance: 8234.5,
  balanceChange: 8.5,
  income: 2100,
  incomeChange: 12.4,
  expense: 847,
  expenseChange: 5.7,
};

export const SPEND: SpendSlice[] = [
  { name: 'Housing', pct: 35, color: C.lime },
  { name: 'Food & Dining', pct: 25, color: C.teal },
  { name: 'Transport', pct: 15, color: C.orange },
  { name: 'Shopping', pct: 10, color: C.purple },
  { name: 'Entertainment', pct: 8, color: C.red },
  { name: 'Other', pct: 7, color: C.blue },
];

// Spending overview by period (drives the Home dropdown).
export const SPEND_PERIODS: Record<string, { label: string; total: number; slices: SpendSlice[] }> = {
  today: {
    label: 'Today',
    total: 84.1,
    slices: [
      { name: 'Food & Dining', pct: 42, color: C.teal },
      { name: 'Transport', pct: 26, color: C.orange },
      { name: 'Shopping', pct: 16, color: C.purple },
      { name: 'Entertainment', pct: 10, color: C.red },
      { name: 'Other', pct: 6, color: C.blue },
    ],
  },
  week: {
    label: 'This week',
    total: 421.3,
    slices: [
      { name: 'Food & Dining', pct: 30, color: C.teal },
      { name: 'Transport', pct: 20, color: C.orange },
      { name: 'Housing', pct: 18, color: C.lime },
      { name: 'Shopping', pct: 16, color: C.purple },
      { name: 'Entertainment', pct: 9, color: C.red },
      { name: 'Other', pct: 7, color: C.blue },
    ],
  },
  month: { label: 'This month', total: 847, slices: SPEND },
  year: {
    label: 'This year',
    total: 10164,
    slices: [
      { name: 'Housing', pct: 38, color: C.lime },
      { name: 'Food & Dining', pct: 22, color: C.teal },
      { name: 'Transport', pct: 14, color: C.orange },
      { name: 'Shopping', pct: 9, color: C.purple },
      { name: 'Entertainment', pct: 8, color: C.red },
      { name: 'Other', pct: 9, color: C.blue },
    ],
  },
};
export const SPEND_PERIOD_KEYS = ['today', 'week', 'month', 'year'] as const;

// Credit health (Equifax AU style, 0–1200).
export const CREDIT = {
  score: 742,
  band: 'Very good',
  min: 0,
  max: 1200,
  change: 18,
  updated: '2 days ago',
  factors: [
    { name: 'Payment history', status: 'On time, 24 mo', impact: 'High impact', pct: 95, color: C.lime },
    { name: 'Credit utilisation', status: '28% of limit used', impact: 'High impact', pct: 72, color: C.orange },
    { name: 'Credit age', status: '6y 4m average', impact: 'Medium', pct: 80, color: C.teal },
    { name: 'Recent enquiries', status: '2 in last 12 mo', impact: 'Medium', pct: 85, color: C.lime },
    { name: 'Credit mix', status: '3 account types', impact: 'Low', pct: 78, color: C.blue },
  ],
  tips: [
    'Keep card balances under 30% of your limit to lift utilisation.',
    'Avoid new credit applications for ~3 months before a big loan.',
    'Pay the AGL Energy bill on time — on-time payments protect your score.',
  ],
  history: [688, 702, 710, 705, 718, 724, 742],
};

export const TXNS: Txn[] = [
  { id: 't1', merchant: 'Woolworths', category: 'Groceries', amount: -43.2, type: 'expense', icon: 'cart', time: '10:14am', group: 'Today' },
  { id: 't2', merchant: 'Uber', category: 'Transport', amount: -12.4, type: 'expense', icon: 'car', time: '8:32am', group: 'Today' },
  { id: 't3', merchant: 'Seven Seeds', category: 'Dining', amount: -6.5, type: 'expense', icon: 'coffee', time: '7:55am', group: 'Today' },
  { id: 't4', merchant: 'Salary — Acme Pty Ltd', category: 'Income', amount: 2100, type: 'income', icon: 'cash', time: 'Salary', group: 'Yesterday', accent: true },
  { id: 't5', merchant: 'AGL Energy', category: 'Utilities', amount: -142.0, type: 'expense', icon: 'bolt', time: 'Direct debit', group: 'Yesterday' },
  { id: 't6', merchant: 'Netflix', category: 'Subscriptions', amount: -15.99, type: 'expense', icon: 'tv', time: 'Monthly', group: 'Yesterday' },
  { id: 't7', merchant: 'Spotify', category: 'Subscriptions', amount: -12.99, type: 'expense', icon: 'music', time: 'Monthly', group: 'Yesterday' },
  { id: 't8', merchant: "Domino's", category: 'Dining', amount: -28.0, type: 'expense', icon: 'pizza', time: '7:12pm', group: '3 Jun' },
  { id: 't9', merchant: 'Myki top-up', category: 'Transport', amount: -50.0, type: 'expense', icon: 'train', time: '8:40am', group: '3 Jun' },
  { id: 't10', merchant: 'Bunnings', category: 'Shopping', amount: -86.4, type: 'expense', icon: 'tools', time: '2:05pm', group: '3 Jun' },
  { id: 't11', merchant: 'Chemist Warehouse', category: 'Health', amount: -24.5, type: 'expense', icon: 'pill', time: '11:20am', group: '2 Jun' },
  { id: 't12', merchant: 'BP Service Station', category: 'Transport', amount: -78.3, type: 'expense', icon: 'fuel', time: '6:48pm', group: '2 Jun' },
];

export const BILLS: Bill[] = [
  { id: 'b1', name: 'Netflix', amount: 15.99, frequency: 'Monthly', daysUntil: 3, icon: 'tv', paid: false },
  { id: 'b2', name: 'AGL Electricity', amount: 150, amountApprox: true, frequency: 'Quarterly', daysUntil: 5, icon: 'bolt', paid: false },
  { id: 'b3', name: 'Aussie Broadband', amount: 79, frequency: 'Monthly', daysUntil: 6, icon: 'wifi', paid: false },
  { id: 'b4', name: 'Spotify Premium', amount: 12.99, frequency: 'Monthly', daysUntil: 9, icon: 'music', paid: false },
  { id: 'b5', name: 'Anytime Fitness', amount: 22, frequency: 'Monthly', daysUntil: 12, icon: 'heart', paid: false },
];

export const BILL_BUDGET = { used: 840, total: 1160, daysLeft: 8 };

export const BUDGET_CATS: BudgetCat[] = [
  { name: 'Housing', spent: 1050, budget: 1200, color: C.lime },
  { name: 'Food & Dining', spent: 620, budget: 500, color: C.red },
  { name: 'Transport', spent: 180, budget: 300, color: C.orange },
  { name: 'Entertainment', spent: 120, budget: 200, color: C.purple },
];

export const MILESTONES: Milestone[] = [
  { id: 'm1', label: 'Free Premium month', cost: 3000, icon: 'crown', color: C.lime },
  { id: 'm2', label: '$5 gift card', cost: 5000, icon: 'gift', color: C.orange },
  { id: 'm3', label: '$10 gift card', cost: 10000, icon: 'gift', color: C.teal },
];

export const COIN_HISTORY: CoinEntry[] = [
  { id: 'c1', label: 'Ad watched', when: '2 min ago', delta: 10, icon: 'play' },
  { id: 'c2', label: 'Ad watched', when: '8 min ago', delta: 10, icon: 'play' },
  { id: 'c3', label: 'Ad watched', when: '1 hr ago', delta: 10, icon: 'play' },
  { id: 'c4', label: 'Ad watched', when: '3 hr ago', delta: 10, icon: 'play' },
  { id: 'c5', label: 'Premium redeemed', when: '4 days ago', delta: -3000, icon: 'crown' },
];

export const DEALS: Deal[] = [
  { id: 'd1', store: 'Woolworths', source: 'Cashrewards', category: 'Groceries', cashback: 3.5, icon: 'cart', tint: C.lime },
  { id: 'd2', store: 'JB Hi-Fi', source: 'ShopBack', category: 'Electronics', cashback: 5.0, icon: 'laptop', tint: C.teal },
  { id: 'd3', store: 'Booking.com', source: 'Cashrewards', category: 'Travel', cashback: 8.0, icon: 'plane', tint: C.blue },
  { id: 'd4', store: 'Menulog', source: 'Cashrewards', category: 'Dining', cashback: 4.0, icon: 'dining', tint: C.orange },
  { id: 'd5', store: 'THE ICONIC', source: 'ShopBack', category: 'Fashion', cashback: 6.5, icon: 'shirt', tint: C.purple },
  { id: 'd6', store: 'Myer', source: 'Cashrewards', category: 'Fashion', cashback: 4.5, icon: 'store', tint: C.lime },
  { id: 'd7', store: 'Amazon AU', source: 'ShopBack', category: 'Electronics', cashback: 3.0, icon: 'amazon', tint: C.teal },
  { id: 'd8', store: 'Qantas Hotels', source: 'Cashrewards', category: 'Travel', cashback: 2.5, icon: 'plane', tint: C.blue },
];

export const DEAL_CATEGORIES = ['All', 'Groceries', 'Electronics', 'Fashion', 'Travel', 'Dining'];
export const TXN_FILTERS = ['All', 'Income', 'Expenses', 'Groceries', 'Transport', 'Dining', 'Subscriptions'];

export const BEST_RATE = { bank: 'Macquarie', rate: 5.4, type: 'High-interest savings' };

export const COIN_RULES = {
  perAd: 10,
  dailyCoinCap: 100,
  maxAdsPerDay: 10,
};

export interface InitialState {
  tier: Tier;
  coins: number;
  earnedToday: number;
  adsToday: number;
}

export const INITIAL: InitialState = {
  tier: 'rewards',
  coins: 1500,
  earnedToday: 40,
  adsToday: 4,
};
