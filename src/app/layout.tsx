import { Suspense } from "react";
import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { NavProgress } from "@/components/nav-progress";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FIRST THINGS. | For the firstborn in you by Persulungan",
    template: "%s | FIRST THINGS. by Persulungan",
  },
  description:
    "Platform lifestyle discovery dari Persulungan untuk menemukan produk, tempat, layanan, dan bacaan yang benar-benar kamu nikmati.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "FIRST THINGS. by Persulungan",
    description:
      "Hidupmu. Awalmu. Pilihanmu. Kurasi gaya hidup sehari-hari untuk anak sulung.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased">
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
