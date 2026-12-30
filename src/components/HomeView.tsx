/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AnimatePresence,
  motion,
  animate,
  useMotionValue,
  useTransform,
  useScroll,
  useSpring,
  useReducedMotion,
  type MotionValue,
  type AnimationPlaybackControls
} from 'motion/react';
import BrandMark from './BrandMark';

const CLASSIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT_ONCE = { once: true, amount: 0.14 } as const;

interface FlowShowcaseCardItem {
  title: string;
  badge: string;
  description: string;
  footerLabel?: string;
  icon: string;
  accentText: string;
  accentBg: string;
  onClick?: () => void;
}

function wrapSignedOffset(value: number, span: number): number {
  const half = span / 2;
  return ((((value + half) % span) + span) % span) - half;
}

interface CoverflowCardProps {
  item: FlowShowcaseCardItem;
  index: number;
  total: number;
  trackPosition: MotionValue<number>;
  slotSpan: number;
  cardWidth: number;
  isCompact: boolean;
  isCentered: boolean;
  statusVariant: 'live' | 'upcoming';
  onSelectCard: (index: number) => void;
}

const CoverflowCard: React.FC<CoverflowCardProps> = ({
  item,
  index,
  total,
  trackPosition,
  slotSpan,
  cardWidth,
  isCompact,
  isCentered,
  statusVariant,
  onSelectCard
}) => {
  const loopSpan = total * slotSpan;

  // Continuous signed circular pixel offset from the center focal point
  const offset = useTransform(trackPosition, (pos: number) =>
    wrapSignedOffset(index * slotSpan - pos, loopSpan)
  );

  // Smooth non-linear horizontal fan so flanking cards tuck organically behind center
  const nearX = isCompact ? cardWidth * 0.64 : cardWidth * 0.72;
  const farX = isCompact ? cardWidth * 1.05 : cardWidth * 1.24;
  const edgeX = isCompact ? cardWidth * 1.38 : cardWidth * 1.62;

  const x = useTransform(
    offset,
    [-3 * slotSpan, -2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan, 3 * slotSpan],
    [-edgeX, -farX, -nearX, 0, nearX, farX, edgeX]
  );

  // Classic 3D Coverflow inward tilt toward center
  const rotateY = useTransform(
    offset,
    [-2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan],
    [32, 22, 0, -22, -32]
  );

  // Depth recession scale and subtle vertical lift on the centered card
  const scale = useTransform(
    offset,
    [-3 * slotSpan, -2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan, 3 * slotSpan],
    [0.62, 0.72, 0.83, 1.0, 0.83, 0.72, 0.62]
  );

  const y = useTransform(
    offset,
    [-2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan],
    [24, 14, -4, 14, 24]
  );

  // Fade outer horizon smoothly so loop wraparound stays completely invisible
  const opacity = useTransform(
    offset,
    [-3.15 * slotSpan, -2 * slotSpan, -slotSpan, 0, slotSpan, 2 * slotSpan, 3.15 * slotSpan],
    [0, isCompact ? 0.12 : 0.44, isCompact ? 0.52 : 0.78, 1, isCompact ? 0.52 : 0.78, isCompact ? 0.12 : 0.44, 0]
  );

  // Dynamic stacking order so the card nearest center always sits cleanly on top
  const zIndex = useTransform(offset, (value: number) =>
    Math.max(1, Math.round(1000 - Math.abs(value)))
  );

  // Domain-native rising study tab that glides out above the top rim when centered
  const tabY = useTransform(offset, [-slotSpan * 0.65, 0, slotSpan * 0.65], [14, -30, 14]);
  const tabOpacity = useTransform(offset, [-slotSpan * 0.52, 0, slotSpan * 0.52], [0, 1, 0]);

  const cardNumber = String(index + 1).padStart(2, '0');
  const canLaunch = isCentered && statusVariant === 'live' && typeof item.onClick === 'function';

  return (
    <motion.div
      style={{
        zIndex,
        x,
        y,
        width: cardWidth
      }}
      className="absolute top-1/2 left-1/2 -ml-[calc(var(--cf-w)/2)] -mt-[146px] sm:-mt-[154px] will-change-transform"
    >
      <motion.div
        style={{
          transformPerspective: 920,
          rotateY,
          scale,
          opacity,
          transformStyle: 'preserve-3d'
        }}
        className="relative w-full will-change-transform"
      >
        {/* Rising Frosted Study Index Tab (reveals smoothly when this card reaches center) */}
        <motion.div
          aria-hidden="true"
          style={{ y: tabY, opacity: tabOpacity }}
          className="pa-coverflow-tab pointer-events-none absolute top-0 left-5 right-5 h-9 px-4 rounded-t-xl border border-b-0 flex items-center justify-between text-[11.5px] font-bold tracking-wide"
        >
          <span className={`truncate ${item.accentText}`}>{item.badge}</span>
          <span className="font-mono tabular-nums text-[#94a3b8] shrink-0">
            {cardNumber} / {String(total).padStart(2, '0')}
          </span>
        </motion.div>

        {/* Main 3D Coverflow Study Card */}
        <button
          type="button"
          data-centered={isCentered ? 'true' : 'false'}
          aria-current={isCentered ? 'true' : undefined}
          onClick={() => onSelectCard(index)}
          className={`relative z-10 w-full min-h-[292px] sm:min-h-[308px] pa-flow-card p-6 sm:p-7 rounded-2xl border flex flex-col items-start justify-between text-left group ${
            isCentered && !canLaunch ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
          }`}
        >
          <div className="flex flex-col items-start w-full">
            <div className="w-full flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-11 h-11 rounded-xl shrink-0 ${item.accentBg}`}>
                  <span className="material-symbols-outlined text-[22px]">
                    {item.icon}
                  </span>
                </div>
                <span className={`text-[14px] font-bold tracking-wide truncate ${item.accentText}`}>
                  {item.badge}
                </span>
              </div>
              <span className="font-mono tabular-nums text-xs font-bold text-[#cbd5e1] opacity-85 shrink-0">
                {cardNumber}
              </span>
            </div>

            <h3 className="text-[19px] sm:text-[21px] leading-[1.26] font-extrabold text-[#F8FAFC] tracking-[-0.015em] mb-2.5 group-hover:text-[#ffc174] transition-colors">
              {item.title}
            </h3>

            <p className="text-[15.5px] sm:text-[16.5px] font-medium leading-[1.62] text-[#dce6f4]">
              {item.description}
            </p>
          </div>

          {statusVariant === 'live' ? (
            <div className="w-full mt-6 pt-4 border-t border-slate-300/45 dark:border-white/[0.1] flex items-center justify-between text-[14.5px] font-bold text-[#56e5a9]">
              <span>{item.footerLabel || 'Open in Study Space'}</span>
              <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">
                arrow_forward
              </span>
            </div>
          ) : (
            <div className="w-full mt-6 pt-4 border-t border-slate-300/45 dark:border-white/[0.1] flex items-center justify-between text-[14.5px] font-bold text-[#ffc174]">
              <span>In Development · Coming Soon</span>
              <span className="material-symbols-outlined text-[17px] opacity-85">schedule</span>
            </div>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
};

interface CoverflowCarouselProps {
  items: FlowShowcaseCardItem[];
  prefersReducedMotion: boolean;
  ariaLabel: string;
  statusVariant: 'live' | 'upcoming';
  pauseMs?: number;
  initialIndex?: number;
}

function CoverflowCarousel({
  items,
  prefersReducedMotion,
  ariaLabel,
  statusVariant,
  pauseMs = 3100,
  initialIndex = 0
}: CoverflowCarouselProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationPlaybackControls | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startPos: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    moved: false
  });

  const [stageWidth, setStageWidth] = useState(1120);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [centeredIndex, setCenteredIndex] = useState(initialIndex % Math.max(1, items.length));

  const isCompact = stageWidth < 640;
  const isMedium = stageWidth >= 640 && stageWidth < 1024;
  const cardWidth = isCompact ? Math.min(300, Math.max(255, stageWidth - 48)) : isMedium ? 360 : 400;
  const slotSpan = isCompact ? 260 : isMedium ? 310 : 350;
  const slotSpanRef = useRef(slotSpan);
  const prevSlotSpanRef = useRef(slotSpan);

  const trackPosition = useMotionValue(initialIndex * slotSpan);

  // Preserve the currently centered slot cleanly across viewport resizes
  useEffect(() => {
    const prevSpan = prevSlotSpanRef.current;
    if (prevSpan !== slotSpan) {
      const currentSlot = trackPosition.get() / prevSpan;
      animRef.current?.stop();
      trackPosition.set(currentSlot * slotSpan);
      prevSlotSpanRef.current = slotSpan;
    }
    slotSpanRef.current = slotSpan;
  }, [slotSpan, trackPosition]);

  // Measure container width responsively
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateWidth = () => setStageWidth(el.clientWidth || 1120);
    updateWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Only auto-advance while visible in the viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setIsInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep centeredIndex synced with continuous trackPosition
  useEffect(() => {
    const unsubscribe = trackPosition.on('change', (latest) => {
      const n = items.length;
      if (n <= 0) return;
      const rawIdx = Math.round(latest / slotSpanRef.current);
      const modIdx = ((rawIdx % n) + n) % n;
      setCenteredIndex((prev) => (prev === modIdx ? prev : modIdx));
    });
    return () => unsubscribe();
  }, [trackPosition, items.length]);

  const animateToSlot = useCallback(
    (targetSlot: number, duration = 0.78) => {
      animRef.current?.stop();
      const targetPos = targetSlot * slotSpanRef.current;
      if (prefersReducedMotion) {
        trackPosition.set(targetPos);
        return;
      }
      animRef.current = animate(trackPosition, targetPos, {
        duration,
        ease: CLASSIC_EASE
      });
    },
    [prefersReducedMotion, trackPosition]
  );

  // Smooth infinite auto-cycle with a readable pause on each centered card
  useEffect(() => {
    if (prefersReducedMotion || isPaused || !isInView || items.length <= 1) return;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (dragStateRef.current.active) return;
      const currentSlot = Math.round(trackPosition.get() / slotSpanRef.current);
      animateToSlot(currentSlot + 1, 0.84);
    }, pauseMs);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, isInView, items.length, pauseMs, trackPosition, animateToSlot]);

  useEffect(() => {
    return () => {
      animRef.current?.stop();
    };
  }, []);

  const handleSelectCard = useCallback(
    (clickedIdx: number) => {
      if (dragStateRef.current.moved) return;
      const n = items.length;
      const currentSlot = Math.round(trackPosition.get() / slotSpanRef.current);
      const currentMod = ((currentSlot % n) + n) % n;

      if (clickedIdx === currentMod) {
        const targetItem = items[clickedIdx];
        if (statusVariant === 'live' && targetItem?.onClick) {
          targetItem.onClick();
        }
        return;
      }

      // Compute shortest signed slot delta so clicking left or right fans naturally in that direction
      let delta = clickedIdx - currentMod;
      if (delta > n / 2) delta -= n;
      if (delta < -n / 2) delta += n;
      animateToSlot(currentSlot + delta, 0.68);
    },
    [items, statusVariant, trackPosition, animateToSlot]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    animRef.current?.stop();
    setIsPaused(true);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startPos: trackPosition.get(),
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      moved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable on this input device
      }
    }
    const now = performance.now();
    const dt = Math.max(8, now - drag.lastTime);
    drag.velocityX = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastTime = now;
    trackPosition.set(drag.startPos - dx * 1.15);
  };

  const finishDrag = () => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    drag.active = false;
    if (drag.moved) {
      const projected = trackPosition.get() - drag.velocityX * 160;
      const targetSlot = Math.round(projected / slotSpanRef.current);
      animateToSlot(targetSlot, 0.62);
      // Reset moved flag after click phase so genuine drags do not accidentally launch a card
      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 60);
    }
    setIsPaused(false);
  };

  return (
    <div
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        finishDrag();
        setIsPaused(false);
      }}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          animateToSlot(Math.round(trackPosition.get() / slotSpanRef.current) + 1, 0.66);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          animateToSlot(Math.round(trackPosition.get() / slotSpanRef.current) - 1, 0.66);
        }
      }}
      style={{ '--cf-w': `${cardWidth}px` } as React.CSSProperties}
      className="pa-coverflow-mask relative w-full h-[388px] sm:h-[408px] pt-8 select-none cursor-grab active:cursor-grabbing"
    >
      {items.map((item, idx) => (
        <CoverflowCard
          key={item.title}
          item={item}
          index={idx}
          total={items.length}
          trackPosition={trackPosition}
          slotSpan={slotSpan}
          cardWidth={cardWidth}
          isCompact={isCompact}
          isCentered={centeredIndex === idx}
          statusVariant={statusVariant}
          onSelectCard={handleSelectCard}
        />
      ))}
    </div>
  );
}

