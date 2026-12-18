import { motion, useReducedMotion } from "framer-motion";

interface StickerLandmark {
  title: string;
  src: string;
  pinLight: string;
  pinMid: string;
  pinDark: string;
}

const ALL_STICKERS: StickerLandmark[] = [
  { title: "London · Big Ben", src: "/stickers/bigben.png", pinLight: "#fca5a5", pinMid: "#ef4444", pinDark: "#7f1d1d" },
  { title: "New York · Liberty", src: "/stickers/liberty.png", pinLight: "#7dd3fc", pinMid: "#0ea5e9", pinDark: "#0c4a6e" },
  { title: "Sydney · Opera House", src: "/stickers/opera.png", pinLight: "#fde68a", pinMid: "#f59e0b", pinDark: "#78350f" },
  { title: "Toronto · CN Tower", src: "/stickers/cntower.png", pinLight: "#6ee7b7", pinMid: "#10b981", pinDark: "#064e3b" },
  { title: "London · Big Ben", src: "/stickers/bigben.png", pinLight: "#fca5a5", pinMid: "#ef4444", pinDark: "#7f1d1d" },
  { title: "Sydney · Opera House", src: "/stickers/opera.png", pinLight: "#fde68a", pinMid: "#f59e0b", pinDark: "#78350f" },
  { title: "Barcelona · Sagrada Família", src: "/stickers/sagrada.png", pinLight: "#fdba74", pinMid: "#f97316", pinDark: "#7c2d12" },
  { title: "Paris · Eiffel Tower", src: "/stickers/eiffel.png", pinLight: "#fca5a5", pinMid: "#ef4444", pinDark: "#7f1d1d" },
  { title: "Berlin · Brandenburg Gate", src: "/stickers/brandenburg.png", pinLight: "#c4b5fd", pinMid: "#8b5cf6", pinDark: "#4c1d95" },
  { title: "Istanbul · Galata Tower", src: "/stickers/galata.png", pinLight: "#7dd3fc", pinMid: "#0ea5e9", pinDark: "#0c4a6e" },
];

function getCourseTrio(lang: number): [StickerLandmark, StickerLandmark, StickerLandmark] {
  const distinctPool = [
    ALL_STICKERS[7], // Paris
    ALL_STICKERS[0], // London
    ALL_STICKERS[1], // New York
    ALL_STICKERS[6], // Barcelona
    ALL_STICKERS[8], // Berlin
    ALL_STICKERS[9], // Istanbul
    ALL_STICKERS[2], // Sydney
    ALL_STICKERS[3], // Toronto
  ];
  const primary = ALL_STICKERS[lang] ?? ALL_STICKERS[0];
  const others = distinctPool.filter((s) => s.src !== primary.src);
  return [
    primary,
    others[lang % others.length],
    others[(lang + 3) % others.length],
  ];
}

function RealisticPushPin({
  id,
  light,
  mid,
  dark,
}: {
  id: string;
  light: string;
  mid: string;
  dark: string;
}) {
  return (
    <svg viewBox="0 0 36 42" className="duoPushPin" aria-hidden="true">
      <defs>
        <radialGradient id={`pinHead-${id}`} cx="36%" cy="30%" r="68%">
          <stop offset="0%" stopColor={light} />
          <stop offset="48%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`pinCollar-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={dark} />
          <stop offset="38%" stopColor={light} />
          <stop offset="72%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`pinNeedle-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="45%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      {/* Cast shadow on the paper/board */}
      <ellipse cx="20" cy="36.5" rx="6.5" ry="2.6" fill="rgba(15,23,42,0.28)" />
      <path d="M18 25 L23 36" stroke="rgba(15,23,42,0.2)" strokeWidth="2.8" strokeLinecap="round" />

      {/* Metallic steel needle */}
      <path d="M16.7 23 L19.3 23 L18.3 36 L17.7 36 Z" fill={`url(#pinNeedle-${id})`} />

      {/* Lower plastic rim */}
      <ellipse cx="18" cy="21.8" rx="10.2" ry="4.4" fill={dark} />
      <ellipse cx="18" cy="20.4" rx="10.2" ry="4.4" fill={`url(#pinCollar-${id})`} />

      {/* Waist / neck */}
      <path
        d="M13 13 L23 13 L21.4 20.4 L14.6 20.4 Z"
        fill={`url(#pinCollar-${id})`}
      />

      {/* Top glossy cap */}
      <ellipse cx="18" cy="11.2" rx="8.8" ry="6.2" fill={dark} />
      <ellipse cx="18" cy="10.2" rx="8.8" ry="6" fill={`url(#pinHead-${id})`} />

      {/* Specular highlight */}
      <ellipse
        cx="14.8"
        cy="8.1"
        rx="3.2"
        ry="1.7"
        transform="rotate(-18 14.8 8.1)"
        fill="rgba(255,255,255,0.65)"
      />
    </svg>
  );
}

