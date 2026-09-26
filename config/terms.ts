import type { TermsMetadata } from "@/types";

export const TERMS_VERSION = "2026-09-25-v2";

export const PRODUCT_TERMS_METADATA: TermsMetadata = {
  effectiveFrom: "2026-08-31",
  verifiedAt: "2026-09-25",
  sourceUrls: [
    "/methodology#sources",
    "https://pay.ethena.fi/pricing",
    "https://pay.ethena.fi/faq",
    "https://pay.ethena.fi/",
  ],
  status: "historical",
};

export const CASHBACK_TERMS_METADATA: TermsMetadata = {
  effectiveFrom: "2026-09-01",
  verifiedAt: "2026-09-25",
  sourceUrls: ["https://pay.ethena.fi/pricing", "https://pay.ethena.fi/faq"],
  status: "current",
};

export const PROMOTION_TERMS_METADATA: TermsMetadata = {
  effectiveFrom: "2026-08-31",
  verifiedAt: "2026-09-25",
  sourceUrls: ["/methodology#sources"],
  status: "promotional",
};

export const DEFAULT_MARKET_ASSUMPTIONS = {
  avaxPriceUsd: 24,
  baseBalanceRate: 0.038,
  networkFxRate: 0.01,
  rewardConversionRate: 0.003,
} as const;
