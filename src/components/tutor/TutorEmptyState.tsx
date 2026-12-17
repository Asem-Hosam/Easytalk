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
  return (
    <div className="tutorEmpty">
      <TutorAvatar size="xl" state={state} />
      <div className="tutorEmptyCopy">
        <h2>Let’s practice {scenario.title.toLowerCase()}.</h2>
        <p>{scenario.intro(languageName)}</p>
      </div>
    </div>
  );
}
