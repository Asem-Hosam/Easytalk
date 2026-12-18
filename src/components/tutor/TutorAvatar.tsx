import { memo } from "react";

import { cn } from "@/lib/utils";

export interface TutorAvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  state?: "idle" | "listening" | "processing" | "speaking" | "error";
  level?: number;
}

export const TutorAvatar = memo(function TutorAvatar({
  size = "md",
  state = "idle",
  level,
}: TutorAvatarProps) {
  const sizeClass =
    size === "sm"
      ? "size-8"
      : size === "md"
        ? "size-14"
        : size === "lg"
          ? "size-32"
          : "size-40";

  const dynamicScale =
    typeof level === "number" &&
    level > 0 &&
    (state === "listening" || state === "speaking")
      ? 1 + Math.min(0.14, level * 0.14)
      : undefined;

  return (
    <div
      role="img"
      aria-label="AI Tutor"
      data-state={state}
      className={cn("tutorSky", sizeClass)}
      style={
        dynamicScale
          ? {
              transform: `scale(${dynamicScale.toFixed(3)})`,
              transition: "transform 80ms linear",
            }
          : undefined
      }
    />
  );
});
