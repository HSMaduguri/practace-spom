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
    icon: 'balance',
    label: 'SPOM Set A · Corporate & Economic Laws',
    tooltip: 'Set A · Laws'
  },
  {
    id: 'setB' as const,
    shortBadge: 'B',
    icon: 'calculate',
    label: 'SPOM Set B · Strategic Cost & Performance Mgmt.',
    tooltip: 'Set B · SCMPE'
  }
];

export default function SubjectIconSwitcher({
  value,
  onChange,
  layoutGroupId = 'spom-subject-pill',
  variant = 'landing'
}: SubjectIconSwitcherProps) {
  const prefersReducedMotion = useReducedMotion();

  const dockClass =
    variant === 'navbar'
      ? 'bg-slate-950/90 border-slate-700/80 shadow-inner'
      : 'pa-surface border shadow-xs';

  return (
    <div
      role="tablist"
      aria-label="Switch between SPOM Set A and Set B"
      className={`relative inline-flex items-center gap-1 p-1 rounded-2xl border select-none shrink-0 ${dockClass}`}
    >
      {ITEMS.map((item) => {
        const isActive = value === item.id;
        const isSetA = item.id === 'setA';

        const activePillGradient = isSetA
          ? 'bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#2563eb] shadow-[0_6px_18px_-3px_rgba(14,165,233,0.6)] ring-1 ring-sky-300/60'
          : 'bg-gradient-to-br from-[#fcd34d] via-[#fbbf24] to-[#f59e0b] shadow-[0_6px_18px_-3px_rgba(245,158,11,0.6)] ring-1 ring-amber-200/70';

        const activeIconColor = isSetA ? 'text-white' : 'text-[#451a03]';
        const inactiveIconColor =
          variant === 'navbar'
            ? 'text-slate-400 hover:text-slate-100'
            : 'text-slate-500 dark:text-[#94a3b8] hover:text-slate-900 dark:hover:text-white';

        const badgeClass = isActive
          ? isSetA
            ? 'bg-white/22 text-white border-white/35'
            : 'bg-[#451a03]/18 text-[#451a03] border-[#451a03]/25'
          : variant === 'navbar'
            ? 'bg-slate-800/90 text-slate-300 border-slate-700'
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
            className={`group/subj relative w-10 h-9 sm:w-11 sm:h-10 rounded-xl flex items-center justify-center cursor-pointer focus:outline-none transition-colors ${
              isActive ? activeIconColor : inactiveIconColor
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroupId}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 480, damping: 32 }
                }
                className={`absolute inset-0 rounded-xl ${activePillGradient}`}
              />
            )}

            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : isActive
                    ? { scale: 1.08, y: -0.5 }
                    : { scale: 0.96, y: 0 }
              }
              transition={{ type: 'spring', stiffness: 440, damping: 24 }}
              className="relative z-10 flex items-center justify-center"
            >
              <span
                className="material-symbols-outlined text-[19px] sm:text-[20px] leading-none"
                style={{
                  fontVariationSettings: isActive
                    ? "'FILL' 1, 'wght' 600, 'GRAD' 0, 'opsz' 24"
                    : "'FILL' 0, 'wght' 500, 'GRAD' 0, 'opsz' 24"
                }}
              >
                {item.icon}
              </span>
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
