import type { Metadata } from "next";
import "@/styles/globals.css";
import { AppProvider } from "@/store/provider";

export const metadata: Metadata = {
  title: "Computing Mind Technology PMS",
  description: "Enterprise project management system"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
