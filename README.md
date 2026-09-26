# Ethena Pay Value Calculator

A standalone, responsive calculator for estimating annual Ethena Pay value from eligible card spend, average balance, qualification, fees, and AVAX reward treatment. It is designed as a separate Vercel project for `ethenacalc.bimlabs.xyz`.

## Run locally

Requires Node.js 22 and pnpm 10.27.0.

```bash
pnpm install
pnpm run dev
```

Open `http://localhost:3000`. Verification commands:

```bash
pnpm run lint
pnpm test
pnpm run build
```

## Source hierarchy and verified rules

The supplied `EthenaPay_Comparison_KOL_Brief.pdf` (August 31, 2026) is the governing source for tier figures. The app does not include competitor products. Terms are versioned in `config/terms.ts` and displayed in the interface. Reviewed September 25, 2026.

| Tier | Headline cashback | Balance rate and cap | Qualification |
| --- | ---: | ---: | --- |
| Standard | 4% | 5% on first $5,000 | Free |
| Pro | 4.5% | 6% on first $15,000 | $2,000 ENA lock or 10 referrals |
| VIP | 5% | 6% on first $50,000, then 3.8% | $10,000 ENA lock or 50 referrals |

Cashback is credited in AVAX. USD, EUR and GBP deposits are free; Ethena adds 0% card FX markup; bank withdrawal fees are 0.05% for USD or 0.1% for non-USD. Pro and VIP include 10% boosted favourite-brand cashback. VIP includes a 20% Popcorn phone-plan discount, displayed as a perk without an assigned dollar value. There is no subscription fee.

Progressive cashback boundaries come from [official Ethena Pay pricing](https://pay.ethena.fi/pricing) and are implemented in `config/tiers.ts`. The [official FAQ](https://pay.ethena.fi/faq) clarifies that the balance boost requires one qualifying card transaction per calendar month. Official pricing also distinguishes 0% Ethena FX markup from an approximately 1% card-network conversion fee, which the user may edit.

## Source conflicts

One supplied Pro example reports $500 cashback on $10,000 monthly spend while labeling it 4.5%. These figures are inconsistent. The calculator uses the official progressive bands; at $10,000 Pro spend they produce $400. This discrepancy is recorded here rather than changing the tier rates.

Official pricing lists higher Pro and VIP balance caps than the supplied product data. The calculator uses the specified $15,000 and $50,000 caps.

[Ethena Pay's public homepage](https://pay.ethena.fi/) described Pro via subscription or referrals when reviewed, which differs from the qualification rules used here. For this app, Pro qualifies through a $2,000 ENA lock or 10 referrals; VIP through a $10,000 ENA lock or 50 referrals. Both paths are always available in the model, and no subscription path or fee is included.

If the user is already qualified, they choose the highest tier they hold. The automatic comparison never grants VIP qualification from a Pro declaration.

## User-configurable assumptions

The underlying USDe rate (default 3.8%), alternative annual return (5%), cost per referral ($50), non-USD spend share, card-network FX rate (1%), other-currency deposit fee, AVAX conversion cost (0.3%), other annual costs, favourite-brand eligible spend, and current/future AVAX prices can all be changed. The fallback AVAX price is $24 and is clearly labeled if the live request fails. These defaults are illustrative assumptions, not verified Ethena fees or market rates.

The 10% promotion is modeled as a total rate replacing ordinary band cashback on the entered brand spend; detailed eligibility and any cap are not modeled. The calculator defaults promotional spend to zero. The "lowest modeled cost" qualification option compares the ENA lock and referral paths. An ENA lock is treated as capital tied up: its modeled annual cost is the capital multiplied by the user's alternative return. The locked capital itself is shown separately and is not charged as a fee.

The model repeats the entered monthly flow for 12 months and treats the balance as a time-weighted annual average: $10,000 held all year or $20,000 held for six months both average to $10,000. This is not the sum of monthly deposits. The model does not include compounding or taxes. The annual product net value excludes AVAX price movement, which is displayed as a separate scenario. The alternative return on the balance is shown separately as opportunity cost, and is not deducted a second time from product net value.

## Architecture

- `config/` contains versioned product terms, defaults, and source metadata.
- `domain/` contains pure, typed calculations independent of React.
- `types/` contains model and future-compatible summary types.
- `components/calculator/` and `components/results/` keep the interface focused.
- `app/api/avax-price/` fetches a live AVAX quote server-side. Failure is surfaced; the browser keeps an editable fallback.
- `app/methodology/` documents formulas, sources, differences, and assumptions.

## Deploy to Vercel

1. Push this repository's `main` branch to a **new** GitHub repository. Do not put it in the separate Plasma calculator repository.
2. In Vercel, choose **Add New → Project**, import that GitHub repository, and deploy it as a new project. Use the repository root (`./`) as the Root Directory and the detected Next.js framework and pnpm install settings. Keep `main` as the production branch. No environment variables are required.
3. In the new project's **Settings → Domains**, add `ethenacalc.bimlabs.xyz`. At the DNS provider for `bimlabs.xyz`, create or update the `ethenacalc` CNAME using the exact target Vercel displays for this project. If a record for that host already exists, check where it points before changing it. Wait for Vercel's domain verification and HTTPS certificate to become ready.
4. Check the production URL, `/methodology`, and `/api/avax-price`. Future pushes to `main` will update production; other branches can receive preview deployments.

The `vercel.json` selects the Next.js framework and Hong Kong function region. The Node and pnpm versions are pinned in `package.json`. Vercel's Git integration handles deployments; a separate GitHub Actions deployment workflow and Vercel token are not needed. This project's custom domain is configured in Vercel and DNS, not in `vercel.json`.

The model requires a server runtime for `/api/avax-price`; do not configure a static export. If CoinGecko rate-limits or is unavailable, the client shows fallback status and retains an editable price.
