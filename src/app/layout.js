import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { CompareProvider } from "@/components/compare/CompareContext";
import CompareTray from "@/components/compare/CompareTray";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TechBoto — Independent technology product discovery",
    template: "%s | TechBoto",
  },
  description:
    "Discover technology products, compare specifications side by side, and check whether a product is compatible with the devices you already own. Independent — not a store.",
  openGraph: {
    type: "website",
    siteName: "TechBoto",
    url: SITE_URL,
    title: "TechBoto — Independent technology product discovery",
    description:
      "Discover technology products, compare specifications side by side, and check whether a product is compatible with the devices you already own. Independent — not a store.",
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
          <Header />
          <main className="flex-1">{children}</main>
          <CompareTray />
          <Footer />
        </CompareProvider>
      </body>
    </html>
  );
}
