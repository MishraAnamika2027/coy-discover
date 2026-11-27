"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import type { PublicProfile, SwipeDirection } from "@/lib/types";

interface ProfileCardProps {
  profile: PublicProfile;
  isTop: boolean;
  forcedSwipe: SwipeDirection | null;
  disabled: boolean;
  onCommitSwipe: (direction: SwipeDirection) => void;
}

const SWIPE_THRESHOLD_PX = 95;
const FLY_OFF_DISTANCE_PX = 520;
const COMMIT_DELAY_MS = 230;

export function ProfileCard({
  profile,
  isTop,
  forcedSwipe,
  disabled,
  onCommitSwipe,
}: ProfileCardProps) {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState<SwipeDirection | null>(
    null
  );

  const pointerStartRef = useRef<{ id: number; x: number; y: number } | null>(
    null
  );
  const committedRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isTop || !forcedSwipe || committedRef.current) return;
    committedRef.current = true;
    setIsDragging(false);
    setExitDirection(forcedSwipe);
    timeoutRef.current = setTimeout(() => {
      onCommitSwipe(forcedSwipe);
    }, COMMIT_DELAY_MS);
  }, [forcedSwipe, isTop, onCommitSwipe]);

  const triggerSwipe = (direction: SwipeDirection) => {
    if (committedRef.current) return;
    committedRef.current = true;
    setIsDragging(false);
    setExitDirection(direction);
    timeoutRef.current = setTimeout(() => {
      onCommitSwipe(direction);
    }, COMMIT_DELAY_MS);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isTop || disabled || committedRef.current) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerStartRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== event.pointerId || !isDragging) return;
    setDragOffset({
      x: event.clientX - start.x,
      y: (event.clientY - start.y) * 0.35,
    });
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== event.pointerId) return;
    pointerStartRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const dx = event.clientX - start.x;
    if (dx >= SWIPE_THRESHOLD_PX) {
      triggerSwipe("like");
      return;
    }
    if (dx <= -SWIPE_THRESHOLD_PX) {
      triggerSwipe("pass");
      return;
    }

    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
  };

  const activeDx = exitDirection
    ? exitDirection === "like"
      ? FLY_OFF_DISTANCE_PX
      : -FLY_OFF_DISTANCE_PX
    : dragOffset.x;

  const activeDy = exitDirection ? 28 : dragOffset.y;
  const rotation = exitDirection
    ? exitDirection === "like"
      ? 20
      : -20
    : Math.max(-18, Math.min(18, activeDx * 0.06));

  const likeOpacity =
    exitDirection === "like"
      ? 1
      : activeDx > 16
      ? Math.min(1, (activeDx - 16) / (SWIPE_THRESHOLD_PX - 16))
      : 0;

  const passOpacity =
    exitDirection === "pass"
      ? 1
      : activeDx < -16
      ? Math.min(1, (-activeDx - 16) / (SWIPE_THRESHOLD_PX - 16))
      : 0;

  const transitionStyle = isDragging
    ? "none"
    : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease";

  const transformStyle = isTop
    ? `translate3d(${activeDx}px, ${activeDy}px, 0) rotate(${rotation}deg)`
    : "scale(0.96) translateY(10px)";

  return (
    <article
      aria-hidden={!isTop}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      style={{
        transform: transformStyle,
        transition: transitionStyle,
        opacity: exitDirection ? 0 : isTop ? 1 : 0.72,
        touchAction: isTop ? "pan-y" : "auto",
        overscrollBehaviorX: "contain",
      }}
      className={`absolute inset-0 flex flex-col overflow-clip rounded-3xl bg-[#181326] shadow-[0_14px_34px_rgba(20,17,29,0.16)] ${
        isTop ? "z-20 cursor-grab active:cursor-grabbing" : "z-10 pointer-events-none"
      }`}
    >
      <div className="relative h-full w-full">
        <ProfileAvatar
          src={profile.photoUrl}
          name={profile.name}
          className="h-full w-full"
        />

        {/* Swipe feedback stamps */}
        {isTop && (
          <>
            <div
              style={{ opacity: likeOpacity }}
              className="pointer-events-none absolute left-5 top-7 -rotate-12 rounded-xl border-4 border-emerald-400 bg-emerald-500/20 px-3.5 py-1 text-2xl font-black tracking-widest text-emerald-300 shadow-lg backdrop-blur-[2px]"
            >
              LIKE
            </div>
            <div
              style={{ opacity: passOpacity }}
              className="pointer-events-none absolute right-5 top-7 rotate-12 rounded-xl border-4 border-rose-400 bg-rose-500/20 px-3.5 py-1 text-2xl font-black tracking-widest text-rose-300 shadow-lg backdrop-blur-[2px]"
            >
              NOPE
            </div>
          </>
        )}

        {/* Bottom gradient + profile info */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-5 pb-5 pt-24 text-white">
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold tracking-tight">
              {profile.name}
            </h2>
            <span className="text-xl font-medium text-white/90">
              {profile.age}
            </span>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-white/85">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-300" />
            <span>{profile.location}</span>
          </p>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-white/90">
            {profile.bio}
          </p>

          <ul className="tag-list mt-3" aria-label="Interests">
            {profile.interests.map((interest) => (
              <li
                key={interest}
                className="rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm"
              >
                {interest}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
