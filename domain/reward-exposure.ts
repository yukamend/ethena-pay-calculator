import type { AvaxTreatment } from "@/types";

export function retainedRewardShare(
  treatment: AvaxTreatment,
  customRetainedPercent: number,
) {
  if (treatment === "sell") return 0;
  if (treatment === "hold") return 1;
  return Math.min(1, Math.max(0, customRetainedPercent));
}

export function calculateRewardExposure({
  annualRewardUsd,
  treatment,
  customRetainedPercent,
  currentAvaxPriceUsd,
  futureAvaxPriceUsd,
  productNetValueUsd,
}: {
  annualRewardUsd: number;
  treatment: AvaxTreatment;
  customRetainedPercent: number;
  currentAvaxPriceUsd: number;
  futureAvaxPriceUsd: number;
  productNetValueUsd: number;
}) {
  const retainedShare = retainedRewardShare(treatment, customRetainedPercent);
  const retainedRewardValueUsd = Math.max(0, annualRewardUsd) * retainedShare;
  const soldRewardValueUsd = Math.max(0, annualRewardUsd) - retainedRewardValueUsd;
  const retainedAvax = currentAvaxPriceUsd > 0
    ? retainedRewardValueUsd / currentAvaxPriceUsd
    : 0;
  const scenarioPnlUsd = retainedAvax * (Math.max(0, futureAvaxPriceUsd) - Math.max(0, currentAvaxPriceUsd));

  return {
    soldRewardValueUsd,
    retainedRewardValueUsd,
    retainedAvax,
    scenarioPnlUsd,
    totalScenarioOutcomeUsd: productNetValueUsd + scenarioPnlUsd,
  };
}
