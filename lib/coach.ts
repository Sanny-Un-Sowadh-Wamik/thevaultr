import { SUMMARY, SPEND } from './data';
import type { Txn, Bill, BudgetCat } from './types';
import { money } from './i18n';

export interface CoachCtx {
  txns: Txn[];
  bills: Bill[];
  budgets: BudgetCat[];
  coins: number;
  tier: string;
}

export const SUGGESTIONS = [
  'How much did I spend on food?',
  "What's my biggest expense?",
  'Am I over budget?',
  'How can I save more?',
];

// Topic guardrail — the assistant only answers questions about the user's money.
const FINANCE = /\b(spend|spent|spending|expense|expenses|cost|costs|budget|budgets|save|saving|savings|money|afford|income|earn|earned|salary|balance|bill|bills|subscription|subscriptions|coin|coins|reward|rewards|cashback|category|categories|transaction|transactions|dining|food|restaurant|grocer|groceries|transport|uber|fuel|rent|housing|mortgage|shopping|entertainment|utilities|electricity|health|pharmacy|netflix|spotify|how much|total|biggest|top|overspend|over budget|left|remaining|this month|last month)\b/i;

const CATEGORY_ALIASES: { key: string; words: RegExp }[] = [
  { key: 'Dining', words: /food|dining|restaurant|eat|cafe|coffee|takeaway|menulog/i },
  { key: 'Groceries', words: /grocer|groceries|woolworths|coles|supermarket/i },
  { key: 'Transport', words: /transport|uber|fuel|petrol|train|myki|car|commut/i },
  { key: 'Housing', words: /housing|rent|mortgage|home/i },
  { key: 'Shopping', words: /shopping|clothes|retail|bunnings/i },
  { key: 'Entertainment', words: /entertainment|movie|fun|leisure/i },
  { key: 'Utilities', words: /utilities|electricity|energy|power|gas|water/i },
  { key: 'Health', words: /health|pharmacy|chemist|medical/i },
  { key: 'Subscriptions', words: /subscription|netflix|spotify|streaming/i },
];

function sumCategory(txns: Txn[], key: string) {
  return txns
    .filter((t) => t.type === 'expense' && t.category.toLowerCase().includes(key.toLowerCase()))
    .reduce((a, t) => a + Math.abs(t.amount), 0);
}

export function answer(qRaw: string, ctx: CoachCtx): string {
  const q = qRaw.trim();
  if (!q) return 'Ask me anything about your spending, budgets, bills, savings or coins.';
  const lower = q.toLowerCase();

  // greeting
  if (/^(hi|hey|hello|yo|good (morning|evening|afternoon))\b/i.test(lower)) {
    return `Hi! I'm your Vaultr money coach. I can break down your spending, check budgets, and find ways to save. Try “How much did I spend on food?”`;
  }

  // guardrail: only finance questions
  if (!FINANCE.test(lower)) {
    return `I'm your Vaultr money coach — I can only help with your spending, budgets, bills, savings and rewards. Try asking something like “What's my biggest expense this month?”`;
  }

  // category-specific spend
  const cat = CATEGORY_ALIASES.find((c) => c.words.test(lower));
  if (cat && /(spend|spent|spending|cost|how much|on)\b/i.test(lower)) {
    const spent = sumCategory(ctx.txns, cat.key);
    const budget = ctx.budgets.find((b) => b.name.toLowerCase().includes(cat.key.toLowerCase()));
    let msg = `You've spent ${money(spent, { cents: true })} on ${cat.key} recently.`;
    if (budget) {
      const diff = budget.budget - budget.spent;
      msg += diff >= 0
        ? ` That's within your ${money(budget.budget)} budget — ${money(diff)} left.`
        : ` ⚠️ That's ${money(-diff)} over your ${money(budget.budget)} budget.`;
    }
    return msg;
  }

  // biggest / top expense
  if (/\b(biggest|top|highest|most)\b/i.test(lower)) {
    const top = [...SPEND].filter((s) => s.name !== 'Other').sort((a, b) => b.pct - a.pct)[0];
    const amt = (top.pct / 100) * SUMMARY.expense;
    return `Your biggest expense category is ${top.name} at ${top.pct}% of spending (~${money(amt)} this month). Trimming it 10% would save about ${money(amt * 0.1)}/mo.`;
  }

  // budget status
  if (/\b(budget|over budget|overspend|on track)\b/i.test(lower)) {
    const over = ctx.budgets.filter((b) => b.spent > b.budget);
    if (over.length === 0) return `You're on track — every budget category is within its limit this month. Nice work. 👌`;
    return `You're over budget in ${over.map((o) => `${o.name} (${money(o.spent - o.budget)} over)`).join(' and ')}. Want tips to rein it in?`;
  }

  // savings advice
  if (/\b(save|saving|savings)\b/i.test(lower)) {
    const saved = SUMMARY.income - SUMMARY.expense;
    const top = [...SPEND].filter((s) => s.name !== 'Other').sort((a, b) => b.pct - a.pct)[0];
    return `You saved ${money(saved)} this month (${Math.round((saved / SUMMARY.income) * 100)}% of income). Biggest opportunity: ${top.name}. Cutting it 15% frees up ~${money((top.pct / 100) * SUMMARY.expense * 0.15)}/mo.`;
  }

  // income
  if (/\b(income|earn|salary|made)\b/i.test(lower)) {
    return `Your income this month is ${money(SUMMARY.income)} (▲ ${SUMMARY.incomeChange}% vs last month).`;
  }

  // balance
  if (/\b(balance|how much.*have|left in)\b/i.test(lower)) {
    return `Your total balance is ${money(SUMMARY.balance, { cents: true })}, up ${SUMMARY.balanceChange}% on last month.`;
  }

  // bills / subscriptions
  if (/\b(bill|bills|subscription|subscriptions|due|upcoming)\b/i.test(lower)) {
    const upcoming = ctx.bills.filter((b) => !b.paid).sort((a, b) => a.daysUntil - b.daysUntil);
    const total = upcoming.reduce((a, b) => a + b.amount, 0);
    const next = upcoming[0];
    return `You have ${upcoming.length} upcoming bills totalling ${money(total, { cents: true })}.${next ? ` Next up: ${next.name} (${money(next.amount, { cents: true })}) in ${next.daysUntil} days.` : ''}`;
  }

  // coins / rewards
  if (/\b(coin|coins|reward|rewards|points)\b/i.test(lower)) {
    const toPremium = Math.max(0, 3000 - ctx.coins);
    return `You have ${ctx.coins.toLocaleString()} coins. ${toPremium > 0 ? `${toPremium.toLocaleString()} more unlocks a free Premium month (~${Math.ceil(toPremium / 100)} days of ads).` : `That's enough for a free Premium month — redeem it on the Earn tab!`}`;
  }

  // total spend fallback
  const top3 = [...SPEND].filter((s) => s.name !== 'Other').sort((a, b) => b.pct - a.pct).slice(0, 3);
  return `You've spent ${money(SUMMARY.expense)} this month. Top categories: ${top3.map((t) => `${t.name} ${t.pct}%`).join(', ')}. Ask me about any category to dig in.`;
}
