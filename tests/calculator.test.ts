import { describe, expect, it } from "vitest";
import { TIERS, TIER_ORDER } from "@/config/tiers";
import { DEFAULT_ASSUMPTIONS } from "@/config/defaults";
import { calculateTieredCashback, calculateCardValue } from "@/domain/cashback";
import { calculateBalanceValue } from "@/domain/balance-yield";
import { calculateFees } from "@/domain/fees";
import { calculateQualification } from "@/domain/qualification";
import { calculateRewardExposure } from "@/domain/reward-exposure";
import { calculateForTier, calculateRecommendation } from "@/domain/calculate";
import type { CalculatorAssumptions } from "@/types";

const input = (change: Partial<CalculatorAssumptions> = {}): CalculatorAssumptions => ({
  ...DEFAULT_ASSUMPTIONS,
  ...change,
});

describe("progressive cashback bands", () => {
  for (const tierId of TIER_ORDER) {
    const tier = TIERS[tierId];
    it(`${tier.name}: returns zero at zero spend`, () => {
      expect(calculateTieredCashback(0, tier.cashbackBands).rewardUsd).toBe(0);
    });

    let previousCeiling = 0;
    let previousReward = 0;
    for (let index = 0; index < tier.cashbackBands.length; index += 1) {
      const band = tier.cashbackBands[index];
      if (band.upToMonthlySpendUsd === null) continue;
      const ceiling = band.upToMonthlySpendUsd;
      const expectedAt = previousReward + (ceiling - previousCeiling) * band.rate;
      it(`${tier.name}: below, at, and above ${ceiling}`, () => {
        const below = calculateTieredCashback(ceiling - 1, tier.cashbackBands).rewardUsd;
        const at = calculateTieredCashback(ceiling, tier.cashbackBands).rewardUsd;
        const above = calculateTieredCashback(ceiling + 1, tier.cashbackBands).rewardUsd;
        expect(below).toBeCloseTo(expectedAt - band.rate, 6);
        expect(at).toBeCloseTo(expectedAt, 6);
        expect(above).toBeCloseTo(expectedAt + tier.cashbackBands[index + 1].rate, 6);
      });
      previousCeiling = ceiling;
      previousReward = expectedAt;
    }
  }

  it("matches the official Pro worked example at $9,000", () => {
    const value = calculateTieredCashback(9_000, TIERS.pro.cashbackBands);
    expect(value.rewardUsd).toBe(380);
    expect(value.lines.map((line) => line.rewardUsd)).toEqual([360, 20]);
  });

  it("matches the Standard and VIP worked cashback amounts", () => {
    expect(calculateTieredCashback(2_500, TIERS.standard.cashbackBands).rewardUsd).toBe(100);
    expect(calculateTieredCashback(40_000, TIERS.vip.cashbackBands).rewardUsd).toBe(1_300);
  });

  it("annualizes monthly cashback exactly", () => {
    const card = calculateCardValue(2_500, 0, TIERS.standard.cashbackBands, null);
    expect(card.monthlyRewardUsd).toBe(100);
    expect(card.annualRewardUsd).toBe(1_200);
    expect(card.blendedRate).toBe(0.04);
  });

  it("models promotional brand spend separately without exceeding total entered spend", () => {
    const card = calculateCardValue(1_000, 2_000, TIERS.pro.cashbackBands, 0.1);
    expect(card.promotionalSpendUsd).toBe(1_000);
    expect(card.promotionRewardUsd).toBe(100);
    expect(card.baseRewardUsd).toBe(0);
  });
});

