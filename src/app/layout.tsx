import type { Metadata, Viewport } from "next";
import { Rubik, Geist_Mono } from "next/font/google";
import "./globals.css";

// Rubik: proper Hebrew + Latin support (Geist Sans has no Hebrew glyphs at
// all — Google Fonts doesn't offer a Hebrew subset for it). Geist Mono is
// kept for tabular numeric figures only, where script coverage doesn't
// matter since it's digits.
const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["hebrew", "latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description = "אסקרו לפרילנסרים — קבלו תשלום בלי לרדוף אחרי חשבוניות.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.kept.co.il"),
  title: "Kept — תשלום בטוח לפרילנסרים",
  description,
  openGraph: {
    title: "Kept — תשלום בטוח לפרילנסרים",
    description,
    url: "https://www.kept.co.il",
    siteName: "Kept",
    locale: "he_IL",
    type: "website",
  },
};

// viewportFit "cover" lets the page draw under the iPhone notch / home
// indicator, and makes env(safe-area-inset-*) report real values — used to
// keep the fixed bottom button clear of the home indicator.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#eff3ec",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${rubik.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
