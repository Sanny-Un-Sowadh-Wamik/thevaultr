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
  'How am I doing financially?',
  'How big should my emergency fund be?',
  'How much can I invest each month?',
  'How can I save more?',
];

// The advisor answers financial questions only — broad (budgeting, saving, debt,
// investing, super, planning) but it declines anything non-financial.
const FINANCE =
  /\b(spend|spent|spending|expense|expenses|cost|budget|budgets|save|saving|savings|money|afford|income|earn|salary|balance|bill|bills|subscription|coin|coins|reward|cashback|category|transaction|dining|food|grocer|groceries|transport|rent|housing|mortgage|shopping|entertainment|utilities|health|invest|investing|investment|shares?|etf|stocks?|portfolio|debt|loan|interest|credit|retire|retirement|super|superannuation|emergency|fund|net worth|wealth|financ|advice|advisor|plan|planning|goal|tax|fire|how am i doing|doing financially)\b/i;

const CATEGORY_ALIASES: { key: string; words: RegExp }[] = [
  { key: 'Dining', words: /food|dining|restaurant|eat|cafe|coffee|takeaway/i },
  { key: 'Groceries', words: /grocer|groceries|woolworths|coles|supermarket/i },
  { key: 'Transport', words: /transport|uber|fuel|petrol|train|car|commut/i },
  { key: 'Housing', words: /housing|rent|mortgage|home/i },
  { key: 'Shopping', words: /shopping|clothes|retail/i },
  { key: 'Entertainment', words: /entertainment|movie|fun|leisure/i },
];

const fmtPct = (n: number) => `${Math.round(n)}%`;

function savingsRate() {
  return (SUMMARY.income - SUMMARY.expense) / SUMMARY.income;
}
function emergencyMonths() {
  return SUMMARY.balance / SUMMARY.expense;
}

