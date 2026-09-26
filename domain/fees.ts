import type { Currency } from "@/types";

export function calculateFees({
  annualEligibleSpendUsd,
  nonUsdSpendPercent,
  networkFxRate,
  monthlyDepositsUsd,
  monthlyWithdrawalsUsd,
  primaryCurrency,
  otherCurrencyDepositFeeRate,
  soldRewardValueUsd,
  rewardConversionRate,
  annualOtherCostsUsd,
}: {
  annualEligibleSpendUsd: number;
  nonUsdSpendPercent: number;
  networkFxRate: number;
  monthlyDepositsUsd: number;
  monthlyWithdrawalsUsd: number;
  primaryCurrency: Currency;
  otherCurrencyDepositFeeRate: number;
  soldRewardValueUsd: number;
  rewardConversionRate: number;
  annualOtherCostsUsd: number;
}) {
  const nonUsdShare = Math.min(1, Math.max(0, nonUsdSpendPercent));
  const fxUsd = Math.max(0, annualEligibleSpendUsd) * nonUsdShare * Math.max(0, networkFxRate);
  const depositsUsd = Math.max(0, monthlyDepositsUsd) * 12 *
    (primaryCurrency === "OTHER" ? Math.max(0, otherCurrencyDepositFeeRate) : 0);
  const withdrawalRate = primaryCurrency === "USD" ? 0.0005 : 0.001;
  const withdrawalsUsd = Math.max(0, monthlyWithdrawalsUsd) * 12 * withdrawalRate;
  const rewardConversionUsd = Math.max(0, soldRewardValueUsd) * Math.max(0, rewardConversionRate);
  const otherUsd = Math.max(0, annualOtherCostsUsd);
  const operatingFeesUsd = fxUsd + depositsUsd + withdrawalsUsd + rewardConversionUsd + otherUsd;

  return { fxUsd, depositsUsd, withdrawalsUsd, rewardConversionUsd, otherUsd, operatingFeesUsd };
}
