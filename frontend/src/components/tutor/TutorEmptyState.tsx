import { motion, useReducedMotion } from "framer-motion";
import { TutorAvatar, type TutorAvatarProps } from "./TutorAvatar";
import type { TutorScenario } from "./scenarios";

export interface TutorEmptyStateProps {
  state: TutorAvatarProps["state"];
  scenario: TutorScenario;
  languageName: string;
}

export function TutorEmptyState({
  state,
  scenario,
  languageName,
}: TutorEmptyStateProps) {
  const reduced = useReducedMotion();

  return (
    <div className="tutorEmpty">
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <TutorAvatar size="xl" state={state} />
      </motion.div>
      <div className="tutorEmptyCopy">
        <motion.h2
          key={scenario.id + "-title"}
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: reduced ? 0 : 0.08 }}
        >
          Let’s practice {scenario.title.toLowerCase()}.
        </motion.h2>
        <motion.p
          key={scenario.id + "-intro"}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: reduced ? 0 : 0.14 }}
        >
          {scenario.intro(languageName)}
        </motion.p>
      </div>
    </div>
  );
}