describe("balance earnings", () => {
  it("separates base, capped boost, and above-cap earnings", () => {
    const result = calculateBalanceValue({ averageBalanceUsd: 20_000, baseRate: 0.038, tierRate: 0.06, tierCapUsd: 15_000, alternativeYieldRate: 0.05 });
    expect(result.baseEarningsUsd).toBe(760);
    expect(result.incrementalBoostUsd).toBeCloseTo(330);
    expect(result.aboveCapEarningsUsd).toBe(190);
    expect(result.annualEarningsUsd).toBeCloseTo(1_090);
    expect(result.opportunityCostUsd).toBeCloseTo(-90);
  });

  it("keeps the higher base rate without a negative boost", () => {
    const result = calculateBalanceValue({ averageBalanceUsd: 10_000, baseRate: 0.07, tierRate: 0.06, tierCapUsd: 15_000, alternativeYieldRate: 0.05 });
    expect(result.incrementalBoostUsd).toBe(0);
    expect(result.annualEarningsUsd).toBeCloseTo(700);
  });

  it("is zero when the balance is zero", () => {
    expect(calculateForTier("vip", input({ averageEligibleBalanceUsd: 0 })).balance.annualEarningsUsd).toBe(0);
  });

  it("removes the boost when there is no qualifying monthly spend", () => {
    const result = calculateForTier("standard", input({ monthlyEligibleSpendUsd: 0, averageEligibleBalanceUsd: 5_000 }));
    expect(result.balance.baseEarningsUsd).toBe(190);
    expect(result.balance.incrementalBoostUsd).toBe(0);
    expect(result.balance.annualEarningsUsd).toBe(190);
  });

  it("does not suggest balance-only break-even without qualifying card activity", () => {
    const result = calculateForTier("pro", input({ monthlyEligibleSpendUsd: 0, averageEligibleBalanceUsd: 15_000 }));
    expect(result.balance.incrementalBoostUsd).toBe(0);
    expect(result.breakEvenBalanceUsd).toBeNull();
  });
});

describe("qualification paths", () => {
  it("prices free, ENA lock, referrals, and already-qualified paths", () => {
    expect(calculateQualification(TIERS.standard, "cheapest", 0.05, 50).annualCostUsd).toBe(0);
    expect(calculateQualification(TIERS.pro, "ena_lock", 0.05, 50)).toMatchObject({ annualCostUsd: 100, capitalRequiredUsd: 2_000 });
    expect(calculateQualification(TIERS.pro, "referrals", 0.05, 50)).toMatchObject({ annualCostUsd: 500, capitalRequiredUsd: 0 });
    expect(calculateQualification(TIERS.vip, "ena_lock", 0.05, 50).annualCostUsd).toBe(500);
    expect(calculateQualification(TIERS.vip, "referrals", 0.05, 50).annualCostUsd).toBe(2_500);
    expect(calculateQualification(TIERS.vip, "already_qualified", 0.05, 50, "vip").annualCostUsd).toBe(0);
  });

  it("selects the cheaper of lock and referral qualification", () => {
    expect(calculateQualification(TIERS.pro, "cheapest", 0.05, 50).pathId).toBe("ena_lock");
    expect(calculateQualification(TIERS.vip, "cheapest", 0.05, 50).pathId).toBe("ena_lock");
    expect(calculateQualification(TIERS.pro, "cheapest", 0.5, 50).pathId).toBe("referrals");
    expect(calculateQualification(TIERS.pro, "cheapest", 0.05, 1).pathId).toBe("referrals");
  });

  it("limits already-qualified status to the tier the user holds", () => {
    expect(calculateQualification(TIERS.pro, "already_qualified", 0.05, 50, "pro").annualCostUsd).toBe(0);
    expect(calculateQualification(TIERS.vip, "already_qualified", 0.05, 50, "pro")).toMatchObject({ pathId: "ena_lock", annualCostUsd: 500 });
  });
});

describe("fees by currency and transaction type", () => {
  const base = {
    annualEligibleSpendUsd: 12_000,
    nonUsdSpendPercent: 0,
    networkFxRate: 0.01,
    monthlyDepositsUsd: 1_000,
    monthlyWithdrawalsUsd: 1_000,
    otherCurrencyDepositFeeRate: 0.02,
    soldRewardValueUsd: 100,
    rewardConversionRate: 0.003,
    annualOtherCostsUsd: 0,
  };

  it("models USD deposits as free and USD bank withdrawals at 0.05%", () => {
    const fees = calculateFees({ ...base, primaryCurrency: "USD" });
    expect(fees.depositsUsd).toBe(0);
    expect(fees.withdrawalsUsd).toBe(6);
    expect(fees.rewardConversionUsd).toBeCloseTo(0.3);
  });

  it("models EUR and GBP deposits as free, non-USD withdrawal fees separately", () => {
    for (const primaryCurrency of ["EUR", "GBP"] as const) {
      const fees = calculateFees({ ...base, primaryCurrency });
      expect(fees.depositsUsd).toBe(0);
      expect(fees.withdrawalsUsd).toBe(12);
    }
  });

  it("applies user-supplied other-currency deposit fee and network FX pass-through", () => {
    const fees = calculateFees({ ...base, primaryCurrency: "OTHER", nonUsdSpendPercent: 0.5 });
    expect(fees.depositsUsd).toBe(240);
    expect(fees.fxUsd).toBe(60);
    expect(fees.withdrawalsUsd).toBe(12);
  });
});

