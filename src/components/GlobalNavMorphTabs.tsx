import React, { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';

export type GlobalStudyTabId = 'dashboard' | 'revision' | 'practice' | 'mock' | 'sandbox';

export interface GlobalNavMorphTabsProps {
  activeTab: GlobalStudyTabId;
  onSelectTab: (tab: GlobalStudyTabId) => void;
  variant?: 'desktop' | 'mobile';
}

interface NotionIconProps {
  isActive: boolean;
  isHovered: boolean;
  reducedMotion: boolean;
}

/**
 * Notion-style crisp duotone SVG icons built with Motion micro-choreography.
 * Uses a 24x24 geometric grid, 1.75px rounded strokes, soft duotone surface fills,
 * and spring-driven active/hover accents.
 */
function NotionDashboardIcon({ isActive, isHovered, reducedMotion }: NotionIconProps) {
  const engaged = isActive || isHovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[17px] h-[17px] shrink-0 overflow-visible"
    >
      {/* Top-left primary Notion bento block (duotone plate) */}
      <motion.rect
        x="3.25"
        y="3.25"
        width="7.75"
        height="8.75"
        rx="2.2"
        fill="currentColor"
        fillOpacity={isActive ? 0.28 : engaged ? 0.18 : 0.1}
        stroke="currentColor"
        strokeWidth="1.75"
        animate={
          reducedMotion
            ? undefined
            : engaged
              ? { y: -0.45, scale: 1.03 }
              : { y: 0, scale: 1 }
        }
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      />
      {/* Top-right compact summary tile */}
      <rect
        x="13.5"
        y="3.25"
        width="7.25"
        height="4.75"
        rx="1.9"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* Bottom-left metric tile */}
      <rect
        x="3.25"
        y="14.5"
        width="7.75"
        height="6.25"
        rx="1.9"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* Bottom-right telemetry card with animated progress bar */}
      <rect
        x="13.5"
        y="10.5"
        width="7.25"
        height="10.25"
        rx="2.2"
        fill="currentColor"
        fillOpacity={isActive ? 0.2 : 0.06}
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <motion.path
        d="M15.6 17.4L17.1 15.6L18.9 14.1"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={
          reducedMotion
            ? undefined
            : { pathLength: engaged ? 1 : 0.72, opacity: engaged ? 1 : 0.7 }
        }
        transition={{ duration: 0.22, ease: 'easeOut' }}
      />
    </svg>
  );
}

function NotionRevisionIcon({ isActive, isHovered, reducedMotion }: NotionIconProps) {
  const engaged = isActive || isHovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[17px] h-[17px] shrink-0 overflow-visible"
    >
      {/* Left open study page (duotone) */}
      <path
        d="M3.5 5.6C3.5 4.6 4.3 3.8 5.3 3.8H10.2C11.2 3.8 12 4.6 12 5.6V19.4C12 18.7 11.3 18.2 10.4 18.2H5.3C4.3 18.2 3.5 17.4 3.5 16.4V5.6Z"
        fill="currentColor"
        fillOpacity={isActive ? 0.26 : engaged ? 0.16 : 0.09}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Right open study page */}
      <path
        d="M20.5 5.6C20.5 4.6 19.7 3.8 18.7 3.8H13.8C12.8 3.8 12 4.6 12 5.6V19.4C12 18.7 12.7 18.2 13.6 18.2H18.7C19.7 18.2 20.5 17.4 20.5 16.4V5.6Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Crux note lines on left page */}
      <path
        d="M6.2 8.2H9.3M6.2 11.4H9.3"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        opacity={engaged ? 0.95 : 0.72}
      />
      {/* Animated Notion bookmark ribbon on right page */}
      <motion.path
        d="M15.1 3.9V9.4L16.75 8.2L18.4 9.4V3.9"
        fill="currentColor"
        fillOpacity={isActive ? 0.35 : 0.15}
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={
          reducedMotion
            ? undefined
            : engaged
              ? { y: 0.6, scaleY: 1.06 }
              : { y: 0, scaleY: 0.95 }
        }
        style={{ originY: 0 }}
        transition={{ type: 'spring', stiffness: 430, damping: 22 }}
      />
    </svg>
  );
}

