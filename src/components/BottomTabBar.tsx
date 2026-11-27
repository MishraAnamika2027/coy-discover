"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Home } from "lucide-react";

export function BottomTabBar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isDiscover = pathname.startsWith("/discover");

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-1/2 z-30 flex h-16 w-full max-w-[430px] -translate-x-1/2 items-center justify-around border-t border-[#ece8f2] bg-white/95 px-4 backdrop-blur-md"
    >
      <Link
        href="/"
        aria-current={isHome ? "page" : undefined}
        className={`flex min-h-[44px] min-w-[88px] flex-col items-center justify-center gap-0.5 rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors ${
          isHome
            ? "text-[#e11d48]"
            : "text-[#6b657a] hover:text-[#14111d]"
        }`}
      >
        <Home className="h-5 w-5" strokeWidth={isHome ? 2.4 : 1.9} />
        <span>Home</span>
      </Link>

      <Link
        href="/discover"
        aria-current={isDiscover ? "page" : undefined}
        className={`flex min-h-[44px] min-w-[88px] flex-col items-center justify-center gap-0.5 rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors ${
          isDiscover
            ? "text-[#e11d48]"
            : "text-[#6b657a] hover:text-[#14111d]"
        }`}
      >
        <Flame className="h-5 w-5" strokeWidth={isDiscover ? 2.4 : 1.9} />
        <span>Discover</span>
      </Link>
    </nav>
  );
}
