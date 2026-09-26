import { TIERS, TIER_ORDER } from "@/config/tiers";
import type { CalculationResult, CalculatorAssumptions, Recommendation, TierConfig, TierId } from "@/types";
import { calculateBalanceValue } from "./balance-yield";
import { calculateCardValue } from "./cashback";
import { calculateFees } from "./fees";
import { calculateQualification } from "./qualification";
import { calculateRewardExposure, retainedRewardShare } from "./reward-exposure";

function calculateBreakEvenMonthlySpend(
  tier: TierConfig,
  annualQualificationCostUsd: number,
  favoriteBrandMonthlySpendUsd: number,
) {
  if (annualQualificationCostUsd <= 0) return 0;
  let low = 0;
  let high = 100_000;
  const maxReward = calculateCardValue(high, favoriteBrandMonthlySpendUsd, tier.cashbackBands, tier.promotionRate).annualRewardUsd;
  if (maxReward < annualQualificationCostUsd) return null;

  for (let index = 0; index < 50; index += 1) {
    const middle = (low + high) / 2;
    const reward = calculateCardValue(middle, favoriteBrandMonthlySpendUsd, tier.cashbackBands, tier.promotionRate).annualRewardUsd;
    if (reward >= annualQualificationCostUsd) high = middle;
    else low = middle;
  }
  return high;
}

function calculateBreakEvenBalance(
  tier: TierConfig,
  annualQualificationCostUsd: number,
  baseRate: number,
  hasQualifyingSpend: boolean,
) {
  if (annualQualificationCostUsd <= 0) return 0;
  if (!hasQualifyingSpend) return null;
  const boostRate = Math.max(0, tier.balanceRate - Math.max(0, baseRate));
  if (boostRate === 0) return null;
  const balance = annualQualificationCostUsd / boostRate;
  return balance <= tier.balanceCapUsd ? balance : null;
}

