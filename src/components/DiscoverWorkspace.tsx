"use client";

import { useCallback, useState } from "react";
import { Flame, HeartHandshake } from "lucide-react";
import { MatchModal } from "@/components/MatchModal";
import { MatchesView } from "@/components/MatchesView";
import { SwipeDeck } from "@/components/SwipeDeck";
import type {
  MatchRecord,
  PublicProfile,
  SwipeDirection,
  SwipeResult,
} from "@/lib/types";

interface DiscoverWorkspaceProps {
  initialFeed: PublicProfile[];
  initialMatches: MatchRecord[];
}

type DiscoverSubView = "swipe" | "matches";

export function DiscoverWorkspace({
  initialFeed,
  initialMatches,
}: DiscoverWorkspaceProps) {
  const [feed, setFeed] = useState<PublicProfile[]>(initialFeed);
  const [matches, setMatches] = useState<MatchRecord[]>(initialMatches);
  const [activeView, setActiveView] = useState<DiscoverSubView>("swipe");
  const [latestMatch, setLatestMatch] = useState<MatchRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSwipe = useCallback(
    async (profile: PublicProfile, direction: SwipeDirection) => {
      setIsSubmitting(true);
      setErrorMessage(null);

      try {
        const response = await fetch("/api/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileId: profile.id, direction }),
        });

        if (!response.ok) {
          throw new Error(`Swipe request failed (${response.status})`);
        }

        const result = (await response.json()) as SwipeResult;

        setFeed((prev) => prev.filter((item) => item.id !== profile.id));

        if (result.matched && result.match) {
          const newMatch = result.match;
          setMatches((prev) =>
            prev.some((m) => m.profile.id === newMatch.profile.id)
              ? prev
              : [newMatch, ...prev]
          );
          setLatestMatch(newMatch);
        }
      } catch (err) {
        console.error(err);
        setErrorMessage("Could not save your swipe. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  return (
    <div className="flex flex-1 flex-col">
      {/* Header + Sub-navigation */}
      <header className="flex items-center justify-between px-4 pb-2 pt-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-[#e11d48] to-[#fb7185] text-white shadow-sm">
            <Flame className="h-4 w-4 fill-white" />
          </span>
          <h1 className="text-lg font-extrabold tracking-tight text-[#14111d]">
            Discover
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Discover sections"
          className="inline-flex rounded-full bg-[#f3f0f8] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "swipe"}
            onClick={() => setActiveView("swipe")}
            className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition ${
              activeView === "swipe"
                ? "bg-white text-[#14111d] shadow-sm"
                : "text-[#6b657a] hover:text-[#14111d]"
            }`}
          >
            Cards
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === "matches"}
            onClick={() => setActiveView("matches")}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
              activeView === "matches"
                ? "bg-white text-[#e11d48] shadow-sm"
                : "text-[#6b657a] hover:text-[#14111d]"
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>Matches</span>
            {matches.length > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e11d48] px-1 text-[10px] font-bold text-white">
                {matches.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {errorMessage && (
        <div
          role="alert"
          className="mx-4 mb-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
        >
          {errorMessage}
        </div>
      )}

      {activeView === "swipe" ? (
        <SwipeDeck
          profiles={feed}
          isBusy={isSubmitting}
          onSwipe={handleSwipe}
          onViewMatches={() => setActiveView("matches")}
          matchCount={matches.length}
        />
      ) : (
        <MatchesView
          matches={matches}
          onBackToSwipe={() => setActiveView("swipe")}
        />
      )}

      <MatchModal
        match={latestMatch}
        onClose={() => setLatestMatch(null)}
        onViewMatches={() => setActiveView("matches")}
      />
    </div>
  );
}
