import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { SiteShell } from "./SiteShell";
import { getYandexMetrikaId, YandexMetrikaScript } from "./YandexMetrika";
import { YandexMetrikaHits } from "./YandexMetrikaHits";
import { Suspense } from "react"; // Импортируем Suspense
/** HTML не кешируется на CDN (см. shared/cacheConfig.ts). Значение — литерал для Next segment config. */
export const revalidate = 0;

export const metadata: Metadata = {
  metadataBase: new URL("https://art-nexus.ru"),
  other: {
    "p:domain_verify": "84677d840575750dc5ee775ae614c9de",
  },
  title: {
    default: "Art Nexus — дизайнерская одежда",
    template: "%s | Art Nexus",
  },
  description:
    "Art Nexus — российский дизайнерский бренд. Эксклюзивная одежда с доставкой по Москве и России.",
  keywords: [
    "Art Nexus",
    "дизайнерская одежда",
    "российский дизайнерский бренд",
    "купить дизайнерскую одежду",
    "дизайнерский бренд",
    "одежда",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: "Art Nexus",
    locale: "ru_RU",
    url: "/",
    title: "Art Nexus — дизайнерская одежда",
    description:
      "Art Nexus — российский дизайнерский бренд. Эксклюзивная одежда с доставкой по Москве и России.",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "Art Nexus — дизайнерская одежда" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Art Nexus — дизайнерская одежда",
    description:
      "Art Nexus — российский дизайнерский бренд. Эксклюзивная одежда с доставкой по Москве и России.",
    images: ["/og-default.jpg"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  process.env.NEXT_PUBLIC_YANDEX_VERIFICATION
    ? {
        verification: {
          ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && {
            google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
          }),
          ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION && {
            yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
          }),
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const yandexMetrikaId = getYandexMetrikaId();

  return (
    <html lang="ru">
      <body>
        <YandexMetrikaScript counterId={yandexMetrikaId} />
        <Suspense fallback={null}>
          <YandexMetrikaHits counterId={yandexMetrikaId} />
        </Suspense>

        <Providers>
          <SiteShell>{children}</SiteShell>
        </Providers>
      </body>
    </html>
  );
}
