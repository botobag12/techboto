import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import "./globals.css";

export const metadata = {
  title: {
    default: "TechBoto — Independent technology product discovery",
    template: "%s | TechBoto",
  },
  description:
    "Discover technology products, compare specifications side by side, and check whether a product is compatible with the devices you already own. Independent — not a store.",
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
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
