export type TierId = "standard" | "pro" | "vip";
export type TierSelection = TierId | "auto";
export type QualificationMethod = "cheapest" | "ena_lock" | "referrals" | "already_qualified";
export type Currency = "USD" | "EUR" | "GBP" | "OTHER";
export type AvaxTreatment = "sell" | "hold" | "custom";

export type CashbackBand = {
  upToMonthlySpendUsd: number | null;
  rate: number;
};

export type TermsMetadata = {
  effectiveFrom: string;
  verifiedAt: string;
  sourceUrls: string[];
  status: "current" | "promotional" | "historical";
};

export type QualificationPath = {
  id: Exclude<QualificationMethod, "cheapest"> | "free";
  label: string;
  type: "free" | "referral" | "token_lock" | "already_qualified";
  capitalRequiredUsd: number;
  referralCount: number;
};

export type TierConfig = {
  id: TierId;
  name: string;
  headlineCashbackRate: number;
  cashbackBands: CashbackBand[];
  balanceRate: number;
  balanceCapUsd: number;
  promotionRate: number | null;
  promotionLabel: string | null;
  qualificationPaths: QualificationPath[];
  perks: string[];
};

export type CalculatorAssumptions = {
  tierSelection: TierSelection;
  monthlyEligibleSpendUsd: number;
  averageEligibleBalanceUsd: number;
  qualificationMethod: QualificationMethod;
  referralCostUsd: number;
  alreadyQualifiedTier: "pro" | "vip";
  primaryCurrency: Currency;
  nonUsdSpendPercent: number;
  monthlyDepositsUsd: number;
  monthlyWithdrawalsUsd: number;
  alternativeYieldRate: number;
  baseBalanceRate: number;
  favoriteBrandMonthlySpendUsd: number;
  networkFxRate: number;
  otherCurrencyDepositFeeRate: number;
  rewardConversionRate: number;
  annualOtherCostsUsd: number;
  avaxTreatment: AvaxTreatment;
  retainedRewardPercent: number;
  avaxCurrentPriceUsd: number;
  avaxFuturePriceUsd: number;
};

export type CashbackLine = {
  label: string;
  spendUsd: number;
  rate: number;
  rewardUsd: number;
};

export type QualificationResult = {
  pathId: QualificationPath["id"];
  label: string;
  annualCostUsd: number;
  capitalRequiredUsd: number;
  explanation: string;
};

export type CalculatorSummary = {
  productId: "ethena-pay";
  tierId: string;
  annualCardRewardsUsd: number;
  annualBalanceRewardsUsd: number;
  annualFeesUsd: number;
  qualificationCostUsd: number;
  capitalRequiredUsd: number;
  netAnnualValueUsd: number;
};

export type CalculationResult = {
  tierId: TierId;
  tierName: string;
  card: {
    monthlyBaseCashbackUsd: number;
    monthlyPromotionCashbackUsd: number;
    monthlyCashbackUsd: number;
    annualCashbackUsd: number;
    headlineRate: number;
    blendedRate: number;
    bandLines: CashbackLine[];
  };
  balance: {
    baseEarningsUsd: number;
    incrementalBoostUsd: number;
    annualEarningsUsd: number;
    capUsd: number;
    aboveCapBalanceUsd: number;
    aboveCapEarningsUsd: number;
    effectiveYield: number;
    opportunityCostUsd: number;
  };
  costs: {
    qualificationUsd: number;
    fxUsd: number;
    depositsUsd: number;
    withdrawalsUsd: number;
    rewardConversionUsd: number;
    otherUsd: number;
    operatingFeesUsd: number;
    totalUsd: number;
  };
  qualification: QualificationResult;
  rewardExposure: {
    soldRewardValueUsd: number;
    retainedRewardValueUsd: number;
    retainedAvax: number;
    scenarioPnlUsd: number;
    totalScenarioOutcomeUsd: number;
  };
  breakEvenMonthlySpendUsd: number | null;
  breakEvenBalanceUsd: number | null;
  summary: CalculatorSummary;
};

export type Recommendation = {
  selected: CalculationResult;
  recommended: CalculationResult;
  alternatives: CalculationResult[];
  nextBest: CalculationResult | null;
  differenceUsd: number;
  reason: string;
};
