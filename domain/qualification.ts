import type { QualificationMethod, QualificationPath, QualificationResult, TierConfig } from "@/types";

function pricePath(
  path: QualificationPath,
  alternativeYieldRate: number,
  referralCostUsd: number,
): QualificationResult {
  const annualCostUsd = path.type === "token_lock"
    ? path.capitalRequiredUsd * Math.max(0, alternativeYieldRate)
    : path.type === "referral"
      ? path.referralCount * Math.max(0, referralCostUsd)
      : 0;

  const explanation = path.type === "token_lock"
    ? `${path.label}; annual cost is modeled as the forgone ${(Math.max(0, alternativeYieldRate) * 100).toFixed(1)}% alternative return.`
    : path.type === "referral"
      ? `${path.label}; ${path.referralCount} × $${Math.max(0, referralCostUsd).toLocaleString()} assumed acquisition cost.`
      : path.type === "already_qualified"
        ? "You indicated that qualification is already complete, so no new annual cost is assigned."
        : "Standard has no qualification cost.";

  return {
    pathId: path.id,
    label: path.label,
    annualCostUsd,
    capitalRequiredUsd: path.capitalRequiredUsd,
    explanation,
  };
}

export function calculateQualification(
  tier: TierConfig,
  method: QualificationMethod,
  alternativeYieldRate: number,
  referralCostUsd: number,
  alreadyQualifiedTier: "pro" | "vip" = "pro",
): QualificationResult {
  const priced = tier.qualificationPaths
    .filter((path) => path.type !== "already_qualified" || tier.id === "pro" || alreadyQualifiedTier === "vip")
    .map((path) => pricePath(path, alternativeYieldRate, referralCostUsd));
  const direct = priced.find((path) => path.pathId === method);
  if (direct) return direct;

  const eligibleForCheapest = priced.filter((path) => path.pathId !== "already_qualified");
  return eligibleForCheapest.reduce((best, candidate) =>
    candidate.annualCostUsd < best.annualCostUsd ? candidate : best,
  );
}
