import { DEFAULT_MARKET_ASSUMPTIONS } from "./terms";
import type { CalculatorAssumptions } from "@/types";

export const DEFAULT_ASSUMPTIONS: CalculatorAssumptions = {
  tierSelection: "auto",
  monthlyEligibleSpendUsd: 2_500,
  averageEligibleBalanceUsd: 5_000,
  qualificationMethod: "cheapest",
  referralCostUsd: 50,
  alreadyQualifiedTier: "pro",
  primaryCurrency: "USD",
  nonUsdSpendPercent: 0,
  monthlyDepositsUsd: 2_500,
  monthlyWithdrawalsUsd: 500,
  alternativeYieldRate: 0.05,
  baseBalanceRate: DEFAULT_MARKET_ASSUMPTIONS.baseBalanceRate,
  favoriteBrandMonthlySpendUsd: 0,
  networkFxRate: DEFAULT_MARKET_ASSUMPTIONS.networkFxRate,
  otherCurrencyDepositFeeRate: 0,
  rewardConversionRate: DEFAULT_MARKET_ASSUMPTIONS.rewardConversionRate,
  annualOtherCostsUsd: 0,
  avaxTreatment: "sell",
  retainedRewardPercent: 0.5,
  avaxCurrentPriceUsd: DEFAULT_MARKET_ASSUMPTIONS.avaxPriceUsd,
  avaxFuturePriceUsd: DEFAULT_MARKET_ASSUMPTIONS.avaxPriceUsd,
};
