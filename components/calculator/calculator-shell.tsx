"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, RotateCcw, Copy, Check, ExternalLink } from "lucide-react";
import { DEFAULT_ASSUMPTIONS } from "@/config/defaults";
import { TIERS, TIER_ORDER } from "@/config/tiers";
import { PRODUCT_TERMS_METADATA, TERMS_VERSION } from "@/config/terms";
import { calculateRecommendation } from "@/domain/calculate";
import { formatPercent, formatUsd, formatUsdPrecise } from "@/lib/format";
import type { CalculatorAssumptions, QualificationMethod, TierSelection } from "@/types";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { ResultDetail } from "@/components/results/result-detail";
import { AdvancedAssumptions, type MarketStatus } from "./advanced-assumptions";

function ResultBar({ label, value, max, type }: { label: string; value: number; max: number; type: "card" | "balance" | "cost" }) {
  return (
    <div className="result-bar">
      <div className="result-bar__labels"><span>{label}</span><strong>{formatUsd(value)}</strong></div>
      <div className="result-bar__track"><span className={`result-bar__fill result-bar__fill--${type}`} style={{ width: `${Math.min(100, max > 0 ? value / max * 100 : 0)}%` }} /></div>
    </div>
  );
}

export function CalculatorShell() {
  const [assumptions, setAssumptions] = useState<CalculatorAssumptions>(DEFAULT_ASSUMPTIONS);
  const [marketStatus, setMarketStatus] = useState<MarketStatus>("loading");
  const [marketFetchedAt, setMarketFetchedAt] = useState<string | null>(null);
  const [liveAvaxPriceUsd, setLiveAvaxPriceUsd] = useState<number | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const recommendation = useMemo(() => calculateRecommendation(assumptions), [assumptions]);
  const result = recommendation.selected;

  useEffect(() => {
    let active = true;
    fetch("/api/avax-price")
      .then(async (response) => {
        if (!response.ok) throw new Error("market unavailable");
        return response.json() as Promise<{ priceUsd: number; fetchedAt: string }>;
      })
      .then(({ priceUsd, fetchedAt }) => {
        if (!active || !Number.isFinite(priceUsd) || priceUsd <= 0) return;
        setAssumptions((current) => ({
          ...current,
          avaxCurrentPriceUsd: current.avaxCurrentPriceUsd === DEFAULT_ASSUMPTIONS.avaxCurrentPriceUsd
            ? priceUsd : current.avaxCurrentPriceUsd,
          avaxFuturePriceUsd: current.avaxFuturePriceUsd === DEFAULT_ASSUMPTIONS.avaxFuturePriceUsd
            ? priceUsd : current.avaxFuturePriceUsd,
        }));
        setLiveAvaxPriceUsd(priceUsd);
        setMarketFetchedAt(fetchedAt);
        setMarketStatus("live");
      })
      .catch(() => { if (active) setMarketStatus("fallback"); });
    return () => { active = false; };
  }, []);

  function update<K extends keyof CalculatorAssumptions>(key: K, value: CalculatorAssumptions[K]) {
    setAssumptions((current) => ({ ...current, [key]: value }));
  }

  function updatePercent<K extends keyof CalculatorAssumptions>(key: K, percentage: number) {
    update(key, Math.min(100, Math.max(0, percentage)) / 100 as CalculatorAssumptions[K]);
  }

  function selectTier(tier: TierSelection) {
    setAssumptions((current) => ({
      ...current,
      tierSelection: tier,
      qualificationMethod: "cheapest",
      favoriteBrandMonthlySpendUsd: tier === "standard" ? 0 : current.favoriteBrandMonthlySpendUsd,
    }));
  }

  async function copySummary() {
    const summary = [
      `Ethena Pay ${result.tierName} — annual value estimate`,
      `Spend: ${formatUsd(assumptions.monthlyEligibleSpendUsd)}/month; balance: ${formatUsd(assumptions.averageEligibleBalanceUsd)}`,
      `Card rewards: ${formatUsd(result.card.annualCashbackUsd)}`,
      `Balance rewards: ${formatUsd(result.balance.annualEarningsUsd)}`,
      `Operating fees: ${formatUsd(result.costs.operatingFeesUsd)}`,
      `Qualification cost: ${formatUsd(result.costs.qualificationUsd)} (${result.qualification.label})`,
      `Product net value: ${formatUsd(result.summary.netAnnualValueUsd)}`,
      `AVAX price scenario P&L: ${formatUsd(result.rewardExposure.scenarioPnlUsd)}`,
      `Total scenario outcome: ${formatUsd(result.rewardExposure.totalScenarioOutcomeUsd)}`,
      `Terms: ${TERMS_VERSION}; verified ${PRODUCT_TERMS_METADATA.verifiedAt}`,
      `Methodology: https://ethenacalc.bimlabs.xyz/methodology`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 1800);
    } catch {
      setCopyStatus("failed");
    }
  }

  const maxBar = Math.max(result.card.annualCashbackUsd, result.balance.annualEarningsUsd, result.costs.totalUsd, 1);
  const positiveNet = result.summary.netAnnualValueUsd >= 0;

  return (
    <main className="site-shell">
      <header className="site-header">
        <div className="brand-lockup"><span>Ethena Pay <em>calculator</em></span></div>
        <Link href="/methodology" className="header-link">Methodology <ExternalLink size={14} aria-hidden="true" /></Link>
      </header>

      <section className="workspace" aria-label="Ethena Pay calculator">
        <div className="workspace-heading">
          <div>
            <p className="eyebrow">Annual value model <span className="eyebrow-dot" /> Version {TERMS_VERSION}</p>
            <h1>What is Ethena Pay worth to you?</h1>
          </div>
          <p className="heading-aside">Estimate card rewards, balance earnings and the costs of reaching your tier.</p>
        </div>

        <a className="mobile-outcome" href="#annual-outcome" aria-label={`Jump to annual outcome: ${formatUsd(result.summary.netAnnualValueUsd)} for ${result.tierName}`}>
          <span><small>{result.tierName} · annual product value</small><strong>{formatUsd(result.summary.netAnnualValueUsd)}</strong></span><ArrowUpRight size={19} aria-hidden="true" />
        </a>

        <div className="workspace-grid">
          <div className="input-column">
            <section className="panel input-panel" aria-labelledby="your-scenario-heading">
              <div className="panel-heading">
                <div><span className="section-index">01 / YOUR SCENARIO</span><h2 id="your-scenario-heading">Start with your numbers</h2></div>
                <button className="ghost-button" type="button" onClick={() => {
                  setAssumptions(liveAvaxPriceUsd === null ? DEFAULT_ASSUMPTIONS : {
                    ...DEFAULT_ASSUMPTIONS,
                    avaxCurrentPriceUsd: liveAvaxPriceUsd,
                    avaxFuturePriceUsd: liveAvaxPriceUsd,
                  });
                  setMarketStatus(liveAvaxPriceUsd === null ? "fallback" : "live");
                }}><RotateCcw size={14} /> Reset</button>
              </div>

              <fieldset className="tier-picker">
                <legend className="field__label">Choose a tier</legend>
                <div className="tier-options">
                  {(["auto", ...TIER_ORDER] as TierSelection[]).map((tier) => (
                    <button key={tier} type="button" className={`tier-option ${assumptions.tierSelection === tier ? "tier-option--active" : ""}`} aria-pressed={assumptions.tierSelection === tier} onClick={() => selectTier(tier)}>
                      <span>{tier === "auto" ? "Find my best" : TIERS[tier].name}</span>
                      <small>{tier === "auto" ? "Compare all tiers" : `${formatPercent(TIERS[tier].headlineCashbackRate)} headline`}</small>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="core-inputs">
                <NumberField label="Monthly eligible card spend" value={assumptions.monthlyEligibleSpendUsd} onChange={(value) => update("monthlyEligibleSpendUsd", value)} prefix="$" step={100} hint="Only settled, qualifying purchases count. The same monthly pattern is repeated for 12 months." />
                <NumberField label="Average eligible USDe balance" value={assumptions.averageEligibleBalanceUsd} onChange={(value) => update("averageEligibleBalanceUsd", value)} prefix="$" step={500} hint="Average USDe held over the year, not monthly deposits. $10,000 held all year or $20,000 for six months both count as a $10,000 average." />
              </div>
            </section>

              {assumptions.tierSelection === "auto" || result.tierId !== "standard" ? (
                <section className="panel qualification-panel" aria-label="Tier qualification">
                  <SelectField<QualificationMethod>
                    label={assumptions.tierSelection === "auto" ? "How you can qualify for paid tiers" : `How you qualify for ${result.tierName}`}
                    value={assumptions.qualificationMethod}
                    onChange={(value) => setAssumptions((current) => ({ ...current, qualificationMethod: value, alreadyQualifiedTier: value === "already_qualified" && current.tierSelection === "vip" ? "vip" : current.alreadyQualifiedTier }))}
                    options={[
                      { value: "cheapest", label: "Lowest modeled cost" },
                      { value: "ena_lock", label: assumptions.tierSelection === "auto" ? "Tier-required ENA lock" : `${formatUsd(result.tierId === "pro" ? 2_000 : 10_000)} ENA lock` },
                      { value: "referrals", label: assumptions.tierSelection === "auto" ? "Tier-required referrals" : `Refer ${result.tierId === "pro" ? 10 : 50} users` },
                      { value: "already_qualified", label: "Already qualified" },
                    ]}
                  />
                  {assumptions.qualificationMethod === "already_qualified" ? <SelectField label="Highest tier you already hold" value={assumptions.alreadyQualifiedTier} onChange={(value) => update("alreadyQualifiedTier", value)} options={[{ value: "pro", label: "Pro" }, { value: "vip", label: "VIP" }]} hint="Automatic comparison counts existing qualification only through this tier." /> : null}
                  <p className="qualification-note">{result.tierId === "standard" ? "Standard currently leads and has no qualification cost. The paid-tier comparison uses your selected path." : <>Modeled path: <strong>{result.qualification.label}</strong>. {result.qualification.explanation}</>}</p>
                  {assumptions.qualificationMethod === "referrals" || assumptions.qualificationMethod === "cheapest" ? (
                    <NumberField label="Assumed cost per qualifying referral" value={assumptions.referralCostUsd} onChange={(value) => update("referralCostUsd", value)} prefix="$" step={10} hint="Your estimated cost to acquire each approved referral; set it to $0 if referrals cost you nothing." />
                  ) : null}
                  {assumptions.qualificationMethod === "cheapest" ? <p className="field__hint">The comparison uses the lower modeled cost of locking ENA or referring users for each paid tier.</p> : null}
                </section>
              ) : null}

            <AdvancedAssumptions
              assumptions={assumptions}
              tierId={result.tierId}
              marketStatus={marketStatus}
              marketFetchedAt={marketFetchedAt}
              update={update}
              updatePercent={updatePercent}
              onMarketStatusChange={setMarketStatus}
            />
          </div>

          <div className="result-column">
            <section className="panel hero-result" id="annual-outcome" aria-labelledby="result-heading">
              <div className="hero-result__top"><span className="section-index">03 / ANNUAL OUTCOME</span><span className="tier-badge">{result.tierName} tier</span></div>
              <div className="hero-result__main"><p id="result-heading">Product net annual value</p><strong className={positiveNet ? "positive" : "negative"}>{formatUsd(result.summary.netAnnualValueUsd)}</strong><span>Before any AVAX price change</span></div>
              <div className="result-bars"><ResultBar label="Card rewards" value={result.card.annualCashbackUsd} max={maxBar} type="card" /><ResultBar label="Balance earnings" value={result.balance.annualEarningsUsd} max={maxBar} type="balance" /><ResultBar label="Total costs" value={result.costs.totalUsd} max={maxBar} type="cost" /></div>
              <div className="hero-result__footer"><div><span>Effective cashback</span><strong>{formatPercent(result.card.blendedRate, 2)}</strong></div><div><span>Effective balance rate</span><strong>{formatPercent(result.balance.effectiveYield, 2)}</strong></div></div>
            </section>

            <section className="panel recommendation-panel" aria-labelledby="recommendation-heading">
              <span className="section-index">TIER DECISION</span>
              <div className="recommendation-panel__line"><h2 id="recommendation-heading">{recommendation.recommended.tierName} is the best modeled tier</h2><span>{recommendation.differenceUsd >= 0 ? <ArrowUpRight size={21} /> : <ArrowDownRight size={21} />}</span></div>
              <p>{recommendation.reason} The comparison uses each tier&apos;s modeled qualification path and excludes AVAX price movement.</p>
              <div className="recommendation-panel__bottom"><span>Lead over next best</span><strong>{formatUsd(recommendation.differenceUsd)}</strong></div>
              {assumptions.tierSelection !== "auto" && result.tierId !== recommendation.recommended.tierId ? <p className="selection-note">You selected {result.tierName}; the result above shows that tier while this recommendation reflects the strongest modeled annual value.</p> : null}
            </section>

            <ResultDetail result={result} assumptions={assumptions} />

            <section className="panel exposure-panel" aria-labelledby="exposure-heading">
              <div className="panel-heading panel-heading--compact"><div><span className="section-index">AVAX SCENARIO</span><h2 id="exposure-heading">Reward exposure</h2></div></div>
              <div className="line-item"><span>Product net value</span><strong>{formatUsd(result.summary.netAnnualValueUsd)}</strong></div>
              <div className="line-item"><span>AVAX price P&amp;L</span><strong className={result.rewardExposure.scenarioPnlUsd < 0 ? "negative" : ""}>{formatUsd(result.rewardExposure.scenarioPnlUsd)}</strong></div>
              <div className="line-item line-item--total"><span>Total scenario outcome</span><strong>{formatUsd(result.rewardExposure.totalScenarioOutcomeUsd)}</strong></div>
              <p className="panel-footnote">{assumptions.avaxTreatment === "sell" ? "All AVAX rewards are modeled as sold at credit, so price movement is zero." : `${result.rewardExposure.retainedAvax.toFixed(4)} AVAX modeled as retained at ${formatUsdPrecise(assumptions.avaxCurrentPriceUsd)} per AVAX.`} AVAX returns are speculative and shown separately from product value.</p>
            </section>

            <div className="result-actions"><button type="button" className="action-button" onClick={copySummary}>{copyStatus === "copied" ? <Check size={15} /> : <Copy size={15} />}{copyStatus === "copied" ? "Copied summary" : "Copy summary"}</button>{copyStatus === "failed" ? <span className="copy-error">Clipboard unavailable in this browser.</span> : null}</div>
          </div>
        </div>
      </section>

      <footer className="site-footer"><p>Illustrative model · Product terms reviewed {PRODUCT_TERMS_METADATA.verifiedAt} · Promotional rewards can change. Check eligibility and final fees in the Ethena Pay app.</p><Link href="/methodology">Sources &amp; calculation methodology <ArrowUpRight size={14} /></Link></footer>
    </main>
  );
}
