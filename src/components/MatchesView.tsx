"use client";

import { MapPin, Sparkles } from "lucide-react";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import type { MatchRecord } from "@/lib/types";

interface MatchesViewProps {
  matches: MatchRecord[];
  onBackToSwipe: () => void;
}

export function MatchesView({ matches, onBackToSwipe }: MatchesViewProps) {
  if (matches.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
          <Sparkles className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#14111d]">
          No mutual matches yet
        </h2>
        <p className="mt-2 max-w-[280px] text-sm leading-relaxed text-[#6b657a]">
          Coy keeps likes completely private until both of you swipe right. Keep
          exploring profiles in Discover!
        </p>
        <button
          type="button"
          onClick={onBackToSwipe}
          className="mt-6 min-h-[44px] rounded-2xl bg-[#14111d] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#292338]"
        >
          Back to Discover
        </button>
      </div>
    );
  }

  return (
    <div className="matches-scroll flex-1 px-4 pb-6 pt-2">
      <div className="mb-3 flex items-center justify-between px-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#7c758d]">
          Mutual Matches ({matches.length})
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-3" role="list">
        {matches.map(({ profile, matchedAt }) => (
          <li
            key={profile.id}
            className="flex items-start gap-3.5 rounded-2xl border border-[#ece8f2] bg-white p-3.5 shadow-sm"
          >
            <div className="h-20 w-20 shrink-0 overflow-clip rounded-2xl bg-[#f4f2f7]">
              <ProfileAvatar
                src={profile.photoUrl}
                name={profile.name}
                className="h-full w-full"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="truncate text-base font-bold text-[#14111d]">
                  {profile.name}, {profile.age}
                </h3>
                <span className="shrink-0 text-[11px] font-medium text-rose-600">
                  Matched{" "}
                  {new Date(matchedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>

              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#6b657a]">
                <MapPin className="h-3 w-3 shrink-0 text-rose-500" />
                <span className="truncate">{profile.location}</span>
              </p>

              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#433d52]">
                {profile.bio}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
