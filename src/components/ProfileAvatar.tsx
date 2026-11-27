"use client";

import { useState } from "react";

interface ProfileAvatarProps {
  src: string;
  name: string;
  className?: string;
}

const FALLBACK_GRADIENTS = [
  "from-rose-500 via-pink-500 to-fuchsia-600",
  "from-violet-500 via-purple-500 to-indigo-600",
  "from-amber-500 via-orange-500 to-rose-500",
  "from-emerald-500 via-teal-500 to-cyan-600",
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function pickGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_GRADIENTS[hash % FALLBACK_GRADIENTS.length];
}

export function ProfileAvatar({ src, name, className = "" }: ProfileAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`flex items-center justify-center bg-gradient-to-br ${pickGradient(
          name
        )} text-white select-none ${className}`}
      >
        <span className="text-4xl font-bold tracking-tight drop-shadow-sm">
          {getInitials(name)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      draggable={false}
      onError={() => setFailed(true)}
      className={`block object-cover select-none ${className}`}
    />
  );
}