export type AppViewId =
  | 'home'
  | 'dashboard'
  | 'subjects'
  | 'tasks'
  | 'revision'
  | 'pastpapers'
  | 'practice'
  | 'wellbeing'
  | 'profile'
  | 'peers'
  | 'pomodora'
  | 'references';

export type SpomLaunchHandler = (
  targetTab?: 'dashboard' | 'revision' | 'practice' | 'mock' | 'sandbox',
  targetSubject?: 'setA' | 'setB',
  options?: {
    revisionView?: 'study' | 'flashcards' | 'frameworks';
    practiceView?: 'cases' | 'general' | 'saved';
  }
) => void;

interface HomeViewProps {
  onNavigate: (view: AppViewId) => void;
  onLaunchSpom?: SpomLaunchHandler;
  onSelectSpomCurriculum?: (subject: 'setA' | 'setB') => void;
  spomMidSections?: React.ReactNode;
  skipIntro?: boolean;
  userName?: string | null;
  onOpenSearch?: () => void;
  onTriggerSignIn?: () => void;
  onTriggerSignOut?: () => void;
  isSigningOut?: boolean;
  darkMode?: boolean;
  onToggleDarkMode?: (event?: React.MouseEvent<HTMLElement>) => void;
}

export function resetWelcomeIntroForReplay(): void {
  // No-op: intro animation triggers post-auth instead of on initial landing page entry.
}

