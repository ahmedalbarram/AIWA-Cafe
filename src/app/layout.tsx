import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque/index.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/alexandria/index.css";
import "./globals.css";
import "./product.css";
import "./showcase.css";
export const metadata: Metadata = {
  title: "AIWA Café — Private concept",
  description: "Unofficial interactive concept. No live orders.",
  icons: { icon: "/branding/logo.png" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
