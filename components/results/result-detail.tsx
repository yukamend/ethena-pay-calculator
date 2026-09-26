import type { CalculationResult, CalculatorAssumptions } from "@/types";
import { formatPercent, formatUsd } from "@/lib/format";
import { TIERS } from "@/config/tiers";

function Row({ label, value, note }: { label: string; value: number; note?: string }) {
  return <div className="line-item"><span>{label}{note ? <small>{note}</small> : null}</span><strong>{formatUsd(value)}</strong></div>;
}

export function ResultDetail({ result, assumptions }: { result: CalculationResult; assumptions: CalculatorAssumptions }) {
  return (
    <div className="detail-stack">
      <section className="panel detail-panel" aria-labelledby="card-heading">
        <div className="panel-heading panel-heading--compact"><div><span className="section-index">CARD VALUE</span><h2 id="card-heading">Cashback in AVAX</h2></div><strong className="heading-value">{formatUsd(result.card.annualCashbackUsd)}<small>/ year</small></strong></div>
        <div className="stat-strip"><span>Monthly <strong>{formatUsd(result.card.monthlyCashbackUsd)}</strong></span><span>Headline <strong>{formatPercent(result.card.headlineRate)}</strong></span><span>Blended <strong>{formatPercent(result.card.blendedRate, 2)}</strong></span></div>
        <div className="breakdown-label">Monthly progressive bands</div>
        {result.card.bandLines.map((line) => <Row key={line.label} label={`${line.label} at ${formatPercent(line.rate)}`} value={line.rewardUsd} note={`${formatUsd(line.spendUsd)} of spend`} />)}
        {result.card.monthlyPromotionCashbackUsd > 0 ? <Row label="Favourite-brand promotion" value={result.card.monthlyPromotionCashbackUsd} note="10% total rate assumed; modeled outside ordinary bands" /> : null}
        {result.tierId !== "standard" && assumptions.favoriteBrandMonthlySpendUsd === 0 ? <p className="panel-footnote">Favourite-brand spend is set to $0. Enter eligible spend to model the 10% promotion; eligibility and any cap may vary.</p> : null}
        <div className="breakdown-label">Included perks</div>
        <ul className="perk-list">{TIERS[result.tierId].perks.map((perk) => <li key={perk}>{perk}</li>)}</ul>
      </section>

      <section className="panel detail-panel" aria-labelledby="balance-heading">
        <div className="panel-heading panel-heading--compact"><div><span className="section-index">BALANCE VALUE</span><h2 id="balance-heading">Balance earnings</h2></div><strong className="heading-value">{formatUsd(result.balance.annualEarningsUsd)}<small>/ year</small></strong></div>
        <Row label="Underlying base earnings" value={result.balance.baseEarningsUsd} note={`At assumed ${formatPercent(assumptions.baseBalanceRate)} USDe rate`} />
        <Row label="Incremental tier boost" value={result.balance.incrementalBoostUsd} note={`Applies up to ${formatUsd(result.balance.capUsd)} eligible balance`} />
        <Row label="Earnings above boost cap" value={result.balance.aboveCapEarningsUsd} note={`${formatUsd(result.balance.aboveCapBalanceUsd)} above cap`} />
        <div className="line-item line-item--soft"><span>Difference vs alternative</span><strong className={result.balance.opportunityCostUsd > 0 ? "negative" : "positive"}>{formatUsd(-result.balance.opportunityCostUsd)}</strong></div>
        {assumptions.monthlyEligibleSpendUsd <= 0 ? <p className="panel-footnote">No qualifying card spend is entered. The official monthly activity requirement removes the tier boost; base earnings remain.</p> : null}
      </section>

      <section className="panel detail-panel" aria-labelledby="costs-heading">
        <div className="panel-heading panel-heading--compact"><div><span className="section-index">COSTS</span><h2 id="costs-heading">Annual costs</h2></div><strong className="heading-value">{formatUsd(result.costs.totalUsd)}</strong></div>
        <Row label="Qualification opportunity cost" value={result.costs.qualificationUsd} note={result.qualification.label} />
        <Row label="Network FX pass-through" value={result.costs.fxUsd} />
        <Row label="Deposit fees" value={result.costs.depositsUsd} />
        <Row label="Bank withdrawal fees" value={result.costs.withdrawalsUsd} />
        <Row label="Reward conversion" value={result.costs.rewardConversionUsd} />
        {result.costs.otherUsd > 0 ? <Row label="Other user-entered costs" value={result.costs.otherUsd} /> : null}
        <p className="panel-footnote">{result.qualification.capitalRequiredUsd > 0 ? <>Capital required: {formatUsd(result.qualification.capitalRequiredUsd)}. This is committed capital, not a fee. ENA price risk is not included.</> : "No qualification capital is required for the selected path."}</p>
        <div className="break-even"><span>Qualification cost covered by</span><strong>{result.breakEvenMonthlySpendUsd === null ? "No spend-only break-even" : result.breakEvenMonthlySpendUsd === 0 ? "No qualification cost" : `${formatUsd(result.breakEvenMonthlySpendUsd)} monthly card spend`}</strong><small>{result.breakEvenBalanceUsd === null ? "No balance-only break-even within the tier cap" : result.breakEvenBalanceUsd === 0 ? "No balance needed to cover qualification cost" : `or ${formatUsd(result.breakEvenBalanceUsd)} eligible balance at the modeled boost rate`}</small></div>
      </section>
    </div>
  );
}
