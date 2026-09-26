import type { CalculatorAssumptions, TierId } from "@/types";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";

export type MarketStatus = "loading" | "live" | "fallback" | "edited";

type AdvancedAssumptionsProps = {
  assumptions: CalculatorAssumptions;
  tierId: TierId;
  marketStatus: MarketStatus;
  marketFetchedAt: string | null;
  update: <K extends keyof CalculatorAssumptions>(key: K, value: CalculatorAssumptions[K]) => void;
  updatePercent: <K extends keyof CalculatorAssumptions>(key: K, percentage: number) => void;
  onMarketStatusChange: (status: MarketStatus) => void;
};

export function AdvancedAssumptions({
  assumptions,
  tierId,
  marketStatus,
  marketFetchedAt,
  update,
  updatePercent,
  onMarketStatusChange,
}: AdvancedAssumptionsProps) {
  return (
    <section className="panel advanced-panel" aria-labelledby="advanced-heading">
      <div className="panel-heading panel-heading--compact"><div><span className="section-index">02 / ADJUST THE MODEL</span><h2 id="advanced-heading">Advanced assumptions</h2></div></div>
      <details className="assumption-group"><summary>Spending &amp; reward promotions <span>Currency and favourite brand</span></summary>
        <div className="assumption-grid">
          <SelectField label="Primary spending currency" value={assumptions.primaryCurrency} onChange={(value) => update("primaryCurrency", value)} hint="The model assumes deposits and bank withdrawals use this currency too. Set the non-USD card-spend share separately." options={[
            { value: "USD", label: "USD" }, { value: "EUR", label: "EUR" }, { value: "GBP", label: "GBP" }, { value: "OTHER", label: "Other currency" },
          ]} />
          <NumberField label="Non-USD share of card spend" value={assumptions.nonUsdSpendPercent * 100} onChange={(value) => updatePercent("nonUsdSpendPercent", value)} suffix="%" max={100} step={5} hint="Card network conversion fees can apply even though Ethena's own markup is 0%." />
          {tierId !== "standard" ? <NumberField label="Monthly favourite-brand spend" value={assumptions.favoriteBrandMonthlySpendUsd} onChange={(value) => update("favoriteBrandMonthlySpendUsd", value)} prefix="$" step={50} hint="Assumed to receive 10% total promotional cashback instead of the ordinary band rate. Promo eligibility and any cap must be confirmed in-app." /> : null}
          <NumberField label="Network FX fee assumption" value={assumptions.networkFxRate * 100} onChange={(value) => updatePercent("networkFxRate", value)} suffix="%" step={0.1} hint="Ethena adds no FX markup, but the card network may charge a conversion fee, typically around 1%." />
        </div>
      </details>
      <details className="assumption-group"><summary>Funding, withdrawals &amp; other costs <span>Monthly flows and fees</span></summary>
        <div className="assumption-grid">
          <NumberField label="Monthly deposits" value={assumptions.monthlyDepositsUsd} onChange={(value) => update("monthlyDepositsUsd", value)} prefix="$" step={100} />
          <NumberField label="Monthly bank withdrawals" value={assumptions.monthlyWithdrawalsUsd} onChange={(value) => update("monthlyWithdrawalsUsd", value)} prefix="$" step={100} hint="Bank withdrawal fee: 0.05% for USD, or 0.1% for other currencies." />
          {assumptions.primaryCurrency === "OTHER" ? <NumberField label="Other-currency deposit fee" value={assumptions.otherCurrencyDepositFeeRate * 100} onChange={(value) => updatePercent("otherCurrencyDepositFeeRate", value)} suffix="%" step={0.1} hint="USD, EUR and GBP deposits are free. Enter the fee for another currency if one applies." /> : null}
          <NumberField label="Reward conversion cost" value={assumptions.rewardConversionRate * 100} onChange={(value) => updatePercent("rewardConversionRate", value)} suffix="%" step={0.1} hint="Your assumed cost for selling AVAX; this is not a stated Ethena fee." />
          <NumberField label="Other annual costs" value={assumptions.annualOtherCostsUsd} onChange={(value) => update("annualOtherCostsUsd", value)} prefix="$" step={10} hint="Optional merchant surcharge, gas, funding partner charge or other disclosed cost." />
        </div>
      </details>
      <details className="assumption-group"><summary>Balance &amp; alternative return <span>Base rate and opportunity cost</span></summary>
        <div className="assumption-grid">
          <NumberField label="Underlying USDe base rate" value={assumptions.baseBalanceRate * 100} onChange={(value) => updatePercent("baseBalanceRate", value)} suffix="%" step={0.1} hint="Illustrative 3.8% starting rate for balance outside the tier boost. Edit to your current USDe rate." />
          <NumberField label="Alternative annual return" value={assumptions.alternativeYieldRate * 100} onChange={(value) => updatePercent("alternativeYieldRate", value)} suffix="%" step={0.1} hint="Your opportunity-cost assumption for the balance and any ENA lock." />
        </div>
      </details>
      <details className="assumption-group"><summary>AVAX reward exposure <span>Sale or hold scenario</span></summary>
        <div className="assumption-grid">
          <SelectField label="What you do with AVAX" value={assumptions.avaxTreatment} onChange={(value) => update("avaxTreatment", value)} options={[
            { value: "sell", label: "Sell immediately" }, { value: "hold", label: "Hold all" }, { value: "custom", label: "Retain a custom share" },
          ]} />
          {assumptions.avaxTreatment === "custom" ? <NumberField label="Share of rewards retained" value={assumptions.retainedRewardPercent * 100} onChange={(value) => updatePercent("retainedRewardPercent", value)} suffix="%" max={100} step={5} /> : null}
          {assumptions.avaxTreatment !== "sell" ? <>
            <NumberField label="Current AVAX price" value={assumptions.avaxCurrentPriceUsd} onChange={(value) => { update("avaxCurrentPriceUsd", Math.max(0.01, value)); onMarketStatusChange("edited"); }} prefix="$" min={0.01} step={0.01} hint="Live CoinGecko price when available; otherwise a clearly marked editable fallback." />
            <NumberField label="Future AVAX price" value={assumptions.avaxFuturePriceUsd} onChange={(value) => update("avaxFuturePriceUsd", value)} prefix="$" step={0.01} hint="Your scenario, not a forecast." />
          </> : null}
        </div>
        <p className={`data-status data-status--${marketStatus}`}>AVAX price: {marketStatus === "live" ? `Live CoinGecko quote, ${marketFetchedAt ? new Date(marketFetchedAt).toLocaleString() : "recent"}` : marketStatus === "loading" ? "Checking live quote…" : marketStatus === "edited" ? "User-edited assumption" : "Fallback assumption — live quote unavailable. Edit the price if holding rewards."}</p>
      </details>
    </section>
  );
}
