import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
// Design System: tokens.css is imported once, here (Readex Pro + every colour, space and size).
import "@/styles/tokens.css";
import "@/styles/app.css";
import "@/styles/content.css";
import "@/styles/insights.css";

export const metadata: Metadata = {
  title: "Tempo",
  description: "Tempo — AI-powered bilingual marketing co-pilot for Saudi Arabia.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

/** dir/lang are set once on <html> and flipped by the store when the language changes (NFR-07). */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="body">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
