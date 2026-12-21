import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { CompareProvider } from "@/components/compare/CompareContext";
import CompareTray from "@/components/compare/CompareTray";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TechBoto Smart Home — Smart home information centre",
    template: "%s | TechBoto Smart Home",
  },
  description:
    "Discover smart home brands and products worldwide, compare specifications, and check compatibility with the home you already have.",
  openGraph: {
    type: "website",
    siteName: "TechBoto Smart Home",
    url: SITE_URL,
    title: "TechBoto Smart Home — Smart home information centre",
    description:
      "Discover smart home brands and products worldwide, compare specifications, and check compatibility with the home you already have.",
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
