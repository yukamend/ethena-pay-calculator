export function calculateBalanceValue({
  averageBalanceUsd,
  baseRate,
  tierRate,
  tierCapUsd,
  alternativeYieldRate,
}: {
  averageBalanceUsd: number;
  baseRate: number;
  tierRate: number;
  tierCapUsd: number;
  alternativeYieldRate: number;
}) {
  const balance = Math.max(0, averageBalanceUsd);
  const cappedBalance = Math.min(balance, Math.max(0, tierCapUsd));
  const aboveCapBalanceUsd = Math.max(0, balance - cappedBalance);
  const normalizedBaseRate = Math.max(0, baseRate);
  const incrementalRate = Math.max(0, tierRate - normalizedBaseRate);
  const baseEarningsUsd = balance * normalizedBaseRate;
  const incrementalBoostUsd = cappedBalance * incrementalRate;
  const annualEarningsUsd = baseEarningsUsd + incrementalBoostUsd;

  return {
    baseEarningsUsd,
    incrementalBoostUsd,
    annualEarningsUsd,
    aboveCapBalanceUsd,
    aboveCapEarningsUsd: aboveCapBalanceUsd * normalizedBaseRate,
    effectiveYield: balance > 0 ? annualEarningsUsd / balance : 0,
    opportunityCostUsd: balance * Math.max(0, alternativeYieldRate) - annualEarningsUsd,
  };
}
