import { useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { RotateCw } from "lucide-react";

interface TeamMember {
  name: string;
  role: string;
  avatar: string;
  accent: string;
  badgeNo: string;
  location: string;
  restRotate: number;
  strapHeight: number;
  bio: string;
  skills: string[];
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Aya Chekhab",
    role: "Software Engineer",
    avatar:
      "https://api.dicebear.com/9.x/micah/svg?seed=AyaChekhab&hair=full&hairColor=2c1b18&baseColor=f9c9b6&eyes=round&shirt=collared&shirtColor=5c3a21&mouth=smile&facialHairProbability=0&glassesProbability=0&backgroundColor=c7d2fe",
    accent: "#4f46e5",
    badgeNo: "NO. 001",
    location: "Backend Developer",
    restRotate: -2,
    strapHeight: 46,
    bio: "Laravel Project & GitHub setup, MySQL migrations, Auth (Register/Login/Logout), Models, Controllers, and AI Tutor backend APIs.",
    skills: ["Laravel", "MySQL", "Auth & APIs"],
  },
  {
    name: "Ahmed Jamal Mohamed Sharif",
    role: "Software Engineer",
    avatar:
      "https://api.dicebear.com/9.x/micah/svg?seed=AhmedJamal&hair=fonze&hairColor=2c1b18&baseColor=f9c9b6&eyes=round&facialHairProbability=0&earringsProbability=0&shirt=collared&shirtColor=1f2937&mouth=smile&glassesProbability=0&backgroundColor=bae6fd",
    accent: "#0284c7",
    badgeNo: "NO. 002",
    location: "Learning Features & QA",
    restRotate: 1.5,
    strapHeight: 62,
    bio: "Lessons & levels system, Quiz questions & scoring, AI Tutor prompts & grammar feedback, Progress Tracking, QA testing & documentation.",
    skills: ["Lessons & Quizzes", "AI Prompts", "QA & Docs"],
  },
  {
    name: "Asem Hossam Aly Abdelhamid Eladl",
    role: "Software Engineer",
    avatar:
      "https://api.dicebear.com/11.x/notionists/svg?backgroundColor=ff5d8f,ffb703,43aa8b,4d96ff,b57bff&hairVariant=hat&hairProbability=100&seed=Ase",
    accent: "#ffb703",
    badgeNo: "NO. 003",
    location: "Frontend Developer",
    restRotate: -1.5,
    strapHeight: 50,
    bio: "Landing Page, Login/Register, Student Dashboard, Lessons, AI Chat & Voice UI, Quiz Page, and responsive Laravel Routes integration.",
    skills: ["React", "TypeScript", "UI/UX"],
  },
];

function Barcode() {
  const widths = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1];
  let x = 0;
  return (
    <svg
      width="92"
      height="22"
      viewBox="0 0 92 22"
      fill="currentColor"
      aria-hidden="true"
      className="text-[var(--foreground)] opacity-85"
    >
      {widths.map((w, idx) => {
        const rect = <rect key={idx} x={x} y="0" width={w} height="22" rx="0.5" />;
        x += w + (idx % 3 === 0 ? 2.5 : 1.5);
        return rect;
      })}
    </svg>
  );
}