function NotionPracticeIcon({ isActive, isHovered, reducedMotion }: NotionIconProps) {
  const engaged = isActive || isHovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[17px] h-[17px] shrink-0 overflow-visible"
    >
      {/* Case brief sheet (duotone) */}
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="16.25"
        rx="2.6"
        fill="currentColor"
        fillOpacity={isActive ? 0.24 : engaged ? 0.15 : 0.08}
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* Top Notion clipboard clasp */}
      <rect
        x="8.75"
        y="2.75"
        width="6.5"
        height="3.2"
        rx="1.35"
        fill="#021027"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      {/* Animated verification checkmark */}
      <motion.path
        d="M8.1 11.7L10.1 13.7L14.8 9.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={
          reducedMotion
            ? undefined
            : engaged
              ? { scale: 1.06, pathLength: 1 }
              : { scale: 0.96, pathLength: 0.9 }
        }
        transition={{ type: 'spring', stiffness: 440, damping: 23 }}
      />
      {/* Case summary baseline */}
      <path
        d="M8.25 16.9H15.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={0.78}
      />
    </svg>
  );
}

function NotionMockIcon({ isActive, isHovered, reducedMotion }: NotionIconProps) {
  const engaged = isActive || isHovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[17px] h-[17px] shrink-0 overflow-visible"
    >
      {/* Stopwatch top crown & side trigger */}
      <path
        d="M9.5 2.75H14.5M12 2.75V4.9M17.8 6.4L19.15 5.05"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Main timer dial */}
      <circle
        cx="12"
        cy="13.25"
        r="7.75"
        fill="currentColor"
        fillOpacity={isActive ? 0.22 : engaged ? 0.14 : 0.08}
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* Duotone 25-minute elapsed sector */}
      <path
        d="M12 6.6A6.65 6.65 0 0 1 18.1 15.8L12 13.25V6.6Z"
        fill="currentColor"
        fillOpacity={isActive ? 0.34 : 0.16}
      />
      {/* Animated stopwatch needle */}
      <motion.g
        style={{ originX: '12px', originY: '13.25px' }}
        animate={
          reducedMotion
            ? undefined
            : { rotate: isActive ? 38 : isHovered ? 20 : 0 }
        }
        transition={{ type: 'spring', stiffness: 380, damping: 21 }}
      >
        <path
          d="M12 13.25L15.1 9.8"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
      </motion.g>
      <circle cx="12" cy="13.25" r="1.15" fill="currentColor" />
    </svg>
  );
}

function NotionSimulatorsIcon({ isActive, isHovered, reducedMotion }: NotionIconProps) {
  const engaged = isActive || isHovered;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[17px] h-[17px] shrink-0 overflow-visible"
    >
      {/* Outer Notion simulator console frame */}
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="3.1"
        fill="currentColor"
        fillOpacity={isActive ? 0.22 : engaged ? 0.14 : 0.08}
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* Formula readout screen */}
      <rect
        x="6.25"
        y="6.2"
        width="11.5"
        height="3.3"
        rx="1.1"
        fill="currentColor"
        fillOpacity={isActive ? 0.34 : 0.18}
      />
      {/* Interactive what-if slider tracks */}
      <path
        d="M6.5 13.1H17.5M6.5 16.8H17.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={0.78}
      />
      {/* Animated slider knobs */}
      <motion.circle
        cy="13.1"
        r="1.55"
        fill="currentColor"
        animate={reducedMotion ? { cx: 14.2 } : { cx: engaged ? 14.6 : 10.2 }}
        transition={{ type: 'spring', stiffness: 420, damping: 25 }}
      />
      <motion.circle
        cy="16.8"
        r="1.55"
        fill="currentColor"
        animate={reducedMotion ? { cx: 9.8 } : { cx: engaged ? 9.4 : 13.8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 25 }}
      />
    </svg>
  );
}

interface NavTabConfig {
  id: GlobalStudyTabId;
  label: string;
  mobileLabel: string;
  description: string;
  Icon: React.ComponentType<NotionIconProps>;
}

const GLOBAL_NAV_TABS: NavTabConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    mobileLabel: 'Dashboard',
    description: 'Dashboard — Accuracy & chapter progress',
    Icon: NotionDashboardIcon
  },
  {
    id: 'revision',
    label: 'Revision Deck',
    mobileLabel: 'Revision',
    description: 'Revision Deck — Crux notes, flashcards & limit charts',
    Icon: NotionRevisionIcon
  },
  {
    id: 'practice',
    label: 'Practice Cases',
    mobileLabel: 'Practice',
    description: 'Practice Cases — Case scenarios, MCQs & vault',
    Icon: NotionPracticeIcon
  },
  {
    id: 'mock',
    label: 'Mock Test',
    mobileLabel: 'Mock Test',
    description: 'Mock Test — 25-minute timed SPOM exam',
    Icon: NotionMockIcon
  },
  {
    id: 'sandbox',
    label: 'Simulators',
    mobileLabel: 'Simulators',
    description: 'Simulators — Costing & statutory limit calculators',
    Icon: NotionSimulatorsIcon
  }
];

