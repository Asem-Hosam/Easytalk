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
}

export function MobileBottomNav({ items }: MobileBottomNavProps) {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();

  return (
    <nav className="mobileDockNav" aria-label="Mobile navigation">
      {items.map(([label, Icon, path]) => {
        const active = pathname.startsWith(path);
        return (
          <Link
            key={path}
            to={path}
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
            <Icon size={19} className="mobileDockIcon" />
            <span className="mobileDockLabel">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
