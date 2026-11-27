"use client";

import { useCallback, useEffect, useState } from "react";
import { Heart, X } from "lucide-react";
import { EmptyFeedState } from "@/components/EmptyFeedState";
import { ProfileCard } from "@/components/ProfileCard";
import type { PublicProfile, SwipeDirection } from "@/lib/types";

interface SwipeDeckProps {
  profiles: PublicProfile[];
  isBusy: boolean;
  onSwipe: (profile: PublicProfile, direction: SwipeDirection) => Promise<void>;
  onViewMatches: () => void;
  matchCount: number;
}

export function SwipeDeck({
  profiles,
  isBusy,
  onSwipe,
  onViewMatches,
  matchCount,
}: SwipeDeckProps) {
  const [forcedSwipe, setForcedSwipe] = useState<SwipeDirection | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const topProfile = profiles[0] ?? null;
  const nextProfile = profiles[1] ?? null;

  useEffect(() => {
    setForcedSwipe(null);
  }, [topProfile?.id]);

  const handleCommit = useCallback(
    (direction: SwipeDirection) => {
      if (!topProfile) return;
      setStatusMessage(
        direction === "like"
          ? `Liked ${topProfile.name}`
          : `Passed on ${topProfile.name}`
      );
      void onSwipe(topProfile, direction);
    },
    [onSwipe, topProfile]
  );

  const handleButtonSwipe = useCallback(
    (direction: SwipeDirection) => {
      if (!topProfile || isBusy || forcedSwipe) return;
      setForcedSwipe(direction);
    },
    [forcedSwipe, isBusy, topProfile]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!topProfile || isBusy || forcedSwipe) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      handleButtonSwipe("pass");
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      handleButtonSwipe("like");
    }
  };

  if (!topProfile) {
    return (
      <EmptyFeedState
        matchCount={matchCount}
        onViewMatches={onViewMatches}
      />
    );
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Profile discovery deck"
      className="flex flex-1 flex-col justify-between px-4 pb-4 pt-2 outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
    >
      <p role="status" className="sr-only">
        {statusMessage}
      </p>

      {/* Card Stack Container */}
      <div className="relative mx-auto aspect-[3/4] w-full max-h-[520px] min-h-[380px] flex-1">
        {nextProfile && (
          <ProfileCard
            key={nextProfile.id}
            profile={nextProfile}
            isTop={false}
            forcedSwipe={null}
            disabled={true}
            onCommitSwipe={() => {}}
          />
        )}

        <ProfileCard
          key={topProfile.id}
          profile={topProfile}
          isTop={true}
          forcedSwipe={forcedSwipe}
          disabled={isBusy}
          onCommitSwipe={handleCommit}
        />
      </div>

      {/* Desktop & Accessible Action Controls */}
      <div className="mt-5 flex flex-col items-center gap-2">
        <div className="flex items-center justify-center gap-7">
          <button
            type="button"
            disabled={isBusy || Boolean(forcedSwipe)}
            onClick={() => handleButtonSwipe("pass")}
            aria-label={`Pass on ${topProfile.name}`}
            className="flex h-14 w-14 items-center justify-center rounded-full border border-[#e5e0ee] bg-white text-[#645d75] shadow-md transition-all hover:scale-105 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95 disabled:opacity-50"
          >
            <X className="h-7 w-7" strokeWidth={2.5} />
          </button>

          <button
            type="button"
            disabled={isBusy || Boolean(forcedSwipe)}
            onClick={() => handleButtonSwipe("like")}
            aria-label={`Like ${topProfile.name}`}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-[#e11d48] to-[#fb7185] text-white shadow-[0_8px_22px_rgba(225,29,72,0.35)] transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            <Heart className="h-8 w-8 fill-white" strokeWidth={2} />
          </button>
        </div>
        <p className="text-xs text-[#7c758d]">
          Swipe card or use buttons ({profiles.length} left)
        </p>
      </div>
    </div>
  );
}
