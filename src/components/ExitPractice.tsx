import { useEffect, useRef } from "react";
import { Link, useBlocker } from "react-router-dom";
import { DoorOpen, X } from "lucide-react";
import { stopPronunciation } from "@/lib/pronunciation";

export function ExitPractice({
  to,
  kind,
  step,
  total,
}: {
  to: string;
  kind: "lesson" | "assessment";
  step: number;
  total: number;
}) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname,
  );
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    stopPronunciation();
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, [blocker.state]);
  const stay = () => blocker.reset?.();
  return (
    <>
      <Link to={to} className="qzIconCircle" aria-label={"Exit " + kind}>
        <X size={17} />
      </Link>
      <dialog
        className="exitPractice"
        ref={ref}
        aria-labelledby="exitTitle"
        onCancel={(e) => {
          e.preventDefault();
          stay();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) stay();
        }}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div>
          <span className="exitBadge">
            <DoorOpen size={30} />
          </span>
          <h2 id="exitTitle">
            Leave this {kind === "lesson" ? "lesson" : "quiz"}?
          </h2>
          <p>
            You’re on step {step} of {total}. If you leave now, you’ll start
            this attempt over.
          </p>
          <button className="btn" type="button" onClick={stay}>
            Keep going
          </button>
          <button
            className="btn secondaryBtn"
            type="button"
            onClick={() => blocker.proceed?.()}
          >
            Leave for now
          </button>
        </div>
      </dialog>
    </>
  );
}
