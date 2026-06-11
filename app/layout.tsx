import type { Metadata, Viewport } from "next";
import { Manrope, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Header } from "@/components/blocks/Header";
import { Footer } from "@/components/blocks/Footer";
import { MobileTabBar } from "@/components/blocks/MobileTabBar";
import { ServiceWorkerRegister } from "@/components/providers/ServiceWorkerRegister";
import { InteractiveBackdrop } from "@/components/blocks/InteractiveBackdrop";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { ConnectionStatus } from "@/components/pwa/ConnectionStatus";
import { brand } from "@/lib/brand/brand.config";

// Display + body + mono. All three ship Cyrillic. Numbers ride JetBrains Mono
// (tabular). next/font self-hosts them → works offline for the PWA.
const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${brand.name} — обмен криптовалюты по точному курсу`, template: `%s · ${brand.name}` },
  description:
    "Обмен USDT, BTC, ETH на карты и СБП. Фиксация курса на время оплаты, прозрачные лимиты и резервы.",
  applicationName: brand.name,
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: brand.name },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body className="flex min-h-[100dvh] flex-col">
        {/* Set the theme before first paint — reads the saved choice, else the
            OS preference. Keeps the dark default; no flash on light. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){}})();",
          }}
        />
        <InteractiveBackdrop />
        <QueryProvider>
          <ConnectionStatus />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileTabBar />
          <InstallPrompt />
          <ServiceWorkerRegister />
        </QueryProvider>
      </body>
    </html>
  );
}
