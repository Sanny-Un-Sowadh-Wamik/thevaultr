# Vaultr

**Smart finance, rewarded.** An interactive, fully-working prototype of the Vaultr personal-finance app — built in Next.js 14 from the MVP plan and the dark-premium mockup.

Vaultr lets Australians track spending, sync banks, manage bills, and **earn coins by watching rewarded ads** — redeemable for a free Premium month or AU gift cards.

![Dark premium · lime accent · mobile-first](app/icon.svg)

## What works (this is a real app, not a static mockup)

| Screen | Interactive behaviour |
| --- | --- |
| **Home** | Count-up balance, hide-balance toggle, animated spending donut, live "coins → Premium" progress |
| **Spend** | Live search + category filter chips, transactions grouped by day, running net total |
| **Bills** | Budget-usage ring, overspending alert, due-soon list with paid toggles, **add-bill sheet** (respects tier limits) |
| **Coins** | **Rewarded-ad flow** with countdown → +10 coins (100/day cap enforced), milestones, **redeem → unlocks Premium** |
| **Deals** | Cashback feed with category filters + savings-rate finder (tier-gated, per the plan) |
| **Settings** | Profile + tier badge, account/preference toggles, live rewards credit, upgrade & sign-out |

State is held in a React context and **persisted to `localStorage`**, so coins, bills and tier survive a refresh.

## The coin economy (faithful to the MVP plan)

- **+10 coins** per completed rewarded ad
- **100-coin daily cap** (max 10 ads/day) — enforced in the store, not the UI
- **3,000 coins → 1 free Premium month**; 5,000 / 10,000 → $5 / $10 gift cards
- Reward "verified server-side" messaging mirrors the planned AdMob SSV flow

## Tech

- **Next.js 14** (App Router) + **TypeScript** (strict)
- **lucide-react** icons; hand-crafted token-driven CSS (no UI framework)
- Mobile-first: phone frame on desktop, edge-to-edge on real devices

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build && npm run start   # production
```

## Structure

```
app/
  layout.tsx        # root layout + metadata + provider
  page.tsx          # phone shell, screen router, ad-claim → coin-burst flow
  globals.css       # design tokens, animations, all component styling
  icon.svg          # favicon (lime "V")
app/
  api/cashback/     # route: Apify live-fetch + Claude scam-filter + verified fallback
lib/
  types.ts          # domain types
  data.ts           # AU seed data (transactions, bills, coin rules)
  store.tsx         # React context: coin economy, budgets, theme, persistence
  i18n.ts           # currency (FX + locale) + language (t())
  coach.ts          # expense-only AI assistant engine (guardrailed)
  cashback.ts       # trusted networks, verified offers, spend-based ranking
components/
  StatusBar, BottomNav, Toasts, WatchAdModal, Icon, Chart, Portal, ui
  screens/          # Home, Transactions, Bills, Rewards(Earn+Deals), Coach, Settings
  onboarding/       # 12-step flow (intro, auth, setup, CDR consent)
```

## Cashback: authentic-only, sourced via Apify

The Deals tab (`Rewards → Deals`) shows cashback **only from vetted Australian
networks** (Cashrewards, ShopBack, Kickback, Boost Your Super, Grow My Money —
per Canstar's independent review, fetched live via Apify's RAG Web Browser).
Offers are **ranked by the user's spending** (`lib/cashback.ts`) — a clothes
spender sees Fashion first, a foodie sees Dining/Groceries first.

The `/api/cashback` route degrades gracefully:

| Env var | Effect |
| --- | --- |
| _(none)_ | Serves the verified catalog (already Apify-sourced), trusted-allowlist only |
| `APIFY_TOKEN` | Re-fetches live "up to X%" rates from trusted sources via the Apify API |
| `ANTHROPIC_API_KEY` | Adds a Claude pass that flags/removes any non-trustworthy source |

```bash
# optional — enable the live paths
echo "APIFY_TOKEN=apify_api_xxx"        >> .env.local
echo "ANTHROPIC_API_KEY=sk-ant-xxx"     >> .env.local
```

## Scope note

This prototype implements the **front-end + interaction model** of the [Vaultr MVP plan](../vaultr_mvp_plan.docx). Production integrations from the plan — Basiq (open banking), AdMob SSV, Stripe/Apple IAP, Supabase, Apify scrapers, Tremendous gift cards — are represented with realistic local simulations and clearly-named seams, ready to wire to live services.
