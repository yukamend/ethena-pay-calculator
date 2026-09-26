import { NextResponse } from "next/server";

const COINGECKO_API = "https://api.coingecko.com/api/v3/simple/price?ids=avalanche-2&vs_currencies=usd";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const response = await fetch(COINGECKO_API, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
      next: { revalidate: 60 },
    });
    if (!response.ok) throw new Error(`CoinGecko returned ${response.status}`);
    const payload: unknown = await response.json();
    const price = (payload as { "avalanche-2"?: { usd?: unknown } })["avalanche-2"]?.usd;
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      throw new Error("CoinGecko returned an invalid AVAX price");
    }

    return NextResponse.json(
      {
        priceUsd: price,
        source: "CoinGecko",
        sourceUrl: "https://www.coingecko.com/en/coins/avalanche",
        fetchedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Live AVAX price unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
