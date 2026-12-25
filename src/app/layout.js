import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { CompareProvider } from "@/components/compare/CompareContext";
import CompareTray from "@/components/compare/CompareTray";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import { SITE } from "@/lib/site-config";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE.homeTitle,
    template: `%s | ${SITE.fullName}`,
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.fullName,
    url: SITE_URL,
    title: SITE.homeTitle,
    description: SITE.description,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
  },
};

/**
 * Root layout — HTML shell, header, footer and metadata.
 * @param {object} props
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactElement}
 */
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <CompareProvider>
          <Header
            fullName={SITE.fullName}
            shortName={SITE.shortName}
            searchPlaceholder={SITE.searchPlaceholder}
          />
          <main className="flex-1">{children}</main>
          <CompareTray />
          <Footer />
        </CompareProvider>
      </body>
    </html>
  );
}
