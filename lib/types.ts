export type Tier = 'free' | 'rewards' | 'premium';

export type IconName =
  | 'cart' | 'car' | 'coffee' | 'tv' | 'bolt' | 'wifi' | 'pizza' | 'train'
  | 'cash' | 'music' | 'tools' | 'pill' | 'plane' | 'laptop' | 'shirt'
  | 'store' | 'dining' | 'bank' | 'gift' | 'crown' | 'coins' | 'play'
  | 'amazon' | 'fuel' | 'heart';

export type TxnType = 'income' | 'expense';

export interface Txn {
  id: string;
  merchant: string;
  category: string;
  amount: number; // negative = expense, positive = income
  type: TxnType;
  icon: IconName;
  time: string; // human label e.g. "10:14am"
  group: string; // date bucket: "Today" | "Yesterday" | "3 Jun"
  accent?: boolean; // highlight icon (e.g. income)
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  amountApprox?: boolean;
  frequency: 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual';
  daysUntil: number;
  icon: IconName;
  paid: boolean;
}

export interface BudgetCat {
  name: string;
  spent: number;
  budget: number;
  color: string;
}

export interface SpendSlice {
  name: string;
  pct: number;
  color: string;
}

export interface CoinEntry {
  id: string;
  label: string;
  when: string;
  delta: number;
  icon: IconName;
}

export interface Deal {
  id: string;
  store: string;
  source: string; // Cashrewards / ShopBack
  category: string;
  cashback: number;
  icon: IconName;
  tint: string;
}

export interface Milestone {
  id: string;
  label: string;
  cost: number;
  icon: IconName;
  color: string;
}