describe("AVAX exposure", () => {
  it("has no price P&L when rewards are sold", () => {
    const result = calculateRewardExposure({ annualRewardUsd: 1_200, treatment: "sell", customRetainedPercent: 0.5, currentAvaxPriceUsd: 20, futureAvaxPriceUsd: 40, productNetValueUsd: 900 });
    expect(result.retainedAvax).toBe(0);
    expect(result.scenarioPnlUsd).toBe(0);
    expect(result.totalScenarioOutcomeUsd).toBe(900);
  });

  it("separates positive and negative retained reward scenarios", () => {
    const common = { annualRewardUsd: 1_000, treatment: "hold" as const, customRetainedPercent: 1, currentAvaxPriceUsd: 20, productNetValueUsd: 800 };
    expect(calculateRewardExposure({ ...common, futureAvaxPriceUsd: 30 }).scenarioPnlUsd).toBe(500);
    expect(calculateRewardExposure({ ...common, futureAvaxPriceUsd: 10 }).scenarioPnlUsd).toBe(-500);
    expect(calculateRewardExposure({ ...common, futureAvaxPriceUsd: 10 }).totalScenarioOutcomeUsd).toBe(300);
  });
});

describe("summary and tier selection", () => {
  for (const tierId of TIER_ORDER) {
    it(`${tierId} displayed line items reconcile to the normalized summary`, () => {
      const result = calculateForTier(tierId, input());
      expect(result.card.monthlyCashbackUsd * 12).toBeCloseTo(result.summary.annualCardRewardsUsd);
      expect(result.balance.baseEarningsUsd + result.balance.incrementalBoostUsd).toBeCloseTo(result.summary.annualBalanceRewardsUsd);
      expect(result.costs.fxUsd + result.costs.depositsUsd + result.costs.withdrawalsUsd + result.costs.rewardConversionUsd + result.costs.otherUsd).toBeCloseTo(result.summary.annualFeesUsd);
      expect(result.summary.annualCardRewardsUsd + result.summary.annualBalanceRewardsUsd - result.summary.annualFeesUsd - result.summary.qualificationCostUsd).toBeCloseTo(result.summary.netAnnualValueUsd);
      expect(result.costs.totalUsd).toBeCloseTo(result.summary.annualFeesUsd + result.summary.qualificationCostUsd);
    });
  }

  it("selects Standard for a low-spend, low-balance scenario", () => {
    expect(calculateRecommendation(input({ monthlyEligibleSpendUsd: 0, averageEligibleBalanceUsd: 0 })).recommended.tierId).toBe("standard");
  });

  it("selects VIP for high spend where benefits exceed qualification costs", () => {
    const result = calculateRecommendation(input({ monthlyEligibleSpendUsd: 40_000, averageEligibleBalanceUsd: 50_000 }));
    expect(result.recommended.tierId).toBe("vip");
    expect(result.differenceUsd).toBeGreaterThan(0);
  });

  it("keeps manual selection separate from the automatic recommendation", () => {
    const result = calculateRecommendation(input({ tierSelection: "standard", monthlyEligibleSpendUsd: 40_000 }));
    expect(result.selected.tierId).toBe("standard");
    expect(result.recommended.tierId).toBe("vip");
  });

  it("does not let a bullish AVAX scenario change product net value or recommended tier", () => {
    const common = input({ monthlyEligibleSpendUsd: 10_000, avaxTreatment: "hold", avaxCurrentPriceUsd: 20 });
    const low = calculateRecommendation({ ...common, avaxFuturePriceUsd: 1 });
    const high = calculateRecommendation({ ...common, avaxFuturePriceUsd: 200 });
    expect(low.recommended.tierId).toBe(high.recommended.tierId);
    expect(low.recommended.summary.netAnnualValueUsd).toBe(high.recommended.summary.netAnnualValueUsd);
    expect(low.recommended.rewardExposure.totalScenarioOutcomeUsd).not.toBe(high.recommended.rewardExposure.totalScenarioOutcomeUsd);
  });
});
