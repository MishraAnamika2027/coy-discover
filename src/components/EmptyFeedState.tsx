"use client";

import { CheckCircle2, HeartHandshake } from "lucide-react";

interface EmptyFeedStateProps {
  matchCount: number;
  onViewMatches: () => void;
}

export function EmptyFeedState({
  matchCount,
  onViewMatches,
}: EmptyFeedStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <h2 className="mt-4 text-xl font-bold text-[#14111d]">
        You&apos;re all caught up
      </h2>

      <p className="mt-2 max-w-[270px] text-sm leading-relaxed text-[#6b657a]">
        There are no more profiles left in your Discover feed right now. Check
        back later for new people nearby.
      </p>

      <button
        type="button"
        onClick={onViewMatches}
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#e11d48] to-[#fb7185] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
      >
        <HeartHandshake className="h-4 w-4" />
        <span>View Matches ({matchCount})</span>
      </button>
    </div>
  );
}
