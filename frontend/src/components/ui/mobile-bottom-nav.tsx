import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export interface MobileNavItem {
  label: string;
  icon: LucideIcon;
  path: string;
}

export interface MobileBottomNavProps {
  items: readonly (readonly [string, LucideIcon, string])[];
  avatarUrl?: string;
}

function getAvatarTheme(url?: string) {
  const m = url?.match(/backgroundColor=([0-9a-fA-F]{6})/);
  if (!m) return undefined;
  const hex = `#${m[1]}`;
  return {
    "--nav-bg": hex,
    "--nav-edge": `color-mix(in srgb, ${hex} 72%, black)`,
    "--nav-fg": "#18181b",
  } as React.CSSProperties;
}

export function MobileBottomNav({ items, avatarUrl }: MobileBottomNavProps) {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();

  return (
    <nav className="mobileDockNav" aria-label="Mobile navigation">
      {items.map(([label, Icon, path], idx) => {
        const active = pathname.startsWith(path);
        const profileStyle =
          label === "Profile" ? getAvatarTheme(avatarUrl) : undefined;
        return (
          <Link
            key={path}
            to={path}
            data-nav={idx}
            style={profileStyle}
            className={"mobileDockItem" + (active ? " active" : "")}
            aria-current={active ? "page" : undefined}
          >
            {active && (
              <motion.span
                layoutId="mobile-nav-pill"
                className="mobileDockIndicator"
                transition={
                  reduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 32 }
                }
              />
            )}
            {label === "Profile" && avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                className="mobileDockIcon h-[20px] w-[20px] rounded-md object-cover border border-black/15 dark:border-white/20"
              />
            ) : (
              <Icon size={19} className="mobileDockIcon" />
            )}
            <span className="mobileDockLabel">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