const SLOTS = [
  { className: "duoLandmarkRightTop", baseRot: -3.5, delay: 0.1 },
  { className: "duoLandmarkLeftMid", baseRot: 3.5, delay: 0.45 },
  { className: "duoLandmarkRightBottom", baseRot: -2.8, delay: 0.8 },
];

// Coordinates aligned with Pin 1 (right ~406,126) -> Pin 2 (left ~114,352) -> Pin 3 (right ~406,574) in 520x720 viewBox
const ROPE_D =
  "M 406 126 C 392 260, 145 215, 114 352 C 88 475, 388 445, 406 574";
const ROPE_SHADOW_D =
  "M 408 133 C 394 267, 147 222, 116 359 C 90 482, 390 452, 408 581";

export function CourseLandmarksTrack({ lang }: { lang: number }) {
  const reduced = useReducedMotion();
  const trio = getCourseTrio(lang);

  return (
    <div className="duoLandmarksLayer">
      {/* Realistic Twisted Hemp Rope connecting Pin 1 -> Pin 2 -> Pin 3 */}
      <svg
        viewBox="0 0 520 720"
        preserveAspectRatio="none"
        className="duoRopeSvg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hempBase" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d4b079" />
            <stop offset="50%" stopColor="#b98e52" />
            <stop offset="100%" stopColor="#946b37" />
          </linearGradient>
          <filter id="ropeBlur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>

        {/* Soft cast shadow on background */}
        <motion.path
          d={ROPE_SHADOW_D}
          fill="none"
          stroke="rgba(15,23,42,0.22)"
          strokeWidth="6.5"
          strokeLinecap="round"
          filter="url(#ropeBlur)"
          initial={reduced ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Rope core */}
        <motion.path
          d={ROPE_D}
          fill="none"
          stroke="#6b4a21"
          strokeWidth="5.2"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Natural twine body */}
        <motion.path
          d={ROPE_D}
          fill="none"
          stroke="url(#hempBase)"
          strokeWidth="3.8"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Twisted hemp strand texture */}
        <motion.path
          d={ROPE_D}
          fill="none"
          stroke="#7c5527"
          strokeWidth="3.4"
          strokeLinecap="butt"
          strokeDasharray="4 6"
          initial={reduced ? false : { pathLength: 0 }}
          animate={
            reduced
              ? { pathLength: 1 }
              : { pathLength: 1, strokeDashoffset: [0, -20] }
          }
          transition={
            reduced
              ? { duration: 0.4 }
              : {
                  pathLength: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
                  strokeDashoffset: { duration: 3.2, repeat: Infinity, ease: "linear" },
                }
          }
        />

        {/* Subtle sunlit fiber highlight */}
        <motion.path
          d={ROPE_D}
          fill="none"
          stroke="#f3dfb8"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="3 7"
          initial={reduced ? false : { pathLength: 0 }}
          animate={
            reduced
              ? { pathLength: 1 }
              : { pathLength: 1, strokeDashoffset: [0, -20] }
          }
          transition={
            reduced
              ? { duration: 0.4 }
              : {
                  pathLength: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
                  strokeDashoffset: { duration: 3.2, repeat: Infinity, ease: "linear" },
                }
          }
        />
      </svg>

      {/* Pinned Landmark Stickers */}
      {trio.map((item, idx) => {
        const slot = SLOTS[idx];
        return (
          <motion.div
            key={`${lang}-${idx}-${item.src}`}
            className={`duoLandmarkCard duoPinnedSticker ${slot.className}`}
            initial={
              reduced
                ? false
                : { opacity: 0, scale: 0.72, y: -12, rotate: slot.baseRot - 6 }
            }
            animate={
              reduced
                ? { opacity: 1, scale: 1, rotate: slot.baseRot }
                : {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    rotate: [
                      slot.baseRot,
                      slot.baseRot + 1.8,
                      slot.baseRot - 1.4,
                      slot.baseRot,
                    ],
                  }
            }
            transition={
              reduced
                ? { duration: 0.2 }
                : {
                    opacity: { duration: 0.32, delay: slot.delay },
                    scale: { type: "spring", stiffness: 320, damping: 18, delay: slot.delay },
                    y: { type: "spring", stiffness: 320, damping: 18, delay: slot.delay },
                    rotate: {
                      duration: 4.6 + idx * 0.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: slot.delay + 0.35,
                    },
                  }
            }
          >
            <RealisticPushPin
              id={`${lang}-${idx}`}
              light={item.pinLight}
              mid={item.pinMid}
              dark={item.pinDark}
            />
            <img
              src={item.src}
              alt={item.title}
              className="duoStickerImg"
              loading="lazy"
              decoding="async"
            />
            <span className="duoLandmarkCaption">{item.title}</span>
          </motion.div>
        );
      })}
    </div>
  );
}