export default function GlobalNavMorphTabs({
  activeTab,
  onSelectTab,
  variant = 'desktop'
}: GlobalNavMorphTabsProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredTab, setHoveredTab] = useState<GlobalStudyTabId | null>(null);
  const [focusedTab, setFocusedTab] = useState<GlobalStudyTabId | null>(null);

  const isMobile = variant === 'mobile';
  const groupNamespace = isMobile ? 'ws-morph-tabs-mobile' : 'ws-morph-tabs-desktop';
  const pillLayoutId = isMobile ? 'ws-morph-active-pill-mobile' : 'ws-morph-active-pill-desktop';

  return (
    <LayoutGroup id={groupNamespace}>
      <motion.nav
        layout
        role="tablist"
        aria-label={isMobile ? 'Mobile Study Space Modules' : 'Study Space Modules'}
        onMouseLeave={() => setHoveredTab(null)}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 460, damping: 34, mass: 0.8 }
        }
        className={
          isMobile
            ? 'flex items-center justify-between gap-1 bg-slate-950/90 p-1 rounded-2xl border border-slate-800/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)] w-full max-w-full min-w-0 overflow-x-auto no-scrollbar'
            : 'inline-flex items-center gap-1 bg-slate-950/90 p-1 rounded-2xl border border-slate-800/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)]'
        }
      >
        {GLOBAL_NAV_TABS.map((item) => {
          const isActive = activeTab === item.id;
          const isHovered = hoveredTab === item.id;
          const isFocused = !isMobile && focusedTab === item.id;
          const showLabel = isActive || isHovered || isFocused;
          const displayLabel = isMobile ? item.mobileLabel : item.label;
          const TabIcon = item.Icon;

          return (
            <motion.button
              key={item.id}
              layout="position"
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={item.description}
              title={showLabel ? undefined : item.label}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') {
                  setHoveredTab(item.id);
                }
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') {
                  setHoveredTab((prev) => (prev === item.id ? null : prev));
                }
              }}
              onFocus={() => {
                if (!isMobile) setFocusedTab(item.id);
              }}
              onBlur={() => {
                if (!isMobile) setFocusedTab((prev) => (prev === item.id ? null : prev));
              }}
              onClick={() => onSelectTab(item.id)}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 460, damping: 34, mass: 0.8 }
              }
              className={`group/tab relative h-8.5 sm:h-9 ${
                isActive || showLabel
                  ? isMobile
                    ? 'px-2.5'
                    : 'px-3'
                  : isMobile
                    ? 'px-1.5 min-[380px]:px-2.5 flex-1 justify-center'
                    : 'px-2.5'
              } rounded-xl text-[11px] sm:text-xs tracking-wide whitespace-nowrap cursor-pointer font-sans select-none shrink-0 inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]/70 transition-colors ${
                isActive
                  ? 'text-[#fcd34d] font-extrabold'
                  : showLabel
                    ? 'text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-100 font-semibold'
              }`}
            >
              {/* Active spring-gliding gold pill */}
              {isActive && (
                <motion.span
                  layoutId={pillLayoutId}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 450, damping: 32, mass: 0.85 }
                  }
                  className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#C9A84C]/28 via-[#C9A84C]/16 to-[#C9A84C]/10 border border-[#C9A84C]/60 shadow-[0_4px_16px_-3px_rgba(201,168,76,0.45)]"
                >
                  <span className="absolute inset-x-2 top-0 h-px rounded-full bg-gradient-to-r from-transparent via-amber-200/50 to-transparent pointer-events-none" />
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#fde68a] to-transparent pointer-events-none" />
                </motion.span>
              )}

              {/* Subtle hover backdrop when preview-expanding an inactive tab */}
              {!isActive && showLabel && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="absolute inset-0 rounded-xl bg-slate-800/80 border border-slate-700/80 pointer-events-none"
                />
              )}

              {/* Notion-style duotone Motion SVG icon */}
              <motion.span
                layout="position"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : isActive
                      ? { scale: 1.06 }
                      : { scale: 1 }
                }
                transition={{ type: 'spring', stiffness: 440, damping: 24 }}
                className="relative z-10 inline-flex items-center justify-center shrink-0"
              >
                <TabIcon
                  isActive={isActive}
                  isHovered={isHovered}
                  reducedMotion={prefersReducedMotion}
                />
              </motion.span>

              {/* Morphing Label: expands smoothly for active or hovered tab, collapses to 0 for compact icons */}
              <AnimatePresence initial={false}>
                {showLabel && (
                  <motion.span
                    key={`${item.id}-morph-label`}
                    initial={
                      prefersReducedMotion
                        ? { width: 'auto', opacity: 1 }
                        : { width: 0, opacity: 0, filter: 'blur(3px)' }
                    }
                    animate={{ width: 'auto', opacity: 1, filter: 'blur(0px)' }}
                    exit={
                      prefersReducedMotion
                        ? { width: 0, opacity: 0 }
                        : { width: 0, opacity: 0, filter: 'blur(3px)' }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : {
                            width: { type: 'spring', stiffness: 460, damping: 34, mass: 0.8 },
                            opacity: { duration: 0.16, ease: 'easeOut' },
                            filter: { duration: 0.16, ease: 'easeOut' }
                          }
                    }
                    className="relative z-10 overflow-hidden whitespace-nowrap inline-flex items-center"
                  >
                    <span className="pl-1.5 pr-0.5 leading-none">{displayLabel}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </motion.nav>
    </LayoutGroup>
  );
}

