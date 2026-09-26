import type { CashbackBand, CashbackLine } from "@/types";

export function calculateTieredCashback(
  monthlySpendUsd: number,
  bands: CashbackBand[],
): { rewardUsd: number; lines: CashbackLine[] } {
  const spend = Math.max(0, monthlySpendUsd);
  let previousCeiling = 0;
  let remaining = spend;
  const lines: CashbackLine[] = [];

  for (const band of bands) {
    const bandCapacity = band.upToMonthlySpendUsd === null
      ? remaining
      : Math.max(0, band.upToMonthlySpendUsd - previousCeiling);
    const bandSpend = Math.min(remaining, bandCapacity);

    if (bandSpend > 0 || (spend === 0 && lines.length === 0)) {
      const ceilingLabel = band.upToMonthlySpendUsd === null
        ? "remainder"
        : `$${previousCeiling.toLocaleString()}–$${band.upToMonthlySpendUsd.toLocaleString()}`;
      lines.push({
        label: ceilingLabel,
        spendUsd: bandSpend,
        rate: band.rate,
        rewardUsd: bandSpend * band.rate,
      });
    }

    remaining -= bandSpend;
    if (band.upToMonthlySpendUsd !== null) previousCeiling = band.upToMonthlySpendUsd;
    if (remaining <= 0) break;
  }

  return {
    rewardUsd: lines.reduce((total, line) => total + line.rewardUsd, 0),
    lines,
  };
}

export function calculateCardValue(
  monthlyEligibleSpendUsd: number,
  favoriteBrandMonthlySpendUsd: number,
  bands: CashbackBand[],
  promotionRate: number | null,
) {
  const eligibleSpend = Math.max(0, monthlyEligibleSpendUsd);
  const promotionalSpend = promotionRate === null
    ? 0
    : Math.min(eligibleSpend, Math.max(0, favoriteBrandMonthlySpendUsd));
  const ordinarySpend = eligibleSpend - promotionalSpend;
  const base = calculateTieredCashback(ordinarySpend, bands);
  const promotionRewardUsd = promotionalSpend * (promotionRate ?? 0);
  const monthlyRewardUsd = base.rewardUsd + promotionRewardUsd;

  return {
    baseRewardUsd: base.rewardUsd,
    promotionRewardUsd,
    monthlyRewardUsd,
    annualRewardUsd: monthlyRewardUsd * 12,
    blendedRate: eligibleSpend > 0 ? monthlyRewardUsd / eligibleSpend : 0,
    lines: base.lines,
    promotionalSpendUsd: promotionalSpend,
  };
}