export function answer(qRaw: string, ctx: CoachCtx): string {
  const q = qRaw.trim();
  if (!q) return 'Ask me anything about your finances — budgeting, saving, debt, investing or planning.';
  const lower = q.toLowerCase();

  if (/^(hi|hey|hello|yo|good (morning|evening|afternoon))\b/i.test(lower)) {
    return `Hello — I'm your Vaultr financial advisor. I give grounded, professional guidance using your real numbers. Ask me about your spending, savings rate, emergency fund, debt, or investing.`;
  }

  if (!FINANCE.test(lower)) {
    return `As your financial advisor I keep strictly to your money — budgeting, saving, debt, investing and planning. Try “How am I doing financially?” or “How big should my emergency fund be?”`;
  }

  // overall financial health assessment
  if (/(how am i doing|doing financially|financial health|net worth|overall|review|on track)/i.test(lower)) {
    const rate = savingsRate();
    const months = emergencyMonths();
    const verdict = rate >= 0.2 ? 'strong' : rate >= 0.1 ? 'reasonable' : 'tight';
    return `Here's my read: your savings rate is ${fmtPct(rate * 100)} (${verdict} — a healthy target is 20%+), and your ${money(SUMMARY.balance)} balance covers about ${months.toFixed(1)} months of expenses. Priorities I'd suggest, in order: (1) hold 3–6 months as an emergency buffer, (2) clear any high-interest debt, (3) invest surplus into low-cost diversified funds.`;
  }

  // emergency fund
  if (/(emergency|buffer|rainy day|safety net)/i.test(lower)) {
    const lo = SUMMARY.expense * 3;
    const hi = SUMMARY.expense * 6;
    const months = emergencyMonths();
    return `A standard emergency fund is 3–6 months of expenses — for you that's ${money(lo)}–${money(hi)}. You currently hold about ${months.toFixed(1)} months (${money(SUMMARY.balance)}), so you're ${months >= 3 ? 'well covered — surplus beyond this can go to investing' : 'a bit short — build this buffer first before investing'}.`;
  }

  // investing
  if (/(invest|investing|investment|shares?|etf|stocks?|portfolio)/i.test(lower)) {
    const months = emergencyMonths();
    const surplus = SUMMARY.income - SUMMARY.expense;
    if (months < 3) {
      return `Before investing, I'd top up your emergency fund to ~3 months of expenses (${money(SUMMARY.expense * 3)}). Once that's set, a sensible start is a low-cost, broadly diversified ETF, contributing automatically each payday.`;
    }
    return `Your buffer looks solid (${months.toFixed(1)} months), so you can invest. With a ${money(surplus)}/mo surplus, channelling even ${money(surplus * 0.5)}/mo into a low-cost diversified ETF and topping up super (concessional contributions are tax-effective in Australia) is a strong, low-effort strategy. Invest regularly and keep fees low.`;
  }

  // debt
  if (/(debt|loan|owe|repay|payoff|pay off|credit card)/i.test(lower)) {
    return `Two proven approaches: the avalanche method (attack the highest-interest debt first to minimise interest paid) or the snowball (clear the smallest balance first for momentum). Mathematically avalanche wins; behaviourally snowball helps motivation. Either way, always cover minimums and avoid new high-interest balances.`;
  }

  // retirement / super
  if (/(retire|retirement|super|superannuation|pension)/i.test(lower)) {
    return `In Australia, super is one of the most tax-effective ways to build long-term wealth. Salary-sacrificing extra concessional contributions (within the annual cap) lowers taxable income and compounds for decades. Check your fund's fees and investment option — low fees and an age-appropriate growth allocation matter more than timing.`;
  }

  // category-specific spend
  const cat = CATEGORY_ALIASES.find((c) => c.words.test(lower));
  if (cat && /(spend|spent|spending|cost|how much|on)\b/i.test(lower)) {
    const spent = ctx.txns.filter((t) => t.type === 'expense' && t.category.toLowerCase().includes(cat.key.toLowerCase())).reduce((a, t) => a + Math.abs(t.amount), 0);
    const budget = ctx.budgets.find((b) => b.name.toLowerCase().includes(cat.key.toLowerCase()));
    let msg = `You've spent ${money(spent, { cents: true })} on ${cat.key} recently.`;
    if (budget) {
      const diff = budget.budget - budget.spent;
      msg += diff >= 0 ? ` That's within your ${money(budget.budget)} budget — ${money(diff)} to spare.` : ` ⚠️ That's ${money(-diff)} over your ${money(budget.budget)} budget; I'd rein this in first.`;
    }
    return msg;
  }

  if (/\b(biggest|top|highest|most)\b/i.test(lower)) {
    const top = [...SPEND].filter((s) => s.name !== 'Other').sort((a, b) => b.pct - a.pct)[0];
    const amt = (top.pct / 100) * SUMMARY.expense;
    return `Your largest category is ${top.name} at ${top.pct}% of spending (~${money(amt)}/mo). A 10–15% trim here frees up ${money(amt * 0.1)}–${money(amt * 0.15)}/mo — the highest-leverage place to start.`;
  }

  if (/\b(budget|over budget|overspend|on track)\b/i.test(lower)) {
    const over = ctx.budgets.filter((b) => b.spent > b.budget);
    if (over.length === 0) return `Every budget category is within its limit this month — well managed. Consider directing the surplus to savings or investments.`;
    return `You're over in ${over.map((o) => `${o.name} (${money(o.spent - o.budget)} over)`).join(' and ')}. I'd set a firm cap there and automate a transfer to savings on payday so the money is gone before it's spent.`;
  }

  if (/\b(save|saving|savings)\b/i.test(lower)) {
    const saved = SUMMARY.income - SUMMARY.expense;
    const top = [...SPEND].filter((s) => s.name !== 'Other').sort((a, b) => b.pct - a.pct)[0];
    return `You're saving ${money(saved)}/mo (a ${fmtPct(savingsRate() * 100)} savings rate). To lift it: automate the transfer on payday, then trim your biggest category (${top.name}) by ~15% to free roughly ${money((top.pct / 100) * SUMMARY.expense * 0.15)}/mo.`;
  }

  if (/\b(income|earn|salary|made)\b/i.test(lower)) {
    return `Your income is ${money(SUMMARY.income)}/mo (▲ ${SUMMARY.incomeChange}% vs last month). With your spending at ${money(SUMMARY.expense)}, you're keeping ${fmtPct(savingsRate() * 100)} — pay yourself first by automating savings before discretionary spending.`;
  }

  if (/\b(balance|net worth|how much.*have|wealth)\b/i.test(lower)) {
    return `Your balance is ${money(SUMMARY.balance, { cents: true })}, up ${SUMMARY.balanceChange}% on last month — that's about ${emergencyMonths().toFixed(1)} months of expenses in reserve.`;
  }

  if (/\b(bill|bills|subscription|due|upcoming)\b/i.test(lower)) {
    const upcoming = ctx.bills.filter((b) => !b.paid).sort((a, b) => a.daysUntil - b.daysUntil);
    const total = upcoming.reduce((a, b) => a + b.amount, 0);
    const next = upcoming[0];
    return `You have ${upcoming.length} upcoming bills totalling ${money(total, { cents: true })}.${next ? ` Next: ${next.name} (${money(next.amount, { cents: true })}) in ${next.daysUntil} days.` : ''} Tip: review subscriptions quarterly — small recurring charges quietly add up.`;
  }

  if (/\b(coin|coins|reward|rewards|points)\b/i.test(lower)) {
    const toPremium = Math.max(0, 3000 - ctx.coins);
    return `You have ${ctx.coins.toLocaleString()} coins. ${toPremium > 0 ? `${toPremium.toLocaleString()} more unlocks a free Premium month.` : `That's enough to redeem a free Premium month.`} Rewards are a nice bonus, but they shouldn't drive spending decisions.`;
  }

  const top3 = [...SPEND].filter((s) => s.name !== 'Other').sort((a, b) => b.pct - a.pct).slice(0, 3);
  return `This month you've spent ${money(SUMMARY.expense)} with a ${fmtPct(savingsRate() * 100)} savings rate. Top categories: ${top3.map((t) => `${t.name} ${t.pct}%`).join(', ')}. Ask me about your emergency fund, investing, debt, or how to save more — I'll tailor it to your numbers.`;
}
