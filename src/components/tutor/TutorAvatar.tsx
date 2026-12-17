import { memo } from "react";

import { cn } from "@/lib/utils";

export interface TutorAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  state?: "idle" | "listening" | "processing" | "speaking" | "error";
}

export const TutorAvatar = memo(function TutorAvatar({
  size = "md",
  state = "idle",
}: TutorAvatarProps) {
  const sizeClass =
    size === "sm"
      ? "size-8"
      : size === "md"
        ? "size-14"
        : size === "lg"
          ? "size-32"
          : "size-40";

  return (
    <div
      role="img"
      aria-label="AI Tutor"
      data-state={state}
      className={cn("tutorSky", sizeClass)}
    />
  );
});
