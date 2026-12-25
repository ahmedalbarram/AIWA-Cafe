import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AIWA Café — Private concept",
  description: "Unofficial interactive concept. No live orders.",
  icons: { icon: "/branding/logo.png" },
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
