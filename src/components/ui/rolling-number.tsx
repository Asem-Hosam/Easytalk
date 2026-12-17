// Cult UI https://www.cult-ui.com/r/rolling-number.json — adapted for initial values and reduced motion
"use client";

import { useEffect } from "react";
import {
  motion,
  MotionValue,
  useSpring,
  useReducedMotion,
  useTransform,
} from "motion/react";

interface RollingNumberProps {
  value: number;
  mass?: number;
  stiffness?: number;
  damping?: number;
  precision?: number;
  format?: (value: number) => string;
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
}

export function RollingNumber({
  value,
  mass = 0.8,
  stiffness = 75,
  damping = 18,
  precision = 0,
  format = (num) => num.toLocaleString(),
  onAnimationStart,
  onAnimationComplete,
}: RollingNumberProps) {
  const reduce = useReducedMotion();
  const spring = useSpring(reduce ? value : 0, { mass, stiffness, damping });
  const display: MotionValue<string> = useTransform(spring, (current) =>
    format(parseFloat(current.toFixed(precision))),
  );

  useEffect(() => {
    if (reduce) spring.jump(value);
    else spring.set(value);
    if (onAnimationStart) onAnimationStart();
    const unsubscribe = spring.on("change", () => {
      if (spring.get() === value && onAnimationComplete) onAnimationComplete();
    });
    return () => unsubscribe();
  }, [reduce, spring, value, onAnimationStart, onAnimationComplete]);

  return <motion.span>{display}</motion.span>;
}