export function NotionWhatsNewIcon({ engaged }: { engaged: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[16px] h-[16px] shrink-0 overflow-visible"
    >
      <motion.path
        d="M11.2 3.4L12.7 8.1L17.4 9.6L12.7 11.1L11.2 15.8L9.7 11.1L5 9.6L9.7 8.1L11.2 3.4Z"
        fill="currentColor"
        fillOpacity={engaged ? 0.34 : 0.18}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        animate={engaged ? { rotate: 12, scale: 1.07 } : { rotate: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      />
      <motion.path
        d="M18.1 15.1L18.75 17.15L20.8 17.8L18.75 18.45L18.1 20.5L17.45 18.45L15.4 17.8L17.45 17.15L18.1 15.1Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
        animate={engaged ? { scale: 1.15 } : { scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      />
    </svg>
  );
}

export function NotionFeedbackIcon({ engaged }: { engaged: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-[16px] h-[16px] shrink-0 overflow-visible"
    >
      <motion.path
        d="M5.5 4.75H18.5C19.6 4.75 20.5 5.65 20.5 6.75V14.75C20.5 15.85 19.6 16.75 18.5 16.75H10.6L6.4 20.1V16.75H5.5C4.4 16.75 3.5 15.85 3.5 14.75V6.75C3.5 5.65 4.4 4.75 5.5 4.75Z"
        fill="currentColor"
        fillOpacity={engaged ? 0.28 : 0.12}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        animate={engaged ? { y: -0.5 } : { y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      />
      <path
        d="M8 9.25H16M8 12.65H13.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface HeaderMorphActionProps {
  label: string;
  ariaLabel: string;
  title?: string;
  tone?: 'amber' | 'slate';
  href?: string;
  onClick?: () => void;
  className?: string;
  renderIcon: (engaged: boolean) => React.ReactNode;
}

export function HeaderMorphAction({
  label,
  ariaLabel,
  title,
  tone = 'slate',
  href,
  onClick,
  className = '',
  renderIcon
}: HeaderMorphActionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const showLabel = hovered || focused;

  const toneClass =
    tone === 'amber'
      ? 'text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 border-amber-400/35 hover:border-amber-300/60'
      : 'text-slate-300 hover:text-amber-200 bg-slate-800/90 hover:bg-[#C9A84C]/18 border-slate-700 hover:border-[#C9A84C]/55';

  const sharedProps = {
    'aria-label': ariaLabel,
    title: showLabel ? undefined : title || label,
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' && (typeof window === 'undefined' || window.innerWidth >= 640)) {
        setHovered(true);
      }
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') setHovered(false);
    },
    onFocus: () => {
      if (typeof window !== 'undefined' && window.innerWidth >= 640) {
        setFocused(true);
      }
    },
    onBlur: () => setFocused(false),
    className: `h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0 select-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]/70 ${toneClass} ${className}`
  };

  const inner = (
    <>
      <span className="inline-flex items-center justify-center shrink-0 text-[#C9A84C]">
        {renderIcon(showLabel)}
      </span>
      <AnimatePresence initial={false}>
        {showLabel && (
          <motion.span
            key="action-morph-label"
            initial={
              prefersReducedMotion
                ? { width: 'auto', opacity: 1 }
                : { width: 0, opacity: 0, filter: 'blur(3px)' }
            }
            animate={{ width: 'auto', opacity: 1, filter: 'blur(0px)' }}
            exit={
              prefersReducedMotion
                ? { width: 0, opacity: 0 }
                : { width: 0, opacity: 0, filter: 'blur(3px)' }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    width: { type: 'spring', stiffness: 460, damping: 34, mass: 0.8 },
                    opacity: { duration: 0.15, ease: 'easeOut' },
                    filter: { duration: 0.15, ease: 'easeOut' }
                  }
            }
            className="overflow-hidden whitespace-nowrap inline-flex items-center"
          >
            <span className="pl-1.5 pr-0.5 leading-none">{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...sharedProps}>
        {inner}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} {...sharedProps}>
      {inner}
    </button>
  );
}
