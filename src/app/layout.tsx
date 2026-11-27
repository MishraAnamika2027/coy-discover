import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomTabBar } from "@/components/BottomTabBar";

export const metadata: Metadata = {
  title: "Coy — Discover",
  description: "Mutual-only discovery built for Coy.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex justify-center bg-[#f4f2f7] text-[#14111d]">
        <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col bg-white shadow-[0_0_40px_rgba(20,17,29,0.08)] sm:border-x sm:border-[#e8e4ef]">
          <main className="flex flex-1 flex-col pb-20">{children}</main>
          <BottomTabBar />
        </div>
      </body>
    </html>
  );
}
