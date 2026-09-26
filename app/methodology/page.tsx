import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { PRODUCT_TERMS_METADATA, CASHBACK_TERMS_METADATA, PROMOTION_TERMS_METADATA, TERMS_VERSION } from "@/config/terms";
import { SOURCES } from "@/config/sources";
import { TIERS, TIER_ORDER } from "@/config/tiers";
import { formatPercent, formatUsd } from "@/lib/format";

export const metadata: Metadata = {
  title: "Methodology | Ethena Pay Value Calculator",
  description: "Sources, terms, assumptions, and calculation formulas behind the Ethena Pay value calculator.",
};

export default function MethodologyPage() {
  return (
    <main className="simple-page">
      <Link href="/" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Back to calculator</Link>
      <p className="eyebrow" style={{ marginTop: 30 }}>MODEL NOTES / {TERMS_VERSION}</p>
      <h1>How the estimate is built</h1>
      <p style={{ color: "#b5c4d5", lineHeight: 1.6, fontSize: 15 }}>All figures are illustrative annual estimates. The tier rules and calculation methods are listed below. Rates and costs not fixed by product terms are labeled as editable assumptions.</p>

      <div className="method-content">
        <section className="method-card" id="sources">
          <h2>Source status</h2>
          <p>Product terms version <strong>{TERMS_VERSION}</strong>, reviewed <strong>{PRODUCT_TERMS_METADATA.verifiedAt}</strong>. The model covers Standard, Pro and VIP, including their tier rates, caps, qualification paths, fees, AVAX rewards and perks.</p>
          <p>Operational references: <a href={SOURCES.pricing.href} target="_blank" rel="noreferrer">Ethena Pay pricing <ExternalLink size={11} /></a> and <a href={SOURCES.faq.href} target="_blank" rel="noreferrer">Ethena Pay FAQ <ExternalLink size={11} /></a>. These provide progressive spend boundaries, monthly card activity requirements and reward timing.</p>
          <p>Progressive cashback schedule status: <strong>{CASHBACK_TERMS_METADATA.status}</strong>. Favourite-brand cashback status: <strong>{PROMOTION_TERMS_METADATA.status}</strong>. Promotions may change or be unavailable in a given account or region.</p>
        </section>

        <section className="method-card">
          <h2>Verified Ethena Pay tier inputs</h2>
          <table className="method-table"><thead><tr><th>Tier</th><th>Headline cashback</th><th>Balance rate &amp; cap</th><th>How to qualify</th></tr></thead><tbody>{TIER_ORDER.map((tierId) => { const tier = TIERS[tierId]; return <tr key={tierId}><td>{tier.name}</td><td>{formatPercent(tier.headlineCashbackRate)}</td><td>{formatPercent(tier.balanceRate)} on first {formatUsd(tier.balanceCapUsd)}</td><td>{tier.qualificationPaths.filter((path) => path.id !== "already_qualified").map((path) => path.label).join(" or ")}</td></tr>; })}</tbody></table>
          <h3>Progressive monthly cashback bands</h3>
          <p>Each rate applies only to spend inside its band. The monthly schedule resets each calendar month.</p>
          <table className="method-table"><thead><tr><th>Tier</th><th>Monthly bands and rates</th></tr></thead><tbody><tr><td>Standard</td><td>$0–$2,500: 4%; $2,500–$4,000: 1%; above $4,000: 0%</td></tr><tr><td>Pro</td><td>$0–$8,000: 4.5%; $8,000–$10,000: 2%; $10,000–$12,000: 1%; above $12,000: 0.5%</td></tr><tr><td>VIP</td><td>$0–$20,000: 5%; $20,000–$30,000: 2%; $30,000–$40,000: 1%; above $40,000: 0.5%</td></tr></tbody></table>
          <p>Cashback is paid in AVAX. Pro and VIP include a 10% boosted cashback offer at a favourite brand. VIP also includes a 20% discount on the Popcorn global unlimited phone plan. The phone-plan discount is listed as a perk but is not assigned a dollar value without a plan price and usage assumption.</p>
        </section>

        <section className="method-card">
          <h2>FX treatment</h2>
          <p>Ethena adds 0% card FX markup. A separate card-network conversion fee, typically around 1%, can still pass through. The calculator makes that rate editable and applies it only to the user&apos;s non-USD spend share.</p>
        </section>

        <section className="method-card">
          <h2>Model formulas</h2>
          <ul>
            <li><strong>Annual card rewards</strong> = 12 × monthly progressive cashback plus any modeled favourite-brand promotion.</li>
            <li><strong>Annual balance earnings</strong> = average eligible balance × underlying USDe rate + capped eligible balance × max(0, tier rate − underlying rate). The average is the time-weighted amount of eligible USDe held during the year, not deposits added together. The boost is zero when monthly eligible card spend is zero.</li>
            <li><strong>Product net annual value</strong> = card rewards + balance earnings − operating fees − annual qualification cost. The balance&apos;s alternative return is displayed separately as opportunity cost; the alternative rate also prices capital tied in an ENA lock.</li>
            <li><strong>AVAX scenario P&amp;L</strong> = retained cashback value ÷ current AVAX price × (future price − current price). It is added only in the separate total scenario outcome.</li>
            <li><strong>Effective cashback</strong> = monthly cashback ÷ monthly eligible spend. <strong>Effective balance yield</strong> = annual balance earnings ÷ average eligible balance.</li>
            <li><strong>Break-even spend or balance</strong> covers the qualification cost using card rewards alone or the tier boost alone. It does not claim the selected tier beats Standard at that threshold.</li>
          </ul>
        </section>

        <section className="method-card">
          <h2>Editable assumptions and limits</h2>
          <ul>
            <li>The underlying USDe base rate defaults to an illustrative 3.8%. The user can edit it. The calculator does not silently fetch or substitute a balance rate.</li>
            <li>The alternative return defaults to 5%. Referral acquisition cost defaults to $50 per user. Both are personal assumptions, not Ethena terms.</li>
            <li>The 10% favourite-brand promotion is modeled as a total cashback rate on entered monthly brand spend, replacing ordinary band cashback on that spend. Leave brand spend at zero if the promotion does not apply to you.</li>
            <li>USD, EUR and GBP deposits are free. For other currencies, the user supplies the deposit fee. USD bank withdrawals use 0.05%; other primary currencies use 0.1%. The model assumes withdrawal currency matches primary funding currency.</li>
            <li>AVAX sale conversion cost defaults to 0.3%, a user-editable modeling assumption. A live AVAX quote is requested through the app&apos;s server route; if unavailable, the interface labels its $24 fallback. Future price is always a user scenario.</li>
            <li>Monthly spending, deposits and withdrawals repeat for twelve months. Enter a time-weighted average eligible balance: $10,000 held all year and $20,000 held for six months both average to $10,000. There is no compounding or tax calculation. The model cannot determine whether individual card purchases qualify.</li>
            <li>Pro requires either a $2,000 ENA lock or 10 referrals; VIP requires either a $10,000 ENA lock or 50 referrals. There is no subscription fee. &ldquo;Lowest modeled cost&rdquo; compares the lock&apos;s forgone alternative return with the user&apos;s estimated referral acquisition cost. &ldquo;Already qualified&rdquo; is used only when explicitly selected. ENA price risk, referral approval and third-party fees not entered by the user are outside the arithmetic.</li>
          </ul>
          <p>Official pricing and eligibility may vary by jurisdiction and account. Review the current terms and in-app disclosures before acting on an estimate.</p>
        </section>
      </div>
    </main>
  );
}
