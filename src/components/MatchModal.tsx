"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import type { MatchRecord } from "@/lib/types";

interface MatchModalProps {
  match: MatchRecord | null;
  onClose: () => void;
  onViewMatches: () => void;
}

export function MatchModal({
  match,
  onClose,
  onViewMatches,
}: MatchModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (match && !dialog.open) {
      dialog.showModal();
    } else if (!match && dialog.open) {
      dialog.close();
    }
  }, [match]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    onClose();
  };

  // Fallback light-dismiss for browsers without native closedby="any" (e.g. Safari)
  const isOutsideDialog = (event: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="match-modal-title"
      closedby="any"
      onClose={handleClose}
      onPointerDown={(event) => {
        pressedOutsideRef.current = isOutsideDialog(event);
      }}
      onPointerUp={(event) => {
        if (pressedOutsideRef.current && isOutsideDialog(event)) {
          dialogRef.current?.close();
        }
        pressedOutsideRef.current = false;
      }}
      className="match-dialog m-auto w-[min(90vw,360px)] rounded-3xl border border-white/15 bg-gradient-to-b from-[#231433] via-[#1c1028] to-[#130b1c] p-6 text-center text-white shadow-2xl"
    >
      {match && (
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mutual Crush</span>
          </div>

          <h1
            id="match-modal-title"
            className="mt-3 text-3xl font-extrabold tracking-tight text-white"
          >
            It&apos;s a match!
          </h1>

          <p className="mt-1.5 text-sm text-white/75">
            You and <span className="font-semibold text-white">{match.profile.name}</span> both liked each other.
          </p>

          <div className="mt-5 h-32 w-32 overflow-clip rounded-full border-4 border-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.45)]">
            <ProfileAvatar
              src={match.profile.photoUrl}
              name={match.profile.name}
              className="h-full w-full"
            />
          </div>

          <p className="mt-3 text-sm font-medium text-white/85">
            {match.profile.name}, {match.profile.age} · {match.profile.location}
          </p>

          <div className="mt-6 flex w-full flex-col gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={() => {
                dialogRef.current?.close();
                onViewMatches();
              }}
              className="min-h-[44px] w-full rounded-2xl bg-gradient-to-r from-[#e11d48] to-[#fb7185] px-4 py-2.5 text-sm font-bold text-white shadow-lg transition hover:brightness-105"
            >
              View Matches
            </button>

            <form method="dialog" className="w-full">
              <button
                type="submit"
                value="continue"
                className="min-h-[44px] w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/15"
              >
                Keep Swiping
              </button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  );
}
