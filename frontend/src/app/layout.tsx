import type { Metadata, Viewport } from "next";

import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "BMC · Education Demo", template: "%s · BMC" },
  description: "School management portal of BMC Education Demo — a general-purpose school ERP.",
  icons: { icon: "/bmc.png" },
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f3eee3" }, { media: "(prefers-color-scheme: dark)", color: "#201b23" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
