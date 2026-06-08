# Vaultr

**Smart finance, rewarded.** An interactive, fully-working prototype of the Vaultr
personal-finance app — built in **Next.js 14** from the MVP plan and the
dark-premium mockup.

Vaultr helps Australians track spending, sync banks, manage bills, watch their
credit, and **earn coins by watching ads** — redeemable for a free Premium month
or AU gift cards. It's a real, stateful app (not a static mockup): the coin
economy, redemptions, theming, and personalisation all work and persist.

## Highlights

- **Onboarding** — 12-screen flow: splash → 3 intro slides → login/signup → email OTP → PIN → choose plan → CDR consent → bank connect → success.
- **Light & dark themes** — every UI colour is a CSS token (`:root` / `[data-theme="light"]`); the Settings toggle flips the whole app. No hardcoded colours.
- **Currency & language** — live currency conversion + locale formatting (AUD/USD/EUR/GBP/INR/JPY) and a `t()` translation layer (EN/ES/FR/HI).
- **Interactive home chart** — drag-to-scrub balance trend with range tabs (1W/1M/3M/1Y) and animated High/Low/Average stats; a period dropdown (Today/Week/Month/Year) drives the spending donut.
- **AI Advisor (Coach)** — a professional, data-grounded financial advisor (budgeting, savings rate, emergency fund, debt, investing, super) that declines non-financial questions.
- **Credit health** — Equifax-style 0–1200 score gauge, score trend, impact factors and improvement tips.
- **Verified cashback** — the Deals feed is sourced via **Apify** from trusted AU networks only and ranked by the user's spending (an optional Claude pass filters scams).

## Screens (bottom nav)

| Tab | What's there |
| --- | --- |
| **Home** | Count-up balance + hide toggle, interactive trend chart, animated stats, spending donut with period dropdown, AI recommendations, an auto-playing rewarded ad slot |
| **Spend** | Merged **Transactions** (live search/filter/sort) + **Bills** (budget ring, overspend alerts, due-soon, editable budget goals) |
| **Credit** | Credit-health score, trend, factors, tips |
| **Rewards** | **Earn** (coins, boost, streak, 65/35 split, milestones, referral) + **Deals** (verified cashback) |
| **Coach** | AI financial advisor (Premium) |
| _Settings_ | Profile, Security & Privacy (banks/2FA/CDR), currency, language, dark mode, upgrade |

## Monetisation model

- **Rewarded ads** — the deliberate "Watch a rewarded ad" pays **+10 coins** (max 10/day, 100-coin daily cap).
- **Inline auto-ad** — a 15s banner on Home/Rewards that plays in place and pays **0.5 coins/spot**. It's **view-gated**: scroll it off-screen or leave the tab and the timer pauses (no credit unless you watch). Hidden for Premium.
- **Boost** — auto-plays rewarded videos back-to-back until the daily cap.
- **Daily streak** — first ad each day extends a streak and grants a bonus.
- **Revenue split** — a transparent **65% to the user / 35% to Vaultr** bar.
- **Premium** — `$4.99/mo` (or pay with coins): **2× coins**, no ads, and unlocks **Coach** + **Deals**.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start   # production
```

The app starts on onboarding (fresh `localStorage`); tap **Skip** to jump into the app. State persists under `localStorage["vaultr_state_v4"]`.

### Optional live integrations (`vaultr/.env.local`)

| Env var | Effect |
| --- | --- |
| `APIFY_TOKEN` | `/api/cashback` re-fetches live "up to X%" rates from trusted sources via the Apify REST API |
| `ANTHROPIC_API_KEY` | Adds a Claude pass that flags/removes any non-trustworthy cashback source |

Without keys, the Deals feed serves a verified catalog (already Apify-sourced) restricted to the trusted-network allowlist.

## Structure

```
app/
  layout.tsx · page.tsx     # provider + Splash→Onboarding→App gate
  globals.css               # design tokens (light/dark), animations, all styling
  api/cashback/route.ts     # Apify fetch + Claude scam-filter + verified fallback
lib/
  types.ts · data.ts        # domain types + AU seed data
  store.tsx                 # React context: coins, boost, streak, budgets, theme, persistence
  i18n.ts                   # currency (FX + locale) + language (t())
  coach.ts                  # professional financial-advisor engine
  cashback.ts               # trusted networks, verified offers, spend-based ranking
components/
  StatusBar · BottomNav · Toasts · WatchAdModal · InlineAd · AdSlot · StreakBar
  Chart · Donut/Ring/Progress (ui) · Icon · Portal · PremiumLock · NotificationsSheet
  screens/                  # Home, Spend, Transactions, Bills, Credit, Rewards, Coach, Settings
  onboarding/               # splash, intro carousel, auth, setup, CDR consent
```

## Scope note

This prototype implements the **front-end + interaction model** of the
[Vaultr MVP plan](../vaultr_mvp_plan.docx). Production integrations — Basiq
(open banking), AdMob SSV, Stripe/Apple IAP, Supabase, Tremendous gift cards —
are realistic local simulations with clearly-named seams. Apify cashback and the
Claude advisor/scam-filter are wired to real APIs behind env vars.
