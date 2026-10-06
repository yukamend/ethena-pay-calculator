import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ethenacalc.bimlabs.xyz"),
  title: "Ethena Pay Value Calculator",
  description: "Estimate Ethena Pay cashback, balance rewards, qualification costs, fees, and AVAX exposure.",
  openGraph: {
    title: "Ethena Pay Value Calculator",
    description: "A transparent annual value model for Ethena Pay Standard, Pro, and VIP.",
    url: "https://ethenacalc.bimlabs.xyz",
    siteName: "Ethena Pay Value Calculator",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Ethena Pay Value Calculator",
    description: "Model cashback, balance rewards, qualification costs, fees, and AVAX exposure.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