export default function HomeView({
  onNavigate,
  onLaunchSpom,
  onSelectSpomCurriculum,
  spomMidSections,
  darkMode = true,
  onToggleDarkMode
}: HomeViewProps) {
  const [founderImgLoaded, setFounderImgLoaded] = useState(false);
  const [founderImgFailed, setFounderImgFailed] = useState(false);
  const [activePrepStep, setActivePrepStep] = useState<number>(0);
  const [hoveredPrepStep, setHoveredPrepStep] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Gentle sequential step highlight across the 4 steps in "How You Prepare Here"
  useEffect(() => {
    if (prefersReducedMotion || hoveredPrepStep !== null) return;
    const timer = window.setInterval(() => {
      setActivePrepStep((prev) => (prev + 1) % 4);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, hoveredPrepStep]);

  const highlightedPrepStep = hoveredPrepStep ?? activePrepStep;
  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001
  });

  const launchSpom: SpomLaunchHandler = (tab = 'dashboard', subject, options) => {
    if (onLaunchSpom) {
      onLaunchSpom(tab, subject, options);
    } else {
      onNavigate('dashboard');
    }
  };

  const jumpToSpomSyllabus = (subject: 'setA' | 'setB') => {
    if (onSelectSpomCurriculum) {
      onSelectSpomCurriculum(subject);
    } else {
      document.getElementById('spom-curriculum')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isRevealPhase = true;

  const liveSpomWorkbenches: FlowShowcaseCardItem[] = [
    {
      title: 'Case Scenarios & Chapter MCQs',
      badge: '80+ Cases · 800+ MCQs',
      description:
        'Solve multi-question case scenarios and chapter MCQs with clear explanations and common exam-mistake notes.',
      footerLabel: 'Practise Questions',
      icon: 'quiz',
      accentText: darkMode ? 'text-[#f59e0b]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
    },
    {
      title: 'Chapter Summary Notes',
      badge: '24 Chapters',
      description:
        'Read short, to-the-point chapter summaries along with statutory time-limit and penalty tables for quick revision.',
      footerLabel: 'Read Notes',
      icon: 'menu_book',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
    },
    {
      title: 'Timed Mock Tests',
      badge: 'CBT Exam Format',
      description:
        'Sit for a timed mock exam with a live question palette, review flags, and a chapter-wise score breakdown at the end.',
      footerLabel: 'Start Mock Test',
      icon: 'timer',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky',
      onClick: () => launchSpom('mock')
    },
    {
      title: 'Revision Flashcards',
      badge: '220+ Cards',
      description:
        'Flip cards to recall section numbers, limits, and costing formulas, and mark each card as known or needs review.',
      footerLabel: 'Flip Flashcards',
      icon: 'style',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-[#064e3b]',
      accentBg: 'pa-tile pa-tile-emerald',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'flashcards' })
    },
    {
      title: 'Formula & Limit Calculators',
      badge: '9 Calculators',
      description:
        'Adjust numbers to see how costing formulas behave or verify Companies Act, SEBI, and IBC statutory threshold rules.',
      footerLabel: 'Try Calculators',
      icon: 'calculate',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky',
      onClick: () => launchSpom('sandbox')
    },
    {
      title: 'Chapter Progress Tracker',
      badge: 'Accuracy View',
      description:
        'See how many questions you have solved, where your accuracy drops, and which chapters are still pending revision.',
      footerLabel: 'Check Progress',
      icon: 'insights',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-[#064e3b]',
      accentBg: 'pa-tile pa-tile-emerald',
      onClick: () => launchSpom('dashboard')
    },
    {
      title: 'Bookmarked Questions & Notepad',
      badge: 'Quick Review',
      description:
        'Save tough questions to revisit the night before your exam and keep rough notes right alongside your reading.',
      footerLabel: 'View Saved Questions',
      icon: 'bookmarks',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'saved' })
    },
    {
      title: 'Printable A4 PDF Notes',
      badge: 'Offline Study',
      description:
        'Download clean A4 PDFs of chapter summaries, formula sheets, and case scenarios whenever you prefer reading offline.',
      footerLabel: 'Download PDFs',
      icon: 'picture_as_pdf',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-[#064e3b]',
      accentBg: 'pa-tile pa-tile-emerald',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
    }
  ];

  const upcomingCaCmaModules: FlowShowcaseCardItem[] = [
    {
      title: 'Study Timer',
      badge: 'Daily Log',
      description:
        'Log actual study hours while watching classes or solving problems without switching tabs.',
      icon: 'timelapse',
      accentText: darkMode ? 'text-[#f59e0b]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber'
    },
    {
      title: 'Daily Study & 1.5-Day Planner',
      badge: 'Exam Schedule',
      description:
        'Break your syllabus into realistic daily targets and build a clear 1.5-day plan before each paper.',
      icon: 'calendar_today',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber'
    },
    {
      title: 'R1 to R3 Revision Log',
      badge: '3 Revisions',
      description:
        'Mark each chapter from first reading through three full revisions so nothing slips before exams.',
      icon: 'insights',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-[#064e3b]',
      accentBg: 'pa-tile pa-tile-emerald'
    },
    {
      title: 'Summary Notes & Lecture Links',
      badge: 'Chapter Notes',
      description:
        'Keep short statutory notes and your go-to faculty revision video links together chapter by chapter.',
      icon: 'menu_book',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-[#7c2d08]',
      accentBg: 'pa-tile pa-tile-amber'
    },
    {
      title: 'Past Papers, RTPs & MTPs',
      badge: 'By Chapter',
      description:
        'Practise past exam questions, RTPs, and MTPs sorted by chapter, and star tough ones for final review.',
      icon: 'library_books',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky'
    },
    {
      title: 'Timed Writing & MCQ Practice',
      badge: 'Speed Practice',
      description:
        'Practise MCQs, case scenarios, and timed descriptive questions to improve your exam speed.',
      icon: 'history_edu',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky'
    },
    {
      title: 'Quick Section & Standard Lookup',
      badge: 'Fast Search',
      description:
        'Find any Accounting Standard, Auditing Standard, tax section, or chapter in seconds.',
      icon: 'search',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-[#075985]',
      accentBg: 'pa-tile pa-tile-sky'
    },
    {
      title: 'Break Timer & Study Group',
      badge: 'Steady Routine',
      description:
        'Take timed breaks, track rest during long study months, and stay accountable with peers.',
      icon: 'self_improvement',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-[#064e3b]',
      accentBg: 'pa-tile pa-tile-emerald'
    }
  ];

  return (
    <div
      className={`relative flex flex-col w-full font-sans antialiased selection:bg-[#f59e0b] selection:text-[#472a00] overflow-x-clip app-min-dvh bg-transparent ${
        darkMode ? 'text-[#e2e8f0]' : 'text-[#04152b]'
      }`}
    >
      {/* Unified Continuous Full-Page Glass Ambient Halos — Identical Vibrant Goldish-Orange Blush in Light Mode, Original Multi-Tone in Dark Mode */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="pa-ambient-glow absolute -top-28 left-[4%] w-[46rem] h-[30rem] rounded-full bg-transparent dark:bg-[#2563eb]/[0.22] blur-3xl" />
        <div className="pa-ambient-glow absolute -top-16 right-[0%] w-[54rem] h-[38rem] rounded-full bg-[#ff8a14]/[0.34] dark:bg-[#d99e38]/[0.18] blur-3xl" />
        <div className="pa-ambient-glow absolute top-[48%] -left-16 w-[44rem] h-[30rem] rounded-full bg-[#ffa229]/[0.24] dark:bg-[#0284c7]/[0.15] blur-3xl" />
        <div className="pa-ambient-glow absolute bottom-4 right-[8%] w-[44rem] h-[28rem] rounded-full bg-transparent dark:bg-[#4f46e5]/[0.18] blur-3xl" />
      </div>

      {/* Classic Top Reading / Scroll Progress Hairline */}
      {!prefersReducedMotion && (
        <motion.div
          style={{ scaleX: smoothScrollProgress }}
          className="fixed top-0 left-0 right-0 h-[2.5px] z-[110] origin-left bg-gradient-to-r from-[#f59e0b] via-[#ffc174] to-[#56e5a9] pointer-events-none"
        />
      )}

      {/* Top BrandMark Showcase + Theme Switcher */}
      <div className="relative z-[100] w-full pt-[max(1.25rem,env(safe-area-inset-top,0px))] sm:pt-7 pb-2 sm:pb-3 px-4 sm:px-10 lg:px-14 xl:px-20 flex flex-col items-center justify-center bg-transparent">
        <div className="w-full max-w-7xl mx-auto relative flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <div className="flex flex-col items-center justify-center">
            <div
              className="flex items-center justify-center max-w-full"
              title="practACE Home"
            >
              <BrandMark
                showIcon
                showTagline
                align="center"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                svgClassName="max-w-[90vw] h-14 sm:h-16 md:h-20"
              />
            </div>
          </div>

          <div
            className={`sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 flex items-center justify-center gap-2 max-w-full transition-all duration-500 ${
              isRevealPhase
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
          >
            {onToggleDarkMode && (
              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDarkMode(e);
                }}
                className="pa-glass-pill h-11 px-4 rounded-xl border text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 text-slate-900 dark:text-[#F8FAFC]"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={darkMode ? 'light' : 'dark'}
                    initial={prefersReducedMotion ? false : { rotate: -35, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { rotate: 35, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.18, ease: CLASSIC_EASE }}
                    className="material-symbols-outlined text-[18px] text-[#7c2d08] dark:text-[#f59e0b]"
                  >
                    {darkMode ? 'light_mode' : 'dark_mode'}
                  </motion.span>
                </AnimatePresence>
                <span className="hidden md:inline">{darkMode ? 'Light' : 'Dark'}</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div
        className={`flex flex-col w-full transition-all duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isRevealPhase
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-8 pointer-events-none select-none'
        }`}
      >
        {/* =====================================================================
            MAIN FOCUS ON TOP: PUBLISHED & LIVE CA FINAL SPOM SET A & SET B SUITE
            ===================================================================== */}

        {/* TOP SECTION 1: Commanding Centered Editorial Hero + 2x2 Workflow Block */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 pt-5 sm:pt-8 pb-12 sm:pb-16">
          <div className="max-w-6xl mx-auto flex flex-col items-center gap-9 sm:gap-11">
            {/* 1A. FULL-WIDTH CENTERED HERO HEADER + PRIMARY CTA BELOW TEXT */}
            <div className="w-full flex flex-col items-center text-center gap-4 sm:gap-5">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.52, delay: 0.04, ease: CLASSIC_EASE }}
                className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[14px] sm:text-[15px] font-bold tracking-wide max-w-full"
              >
                <span className="text-[#56e5a9]">
                  Now Open · CA Final SPOM Set A &amp; Set B
                </span>
                <span className="hidden sm:inline text-[#5c3d1e] dark:text-white/35" aria-hidden="true">/</span>
                <span className="text-[#ffc174]">Chapter Notes · Case MCQs · Mock Tests</span>
              </motion.p>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                transition={{ duration: 0.6, delay: 0.1, ease: CLASSIC_EASE }}
                className="w-full max-w-5xl mx-auto text-balance text-[30px] leading-[1.14] min-[390px]:text-[34px] sm:text-[44px] lg:text-[52px] lg:leading-[1.1] font-extrabold tracking-[-0.03em]"
              >
                <span className="pa-hero-headline-text sm:block">Revise notes, solve case MCQs, and</span>{' '}
                <span className="pa-hero-headline-text sm:block">take timed mocks in one study space.</span>
                <span className="pa-hero-accent-text block mt-2">
                  Built for CA Final SPOM Set A &amp; Set B.
                </span>
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.58, delay: 0.16, ease: CLASSIC_EASE }}
                className="text-[16.5px] sm:text-[18px] font-medium leading-[1.68] text-[#dce6f4] max-w-[1000px] mx-auto text-balance"
              >
                Read concise <strong className="text-[#F8FAFC] font-bold">chapter summaries</strong>, practise exam-style <strong className="text-[#F8FAFC] font-bold">case scenarios and MCQs</strong>, verify statutory limits{' '}
                <br className="hidden lg:inline" />
                and costing formulas with <strong className="text-[#F8FAFC] font-bold">calculators and flashcards</strong>, and sit for <strong className="text-[#F8FAFC] font-bold whitespace-nowrap">timed mock exams.</strong>
              </motion.p>

              {/* Centered Primary CTA directly below the hero text */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.54, delay: 0.22, ease: CLASSIC_EASE }}
                className="flex flex-col items-center gap-3.5 pt-2 w-full"
              >
                <motion.button
                  type="button"
                  onClick={() => launchSpom('dashboard')}
                  animate={{
                    backgroundColor: '#E0A33A',
                    color: '#04152B'
                  }}
                  whileHover={{
                    scale: 1.018,
                    backgroundColor: '#C98E27',
                    color: '#04152B'
                  }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  className="pa-amber-btn w-full sm:w-auto sm:min-w-[270px] h-[54px] px-9 rounded-xl text-[16px] sm:text-[16.5px] font-extrabold flex items-center justify-center gap-2.5 group cursor-pointer whitespace-nowrap"
                >
                  <span>Enter Study Space</span>
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </motion.button>

                <p className="text-[15px] sm:text-[16px] font-medium leading-[1.64] text-[#dce6f4] max-w-3xl mx-auto text-balance">
                  Opens your CA Final SPOM Dashboard — browse Set A &amp; Set B notes, flashcards, and calculators right away, or sign in inside for full MCQ practice &amp; timed mock tests.
                </p>
              </motion.div>
            </div>

            {/* 1B. HOW YOU PREPARE HERE — CLEAN 2x2 WORKFLOW BLOCK WITH ICONS */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.58, delay: 0.26, ease: CLASSIC_EASE }}
              className="w-full max-w-5xl mx-auto"
            >
              <div
                onMouseLeave={() => setHoveredPrepStep(null)}
                className="w-full pa-glass-panel rounded-2xl border p-5 sm:p-7 flex flex-col gap-5"
              >
                <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-300/45 dark:border-white/12">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-[21px] text-[#ffc174]">
                      route
                    </span>
                    <span className="text-[16.5px] sm:text-[17.5px] font-extrabold text-[#F8FAFC] tracking-[-0.01em]">
                      How You Prepare Here
                    </span>
                  </div>
                  <span className="text-[13.5px] sm:text-[14px] font-bold text-[#56e5a9] shrink-0">
                    4-Step Workflow
                  </span>
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {[
                    {
                      title: 'Read Notes',
                      sub: 'Chapter summaries & statutory limit charts',
                      tag: 'Notes',
                      icon: 'menu_book',
                      tileClass: 'pa-tile pa-tile-amber',
                      tagColor: 'text-[#ffc174]',
                      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
                    },
                    {
                      title: 'Solve MCQs',
                      sub: 'Case scenarios & chapter MCQs with explanations',
                      tag: '800+ MCQs',
                      icon: 'quiz',
                      tileClass: 'pa-tile pa-tile-emerald',
                      tagColor: 'text-[#56e5a9]',
                      onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
                    },
                    {
                      title: 'Take Mocks',
                      sub: '25-min timed CBT mocks & flashcards',
                      tag: 'Mock Test',
                      icon: 'timer',
                      tileClass: 'pa-tile pa-tile-sky',
                      tagColor: 'text-[#7bd0ff]',
                      onClick: () => launchSpom('mock')
                    },
                    {
                      title: 'Track & Export',
                      sub: 'Pending chapter log & printable A4 PDFs',
                      tag: 'Cloud Sync',
                      icon: 'picture_as_pdf',
                      tileClass: 'pa-tile pa-tile-amber',
                      tagColor: 'text-[#ffc174]',
                      onClick: () => launchSpom('dashboard')
                    }
                  ].map((step, idx) => {
                    const isStepActive = !prefersReducedMotion && highlightedPrepStep === idx;
                    return (
                      <li key={step.title} className="flex">
                        <motion.button
                          type="button"
                          data-active={isStepActive ? 'true' : 'false'}
                          whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                          onClick={step.onClick}
                          onMouseEnter={() => setHoveredPrepStep(idx)}
                          className="pa-prep-cell relative overflow-hidden w-full p-4.5 sm:p-5 rounded-xl border flex items-start gap-4 text-left transition-colors duration-200 cursor-pointer group"
                        >
                          {isStepActive && (
                            <motion.span
                              layoutId="prep-active-indicator"
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0 }
                                  : { type: 'spring', stiffness: 380, damping: 32 }
                              }
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-2.5 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-[#E0A33A] via-[#f59e0b] to-[#d97706]"
                            />
                          )}
                          <div className={`w-12 h-12 rounded-xl shrink-0 ${step.tileClass}`}>
                            <span className="material-symbols-outlined text-[22px]">
                              {step.icon}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[16.5px] font-extrabold text-[#F8FAFC] leading-snug truncate group-hover:text-[#ffc174] transition-colors">
                                {step.title}
                              </span>
                              <span className={`text-[13px] font-bold shrink-0 whitespace-nowrap ${step.tagColor}`}>
                                {step.tag}
                              </span>
                            </div>

                            <p className="text-[15px] sm:text-[15.5px] font-medium text-[#dce6f4] leading-[1.58]">
                              {step.sub}
                            </p>
                          </div>
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </motion.div>

            {/* 1C. ALIGNED 3-COLUMN STUDY HIGHLIGHTS STRIP */}
            <div className="w-full max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 border-t border-slate-300/50 dark:border-white/12 pt-6 gap-6 sm:gap-0 sm:divide-x divide-slate-300/50 dark:divide-white/12">
              {[
                {
                  title: 'Chapter Summary Notes',
                  sub: 'Key sections, formulas & statutory limits',
                  icon: 'auto_stories',
                  iconColor: 'text-[#ffc174]'
                },
                {
                  title: 'Case Scenarios & MCQs',
                  sub: '80+ case studies & 800+ exam-style MCQs',
                  icon: 'fact_check',
                  iconColor: 'text-[#56e5a9]'
                },
                {
                  title: 'Timed Mocks & Cards',
                  sub: '25-min CBT mock & 220+ revision flashcards',
                  icon: 'style',
                  iconColor: 'text-[#7bd0ff]'
                }
              ].map((pillar, idx) => (
                <motion.div
                  key={pillar.title}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  transition={{ duration: 0.48, delay: 0.3 + idx * 0.05, ease: CLASSIC_EASE }}
                  className={`flex items-start gap-3 text-left ${idx === 0 ? 'sm:pr-7' : idx === 1 ? 'sm:px-7' : 'sm:pl-7'}`}
                >
                  <span className={`material-symbols-outlined text-[22px] mt-0.5 shrink-0 ${pillar.iconColor}`}>
                    {pillar.icon}
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-[16px] font-extrabold text-[#F8FAFC] leading-snug">
                      {pillar.title}
                    </span>
                    <span className="text-[15px] font-medium text-[#dce6f4] leading-[1.58]">
                      {pillar.sub}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* TOP SECTION 2: What You Get Inside the Study Space — Continuous Running-Flow Showcase */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-12 sm:py-16 bg-transparent" id="features-grid">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.58, ease: CLASSIC_EASE }}
              className="flex flex-col text-left mb-8 sm:mb-10 gap-2.5 max-w-3xl"
            >
              <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#56e5a9]">
                Available Now for CA Final SPOM
              </p>
              <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.14] font-extrabold text-[#F8FAFC] tracking-[-0.025em] text-balance">
                What You Get Inside the Study Space
              </h2>
              <p className="text-[16.5px] sm:text-[18px] font-medium leading-[1.66] text-[#dce6f4]">
                Every essential tool to revise chapters quickly, practise exam-grade case scenarios, and track exactly what remains before your exam. Hover any card to pause, or click to jump straight in.
              </p>
            </motion.div>

            <CoverflowCarousel
              ariaLabel="What You Get Inside the Study Space"
              prefersReducedMotion={Boolean(prefersReducedMotion)}
              statusVariant="live"
              pauseMs={3100}
              items={liveSpomWorkbenches}
            />
          </div>
        </section>

        {/* TOP SECTION 3: Active SPOM Subject Tracks — Purposeful Clickable Tactile Glass Cards */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-10 sm:py-12 bg-transparent">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.58, ease: CLASSIC_EASE }}
            className="max-w-7xl mx-auto space-y-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#56e5a9] block">
                  Subjects Available Right Now
                </span>
                <h2 className="text-[24px] sm:text-[30px] font-extrabold text-[#F8FAFC] tracking-[-0.02em] leading-tight">
                  Choose Your Paper or Exam Simulator
                </h2>
              </div>
              <span className="text-[15px] font-semibold text-[#dce6f4]">
                Free for students · Progress syncs across phone and laptop
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {[
                {
                  meta: 'Live · 14 Chapters',
                  metaColor: 'text-[#7bd0ff]',
                  title: 'SPOM Set A · Corporate & Economic Laws',
                  detail:
                    'Directors, Board Powers, SEBI, FEMA, FCRA, and IBC, plus 4 statutory limit calculators.',
                  cta: 'Explore Set A Syllabus',
                  onClick: () => jumpToSpomSyllabus('setA')
                },
                {
                  meta: 'Live · 10 Modules',
                  metaColor: 'text-[#ffc174]',
                  title: 'SPOM Set B · Strategic Cost & Performance Mgmt.',
                  detail:
                    'Lean Systems, Cost of Quality, Target Costing, Relevant Costing, Transfer Pricing, and Balanced Scorecard.',
                  cta: 'Explore Set B Syllabus',
                  onClick: () => jumpToSpomSyllabus('setB')
                },
                {
                  meta: 'Live · CBT Exam Mode',
                  metaColor: 'text-[#56e5a9]',
                  title: 'Timed Mock Test & 9 Calculators',
                  detail:
                    '25-minute CBT-style mock test with a question palette and review flags, plus interactive calculators.',
                  cta: 'Launch Mock Arena',
                  onClick: () => launchSpom('mock')
                }
              ].map((track) => (
                <motion.button
                  key={track.title}
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                  onClick={track.onClick}
                  className="pa-glass-panel rounded-2xl border p-6 sm:p-7 flex flex-col items-start justify-between text-left gap-4 cursor-pointer group transition-colors hover:border-amber-500/45 dark:hover:border-amber-400/45"
                >
                  <div className="space-y-2.5">
                    <span className={`text-[13.5px] font-bold tracking-wide block ${track.metaColor}`}>
                      {track.meta}
                    </span>
                    <span className="text-[18.5px] sm:text-[20px] font-extrabold text-[#F8FAFC] group-hover:text-[#ffc174] transition-colors leading-snug block">
                      {track.title}
                    </span>
                    <span className="text-[15.5px] sm:text-[16px] font-medium text-[#dce6f4] leading-[1.64] block">
                      {track.detail}
                    </span>
                  </div>
                  <div className="w-full pt-4 border-t border-slate-300/45 dark:border-white/[0.1] flex items-center justify-between text-[14.5px] font-bold text-[#F8FAFC] group-hover:text-[#ffc174] transition-colors">
                    <span>{track.cta}</span>
                    <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </section>

        {/* TOP SECTION 4 & 5: Live Dual-Subject SPOM Curriculum + Student Sign-In Portal */}
        {spomMidSections}

        {/* =====================================================================
            RELEASING SOON — COHESIVE ROADMAP & RUNNING-FLOW UPCOMING TOOLS
            ===================================================================== */}
        <section
          id="ca-cma-releasing-soon"
          className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 pt-12 pb-16"
        >
          <div className="max-w-7xl mx-auto space-y-16">
            {/* Roadmap Intro + Unified 3-Stream Frosted Band */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: CLASSIC_EASE }}
              className="flex flex-col gap-7"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-2.5 max-w-3xl">
                  <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#ffc174]">
                    Coming Soon · Full CA (ICAI) &amp; CMA (ICMAI) Study Space
                  </p>
                  <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-extrabold text-[#F8FAFC] tracking-[-0.025em] leading-[1.14] text-balance">
                    Next Up: Full CA &amp; CMA Course Preparation
                  </h2>
                  <p className="text-[16.5px] sm:text-[18px] font-medium leading-[1.68] text-[#dce6f4]">
                    <strong className="text-[#F8FAFC] font-bold">CA Final SPOM Set A and Set B</strong> are ready to use above. Next, we are adding daily study schedules, a lecture study timer, R1 to R3 revision logs, past papers, and 1.5-day exam plans for <strong className="text-[#ffc174] font-bold">CA and CMA Foundation, Intermediate, and Final</strong>.
                  </p>
                </div>

                <p className="text-[14.5px] font-bold text-[#cbd5e1] shrink-0">
                  Foundation · Intermediate · Final · 8 Study Tools
                </p>
              </div>

              {/* Unified Frosted Roadmap Band — 3 Streams inside one calm architectural panel */}
              <div className="pa-glass-panel rounded-3xl border p-6 sm:p-8 lg:p-9 grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-0 sm:divide-x divide-slate-300/45 dark:divide-white/12">
                {[
                  {
                    level: 'Level 01 · Coming Soon',
                    title: 'CA / CMA Foundation',
                    detail:
                      'Accounting, business laws, quantitative aptitude, and economics for Foundation students.'
                  },
                  {
                    level: 'Level 02 · Coming Soon',
                    title: 'CA / CMA Intermediate',
                    detail:
                      'Group I and Group II papers for CA Intermediate and CMA Intermediate.'
                  },
                  {
                    level: 'Level 03 · Coming Soon',
                    title: 'CA / CMA Final',
                    detail:
                      'Both groups of CA Final and CMA Final papers.'
                  }
                ].map((stream, idx) => (
                  <div
                    key={stream.title}
                    className={`flex flex-col items-start text-left gap-2 ${
                      idx === 0 ? 'sm:pr-8' : idx === 1 ? 'sm:px-8' : 'sm:pl-8'
                    }`}
                  >
                    <span className="text-[13.5px] font-mono font-bold text-[#ffc174]">
                      {stream.level}
                    </span>
                    <span className="text-[18.5px] sm:text-[20px] font-extrabold text-[#F8FAFC] leading-snug">
                      {stream.title}
                    </span>
                    <span className="text-[15.5px] sm:text-[16px] font-medium text-[#dce6f4] leading-[1.64]">
                      {stream.detail}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Upcoming CA & CMA Core Preparation Modules — Matching Running-Flow Showcase */}
            <div>
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.58, ease: CLASSIC_EASE }}
                className="flex flex-col text-left mb-8 gap-2.5 max-w-3xl"
              >
                <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#ffc174]">
                  In Progress · Coming Soon
                </p>
                <h3 className="text-[28px] sm:text-[36px] leading-[1.15] font-extrabold text-[#F8FAFC] tracking-[-0.025em] text-balance">
                  Tools Being Built for Full CA &amp; CMA Papers
                </h3>
                <p className="text-[16.5px] sm:text-[18px] font-medium leading-[1.66] text-[#dce6f4]">
                  Eight practical tools designed to replace scattered Excel trackers and keep your daily study organized across every revision round.
                </p>
              </motion.div>

              <CoverflowCarousel
                ariaLabel="Tools Being Built for Full CA and CMA Papers"
                prefersReducedMotion={Boolean(prefersReducedMotion)}
                statusVariant="upcoming"
                pauseMs={3400}
                initialIndex={1}
                items={upcomingCaCmaModules}
              />
            </div>

            {/* Upcoming 3-Phase CA & CMA Preparation Lifecycle — 3 Grounded Frosted Glass Columns */}
            <motion.div
              id="preparation-phases"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: CLASSIC_EASE }}
              className="text-left"
            >
              <div className="space-y-2 mb-8 max-w-3xl">
                <p className="text-[14px] sm:text-[15px] font-bold tracking-wide text-[#f59e0b]">
                  How Full-Course Prep Will Work · Coming Soon
                </p>
                <h3 className="text-[28px] sm:text-[36px] leading-[1.15] font-extrabold text-[#F8FAFC] tracking-[-0.025em] text-balance">
                  From First Class to the Last 1.5 Days
                </h3>
                <p className="text-[16.5px] sm:text-[18px] font-medium leading-[1.66] text-[#dce6f4]">
                  Built around the three real stages every CA and CMA student navigates before exam day.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {[
                  {
                    num: '01',
                    phase: 'First Reading',
                    title: 'Finishing Classes & Notes',
                    desc: 'Cover lectures and concepts at a steady pace with daily chapter targets and organized notes.',
                    accent: 'text-[#f59e0b]',
                    points: [
                      'Study timer alongside classes',
                      'Chapter notes & video links in one place'
                    ]
                  },
                  {
                    num: '02',
                    phase: 'R1 to R3 Revisions',
                    title: 'Multiple Revisions & Past Papers',
                    desc: 'Build confidence across three revision rounds with past papers, RTPs, and bookmarked questions.',
                    accent: 'text-[#7bd0ff]',
                    points: [
                      'Chapter-wise R1, R2, and R3 checklist',
                      'Starred questions saved for quick review'
                    ]
                  },
                  {
                    num: '03',
                    phase: 'Last 1.5 Days',
                    title: 'Before-Exam Revision Plan',
                    desc: 'Walk into every paper with an hour-by-hour chapter plan for the 36 hours between exams.',
                    accent: 'text-[#56e5a9]',
                    points: [
                      'Hour-by-hour 1.5-day chapter slots',
                      'Built-in short break & sleep reminders'
                    ]
                  }
                ].map((stage) => (
                  <div
                    key={stage.num}
                    className="pa-glass-panel rounded-2xl border p-6 sm:p-7 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-baseline gap-2.5">
                        <span className={`font-mono tabular-nums text-2xl font-extrabold ${stage.accent}`}>
                          {stage.num}
                        </span>
                        <span className={`text-[14px] font-bold tracking-wide ${stage.accent}`}>
                          {stage.phase}
                        </span>
                      </div>
                      <h4 className="text-[19px] sm:text-[20px] leading-[1.3] font-extrabold text-[#F8FAFC]">
                        {stage.title}
                      </h4>
                      <p className="text-[15.5px] sm:text-[16px] font-medium leading-[1.64] text-[#dce6f4]">
                        {stage.desc}
                      </p>
                    </div>
                    <ul className="pt-4 border-t border-slate-300/45 dark:border-white/[0.1] space-y-2 text-[15px] font-medium text-[#dce6f4] list-disc pl-5">
                      {stage.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Founder's Note — Grounded Editorial Frosted Glass Frame */}
        <section
          id="founder-story"
          className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-10 sm:py-14"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.64, ease: CLASSIC_EASE }}
              className="pa-glass-panel rounded-3xl border p-7 sm:p-10 lg:p-12"
            >
              <div className="grid grid-cols-1 sm:grid-cols-[12rem_minmax(0,1fr)] md:grid-cols-[13.5rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)] gap-7 sm:gap-10 lg:gap-12 items-center">
                {/* Portrait Frame */}
                <div className="flex flex-col items-center sm:items-start">
                  <div
                    className={`relative w-44 h-56 sm:w-48 sm:h-60 lg:w-56 lg:h-68 rounded-2xl border overflow-hidden flex flex-col items-center justify-center shrink-0 ${
                      darkMode
                        ? 'bg-gradient-to-b from-[#122131]/85 to-[#071320]/90 border-white/18 backdrop-blur-xl'
                        : 'bg-gradient-to-b from-[#fff8eb]/95 to-[#ffe9c7]/90 border-amber-800/30 backdrop-blur-xl'
                    }`}
                  >
                    {!founderImgFailed && (
                      <img
                        src={(() => {
                          if (typeof window === 'undefined') return `${import.meta.env.BASE_URL}founder-photo.jpg`;
                          const routeRoots = new Set(['home', 'set-a', 'set-b', 'sitemap', 'security', 'privacy', 'terms', 'disclaimer', 'cookies']);
                          const parts = window.location.pathname.replace(/\/index\.html$/i, '').replace(/\.html$/i, '').split('/').filter(Boolean);
                          const idx = parts.findIndex((p) => routeRoots.has(p.toLowerCase()));
                          const rootPrefix = idx === -1 ? (parts.length ? `/${parts.join('/')}/` : '/') : (idx > 0 ? `/${parts.slice(0, idx).join('/')}/` : '/');
                          return `${rootPrefix}founder-photo.jpg`;
                        })()}
                        alt="Founder of practACE"
                        width={224}
                        height={272}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        referrerPolicy="no-referrer"
                        onLoad={() => setFounderImgLoaded(true)}
                        onError={() => {
                          setFounderImgLoaded(false);
                          setFounderImgFailed(true);
                        }}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                          founderImgLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    )}
                    {!founderImgLoaded && (
                      <div className="p-5 flex flex-col items-center justify-center text-center gap-2.5">
                        <span className="material-symbols-outlined text-[34px] text-[#7c2d08] dark:text-[#f59e0b]">person</span>
                        <div className="space-y-0.5">
                          <span className="text-sm font-bold text-[#F8FAFC] block">
                            Founder Portrait
                          </span>
                          <span className="text-sm font-medium text-[#dce6f4] block">
                            Creator, practACE
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Founder's Word */}
                <div className="flex flex-col space-y-4 text-center sm:text-left min-w-0">
                  <p className="text-[14px] sm:text-[15px] font-bold text-[#f59e0b] tracking-wide">
                    About the Founder
                  </p>

                  <h3 className="text-[24px] sm:text-[28px] lg:text-[32px] leading-[1.2] font-extrabold text-[#F8FAFC] tracking-[-0.02em] text-balance">
                    Built from firsthand experience of preparing for professional exams.
                  </h3>

                  <blockquote className="text-[16.5px] sm:text-[18.5px] font-medium leading-[1.72] text-[#dce6f4] max-w-4xl">
                    &ldquo;During my own exam preparation, I saw how much time and energy gets lost juggling separate spreadsheets, scattered revision videos, and last-minute 1.5-day plans. I built <strong className="text-[#F8FAFC] font-bold">practACE</strong> so fellow students can focus on understanding concepts, revising on time, and practising questions within one calm study space.&rdquo;
                  </blockquote>

                  <div className="pt-2 flex items-center justify-center sm:justify-start">
                    <span className="text-[15px] font-extrabold text-[#F8FAFC]">
                      Founder &amp; Creator, practACE
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}