export function calculateForTier(
  tierId: TierId,
  assumptions: CalculatorAssumptions,
): CalculationResult {
  const tier = TIERS[tierId];
  const cardValue = calculateCardValue(
    assumptions.monthlyEligibleSpendUsd,
    assumptions.favoriteBrandMonthlySpendUsd,
    tier.cashbackBands,
    tier.promotionRate,
  );
  const balanceValue = calculateBalanceValue({
    averageBalanceUsd: assumptions.averageEligibleBalanceUsd,
    baseRate: assumptions.baseBalanceRate,
    tierRate: tier.balanceRate,
    tierCapUsd: tier.balanceCapUsd,
    alternativeYieldRate: assumptions.alternativeYieldRate,
  });
  // Official pricing requires one qualifying card transaction per month for the boost.
  if (assumptions.monthlyEligibleSpendUsd <= 0) {
    balanceValue.incrementalBoostUsd = 0;
    balanceValue.annualEarningsUsd = balanceValue.baseEarningsUsd;
    balanceValue.effectiveYield = assumptions.averageEligibleBalanceUsd > 0
      ? balanceValue.annualEarningsUsd / assumptions.averageEligibleBalanceUsd : 0;
    balanceValue.opportunityCostUsd = Math.max(0, assumptions.averageEligibleBalanceUsd) *
      Math.max(0, assumptions.alternativeYieldRate) - balanceValue.annualEarningsUsd;
  }
  const qualification = calculateQualification(
    tier,
    assumptions.qualificationMethod,
    assumptions.alternativeYieldRate,
    assumptions.referralCostUsd,
    assumptions.alreadyQualifiedTier,
  );
  const retainedShare = retainedRewardShare(
    assumptions.avaxTreatment,
    assumptions.retainedRewardPercent,
  );
  const soldRewardValueUsd = cardValue.annualRewardUsd * (1 - retainedShare);
  const fees = calculateFees({
    annualEligibleSpendUsd: Math.max(0, assumptions.monthlyEligibleSpendUsd) * 12,
    nonUsdSpendPercent: assumptions.nonUsdSpendPercent,
    networkFxRate: assumptions.networkFxRate,
    monthlyDepositsUsd: assumptions.monthlyDepositsUsd,
    monthlyWithdrawalsUsd: assumptions.monthlyWithdrawalsUsd,
    primaryCurrency: assumptions.primaryCurrency,
    otherCurrencyDepositFeeRate: assumptions.otherCurrencyDepositFeeRate,
    soldRewardValueUsd,
    rewardConversionRate: assumptions.rewardConversionRate,
    annualOtherCostsUsd: assumptions.annualOtherCostsUsd,
  });
  const netAnnualValueUsd = cardValue.annualRewardUsd + balanceValue.annualEarningsUsd -
    fees.operatingFeesUsd - qualification.annualCostUsd;
  const rewardExposure = calculateRewardExposure({
    annualRewardUsd: cardValue.annualRewardUsd,
    treatment: assumptions.avaxTreatment,
    customRetainedPercent: assumptions.retainedRewardPercent,
    currentAvaxPriceUsd: assumptions.avaxCurrentPriceUsd,
    futureAvaxPriceUsd: assumptions.avaxFuturePriceUsd,
    productNetValueUsd: netAnnualValueUsd,
  });

  return {
    tierId,
    tierName: tier.name,
    card: {
      monthlyBaseCashbackUsd: cardValue.baseRewardUsd,
      monthlyPromotionCashbackUsd: cardValue.promotionRewardUsd,
      monthlyCashbackUsd: cardValue.monthlyRewardUsd,
      annualCashbackUsd: cardValue.annualRewardUsd,
      headlineRate: tier.headlineCashbackRate,
      blendedRate: cardValue.blendedRate,
      bandLines: cardValue.lines,
    },
    balance: {
      ...balanceValue,
      capUsd: tier.balanceCapUsd,
    },
    costs: {
      qualificationUsd: qualification.annualCostUsd,
      ...fees,
      totalUsd: qualification.annualCostUsd + fees.operatingFeesUsd,
    },
    qualification,
    rewardExposure,
    breakEvenMonthlySpendUsd: calculateBreakEvenMonthlySpend(
      tier,
      qualification.annualCostUsd,
      assumptions.favoriteBrandMonthlySpendUsd,
    ),
    breakEvenBalanceUsd: calculateBreakEvenBalance(
      tier,
      qualification.annualCostUsd,
      assumptions.baseBalanceRate,
      assumptions.monthlyEligibleSpendUsd > 0,
    ),
    summary: {
      productId: "ethena-pay",
      tierId,
      annualCardRewardsUsd: cardValue.annualRewardUsd,
      annualBalanceRewardsUsd: balanceValue.annualEarningsUsd,
      annualFeesUsd: fees.operatingFeesUsd,
      qualificationCostUsd: qualification.annualCostUsd,
      capitalRequiredUsd: qualification.capitalRequiredUsd,
      netAnnualValueUsd,
    },
  };
}

export function calculateRecommendation(assumptions: CalculatorAssumptions): Recommendation {
  const allResults = TIER_ORDER.map((tierId) => calculateForTier(tierId, assumptions));
  const sorted = [...allResults].sort((a, b) =>
    b.summary.netAnnualValueUsd - a.summary.netAnnualValueUsd ||
    TIER_ORDER.indexOf(a.tierId) - TIER_ORDER.indexOf(b.tierId));
  const recommended = sorted[0];
  const selected = assumptions.tierSelection === "auto"
    ? recommended
    : allResults.find((result) => result.tierId === assumptions.tierSelection) ?? recommended;
  const alternatives = sorted.filter((result) => result.tierId !== recommended.tierId);
  const nextBest = alternatives[0] ?? null;
  const differenceUsd = nextBest
    ? recommended.summary.netAnnualValueUsd - nextBest.summary.netAnnualValueUsd
    : 0;
  const reason = nextBest
    ? `${recommended.tierName} produces ${differenceUsd >= 0 ? "$" + Math.round(differenceUsd).toLocaleString() + " more" : "$" + Math.round(Math.abs(differenceUsd)).toLocaleString() + " less"} annual product value than ${nextBest.tierName} under these assumptions.`
    : `${recommended.tierName} is the only modeled tier.`;

  return { selected, recommended, alternatives, nextBest, differenceUsd, reason };
}
