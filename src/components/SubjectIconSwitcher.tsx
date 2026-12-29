import { motion, useReducedMotion } from 'motion/react';

export interface SubjectIconSwitcherProps {
  value: 'setA' | 'setB';
  onChange: (subject: 'setA' | 'setB') => void;
  /** Unique layoutId group so multiple instances on different views never collide. */
  layoutGroupId?: string;
  /** Visual surface preset: 'landing' adapts to light/dark landing theme; 'navbar' fits the dark sticky header. */
  variant?: 'landing' | 'navbar';
}

const ITEMS = [
  {
    id: 'setA' as const,
    shortBadge: 'A',
    label: 'SPOM Set A · Corporate & Economic Laws',
    tooltip: 'Set A · Laws'
  },
  {
    id: 'setB' as const,
    shortBadge: 'B',
    label: 'SPOM Set B · Strategic Cost & Performance Mgmt.',
    tooltip: 'Set B · SCMPE'
  }
];

function NotionLawScaleIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[18px] h-[18px] shrink-0 overflow-visible"
    >
      <path
        d="M12 3.5V19.5M8.2 19.5H15.8M5.2 7H18.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M5.4 7L3.1 12.2C3.1 13.7 4.3 14.8 5.75 14.8C7.2 14.8 8.4 13.7 8.4 12.2L6.1 7"
        fill="currentColor"
        fillOpacity={isActive ? 0.34 : 0.14}
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M17.9 7L15.6 12.2C15.6 13.7 16.8 14.8 18.25 14.8C19.7 14.8 20.9 13.7 20.9 12.2L18.6 7"
        fill="currentColor"
        fillOpacity={isActive ? 0.34 : 0.14}
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NotionCostingIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[18px] h-[18px] shrink-0 overflow-visible"
    >
      <rect
        x="4.25"
        y="3.25"
        width="15.5"
        height="17.5"
        rx="2.8"
        fill="currentColor"
        fillOpacity={isActive ? 0.24 : 0.1}
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        x="7.2"
        y="6.1"
        width="9.6"
        height="3.3"
        rx="1.1"
        fill="currentColor"
        fillOpacity={isActive ? 0.36 : 0.2}
      />
      <circle cx="8.5" cy="13.1" r="1.1" fill="currentColor" />
      <circle cx="12" cy="13.1" r="1.1" fill="currentColor" />
      <circle cx="15.5" cy="13.1" r="1.1" fill="currentColor" />
      <circle cx="8.5" cy="16.8" r="1.1" fill="currentColor" />
      <path
        d="M11.6 16.8H16"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SubjectIconSwitcher({
  value,
  onChange,
  layoutGroupId = 'spom-subject-pill',
  variant = 'landing'
}: SubjectIconSwitcherProps) {
  const prefersReducedMotion = useReducedMotion();

  const dockClass =
    variant === 'navbar'
      ? 'bg-slate-950/95 border-slate-700/85 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]'
      : 'pa-surface border shadow-xs';

  return (
    <div
      role="tablist"
      aria-label="Switch between SPOM Set A and Set B"
      className={`relative inline-flex items-center ${
        variant === 'navbar' ? 'gap-0.5 sm:gap-1 p-0.5 sm:p-1' : 'gap-1 p-1'
      } rounded-2xl border select-none shrink-0 ${dockClass}`}
    >
      {ITEMS.map((item) => {
        const isActive = value === item.id;
        const isSetA = item.id === 'setA';

        const activePillGradient = isSetA
          ? 'bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#2563eb] shadow-[0_6px_20px_-3px_rgba(14,165,233,0.65)] ring-1 ring-sky-200/60'
          : 'bg-gradient-to-br from-[#fde68a] via-[#fbbf24] to-[#f59e0b] shadow-[0_6px_20px_-3px_rgba(245,158,11,0.65)] ring-1 ring-amber-100/75';

        const activeIconColor = isSetA ? 'text-white' : 'text-[#451a03]';
        const inactiveIconColor =
          variant === 'navbar'
            ? 'text-slate-400 hover:text-slate-100'
            : 'text-slate-500 dark:text-[#94a3b8] hover:text-slate-900 dark:hover:text-white';

        const badgeClass = isActive
          ? isSetA
            ? 'bg-white/24 text-white border-white/40 shadow-2xs'
            : 'bg-[#451a03]/18 text-[#451a03] border-[#451a03]/30 shadow-2xs'
          : variant === 'navbar'
            ? 'bg-slate-800/90 text-slate-300 border-slate-700 group-hover/subj:border-slate-500'
            : 'bg-slate-200/80 dark:bg-[#122131] text-slate-700 dark:text-[#cbd5e1] border-slate-300/70 dark:border-white/10';

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={item.label}
            title={item.label}
            onClick={() => {
              if (value !== item.id) onChange(item.id);
            }}
            className={`group/subj relative ${
              variant === 'navbar'
                ? 'w-9 h-8 sm:w-11 sm:h-9.5'
                : 'w-10 h-9 sm:w-11 sm:h-9.5'
            } rounded-xl flex items-center justify-center cursor-pointer focus:outline-none transition-colors ${
              isActive ? activeIconColor : inactiveIconColor
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroupId}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 430, damping: 29, mass: 0.85 }
                }
                className={`absolute inset-0 rounded-xl overflow-hidden ${activePillGradient}`}
              >
                <span className="absolute inset-x-1.5 top-0.5 h-px rounded-full bg-white/55 pointer-events-none" />
              </motion.span>
            )}

            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : isActive
                    ? { scale: 1.08, y: -0.5, rotate: 0 }
                    : { scale: 0.95, y: 0, rotate: isSetA ? -4 : 4 }
              }
              transition={{ type: 'spring', stiffness: 440, damping: 23 }}
              className="relative z-10 flex items-center justify-center"
            >
              {isSetA ? (
                <NotionLawScaleIcon isActive={isActive} />
              ) : (
                <NotionCostingIcon isActive={isActive} />
              )}
            </motion.span>

            {/* Compact corner A / B micro-indicator */}
            <span
              className={`relative z-10 -ml-0.5 self-end mb-1 px-1 rounded-[5px] border text-[9px] leading-[12px] font-extrabold tracking-tight transition-colors ${badgeClass}`}
            >
              {item.shortBadge}
            </span>

            {/* Floating Hover Tooltip Pill */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#051424] text-[#f8fafc] border border-white/12 text-[10px] font-bold whitespace-nowrap opacity-0 translate-y-1 group-hover/subj:opacity-100 group-hover/subj:translate-y-0 transition-all duration-150 shadow-lg z-50 hidden sm:block"
            >
              {item.tooltip}
            </span>
          </button>
        );
      })}
    </div>
  );
}
