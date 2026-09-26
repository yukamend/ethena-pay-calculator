import type { TierConfig, TierId } from "@/types";

export const TIER_ORDER: TierId[] = ["standard", "pro", "vip"];

export const TIERS: Record<TierId, TierConfig> = {
  standard: {
    id: "standard",
    name: "Standard",
    headlineCashbackRate: 0.04,
    cashbackBands: [
      { upToMonthlySpendUsd: 2_500, rate: 0.04 },
      { upToMonthlySpendUsd: 4_000, rate: 0.01 },
      { upToMonthlySpendUsd: null, rate: 0 },
    ],
    balanceRate: 0.05,
    balanceCapUsd: 5_000,
    promotionRate: null,
    promotionLabel: null,
    qualificationPaths: [
      { id: "free", label: "Free", type: "free", capitalRequiredUsd: 0, referralCount: 0 },
    ],
    perks: ["Cashback credited in AVAX"],
  },
  pro: {
    id: "pro",
    name: "Pro",
    headlineCashbackRate: 0.045,
    cashbackBands: [
      { upToMonthlySpendUsd: 8_000, rate: 0.045 },
      { upToMonthlySpendUsd: 10_000, rate: 0.02 },
      { upToMonthlySpendUsd: 12_000, rate: 0.01 },
      { upToMonthlySpendUsd: null, rate: 0.005 },
    ],
    balanceRate: 0.06,
    balanceCapUsd: 15_000,
    promotionRate: 0.1,
    promotionLabel: "Favourite-brand promotion",
    qualificationPaths: [
      { id: "ena_lock", label: "$2,000 ENA lock", type: "token_lock", capitalRequiredUsd: 2_000, referralCount: 0 },
      { id: "referrals", label: "Refer 10 users", type: "referral", capitalRequiredUsd: 0, referralCount: 10 },
      { id: "already_qualified", label: "Already qualified", type: "already_qualified", capitalRequiredUsd: 0, referralCount: 0 },
    ],
    perks: ["Cashback credited in AVAX", "10% boosted cashback at one favourite brand"],
  },
  vip: {
    id: "vip",
    name: "VIP",
    headlineCashbackRate: 0.05,
    cashbackBands: [
      { upToMonthlySpendUsd: 20_000, rate: 0.05 },
      { upToMonthlySpendUsd: 30_000, rate: 0.02 },
      { upToMonthlySpendUsd: 40_000, rate: 0.01 },
      { upToMonthlySpendUsd: null, rate: 0.005 },
    ],
    balanceRate: 0.06,
    balanceCapUsd: 50_000,
    promotionRate: 0.1,
    promotionLabel: "Favourite-brand promotion",
    qualificationPaths: [
      { id: "ena_lock", label: "$10,000 ENA lock", type: "token_lock", capitalRequiredUsd: 10_000, referralCount: 0 },
      { id: "referrals", label: "Refer 50 users", type: "referral", capitalRequiredUsd: 0, referralCount: 50 },
      { id: "already_qualified", label: "Already qualified", type: "already_qualified", capitalRequiredUsd: 0, referralCount: 0 },
    ],
    perks: ["Cashback credited in AVAX", "10% boosted cashback at one favourite brand", "20% off Popcorn global unlimited phone plan"],
  },
};