function LanyardBadge({
  member,
  index,
}: {
  member: TeamMember;
  index: number;
}) {
  const [flipped, setFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const reduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 220, damping: 16 });
  const dragRotate = useTransform(smoothX, [-140, 140], [16, -16]);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: reduceMotion ? 0 : index * 0.1 }}
      className="relative flex w-full max-w-[285px] flex-col items-center"
    >
      {/* Top rail anchor dot */}
      <div
        aria-hidden="true"
        className="h-2.5 w-2.5 -mt-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--card)] z-20"
      />

      {/* Swingable Lanyard + Badge assembly */}
      <motion.div
        drag={!reduceMotion}
        dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
        dragElastic={0.45}
        dragTransition={{ bounceStiffness: 240, bounceDamping: 15 }}
        initial={reduceMotion ? false : { rotate: member.restRotate }}
        style={
          reduceMotion
            ? undefined
            : { x, y, rotate: dragRotate, transformOrigin: "top center" }
        }
        whileHover={reduceMotion ? undefined : { y: -3 }}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => {
          setTimeout(() => setIsDragging(false), 90);
        }}
        onClick={() => {
          if (!isDragging) setFlipped((f) => !f);
        }}
        className="flex w-full flex-col items-center cursor-grab active:cursor-grabbing select-none"
        role="button"
        tabIndex={0}
        aria-label={`${member.name}, ${member.role}. Click to flip card.`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
      >
        {/* Colored Lanyard Strap */}
        <div
          className="relative flex w-7 items-center justify-center overflow-hidden rounded-t-sm shadow-sm"
          style={{
            height: member.strapHeight,
            background: member.accent,
          }}
        >
          <span className="[writing-mode:vertical-rl] text-[8px] font-black tracking-[0.22em] text-white/90">
            EASYTALK
          </span>
        </div>

        {/* Translucent Clip */}
        <div className="relative z-20 -mt-1 -mb-3 flex h-5 w-8 items-center justify-center rounded-md border border-white/30 bg-white/30 backdrop-blur-sm dark:bg-white/15 shadow-sm">
          <div className="h-2 w-4 rounded-full bg-zinc-300 dark:bg-zinc-600" />
        </div>

        {/* 3D Flip Card */}
        <div className="relative h-[340px] w-full [perspective:1100px]">
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 260, damping: 22 }
            }
            className="relative h-full w-full [transform-style:preserve-3d]"
          >
            {/* Front */}
            <div className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-b-[5px] border-[var(--border)] bg-[var(--card)] shadow-lg [backface-visibility:hidden]">
              {/* Striped Colored Header Band */}
              <div
                className={
                  "relative h-24 w-full px-4 pt-4 " +
                  (member.accent === "#ffb703" ? "text-zinc-950" : "text-white")
                }
                style={{
                  backgroundColor: member.accent,
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 6px, transparent 6px, transparent 12px)",
                }}
              >
                {/* Slot cutout */}
                <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-black/25" />
                <div className="flex items-center justify-between text-[10px] font-extrabold tracking-widest opacity-90">
                  <span>EASYTALK</span>
                  <span>{member.badgeNo}</span>
                </div>
              </div>

              {/* Overlapping Square Avatar */}
              <div className="relative z-10 -mt-10 flex justify-center">
                <div
                  className="h-20 w-20 overflow-hidden rounded-2xl border-[3px] border-[var(--card)] shadow-md"
                  style={{ background: member.accent }}
                >
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                </div>
              </div>

              {/* Name & Role */}
              <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                <h3 className="text-[16px] font-extrabold leading-snug text-[var(--foreground)]">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[var(--muted-foreground)]">
                  {member.role}
                </p>
                <span className="mt-2.5 inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-0.5 text-[11px] font-semibold text-[var(--muted-foreground)]">
                  {member.location}
                </span>
              </div>

              {/* Bottom Barcode & Flip Icon */}
              <div className="flex items-end justify-between px-4 pb-4 pt-2">
                <div>
                  <span className="block text-[9px] font-bold tracking-widest text-[var(--muted-foreground)] mb-1">
                    ALL ACCESS
                  </span>
                  <Barcode />
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]"
                >
                  <RotateCw size={14} />
                </span>
              </div>
            </div>

            {/* Back */}
            <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border-[1.5px] border-b-[5px] border-[var(--border)] bg-[var(--card)] p-5 text-left shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <div className="flex items-center justify-between">
                <span
                  className="text-[11px] font-extrabold uppercase tracking-wider"
                  style={{ color: member.accent }}
                >
                  {member.role}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]">
                  <RotateCw size={14} />
                </span>
              </div>

              <div>
                <h4 className="text-base font-extrabold text-[var(--foreground)]">
                  {member.name}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {member.bio}
                </p>
              </div>

              <div>
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Focus & Stack
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {member.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-[11px] font-bold text-[var(--foreground)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function LanyardTeam() {
  return (
    <div className="relative mt-10 pt-0">
      {/* Horizontal hanging wire */}
      <div
        aria-hidden="true"
        className="w-full border-t-[1.5px] border-[var(--border)]"
      />
      <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 justify-items-center">
        {TEAM_MEMBERS.map((member, idx) => (
          <LanyardBadge key={member.badgeNo} member={member} index={idx} />
        ))}
      </div>
    </div>
  );
}
