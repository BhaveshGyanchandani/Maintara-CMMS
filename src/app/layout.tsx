import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Maintara | Maintenance management (CMMS)", template: "%s | Maintara" },
  description:
    "Maintara is a CMMS for work orders, assets, preventive maintenance and spare parts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
