/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';
import BrandMark from './BrandMark';

const CLASSIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT_ONCE = { once: true, amount: 0.14 } as const;

interface CarouselFeatureCardItem {
  title: string;
  badge: string;
  description: string;
  icon: string;
  accentText: string;
  accentBg: string;
}

interface FeatureSnapCarouselProps {
  items: CarouselFeatureCardItem[];
  filterKey: string;
  darkMode: boolean;
  prefersReducedMotion: boolean;
  ariaLabel: string;
  statusVariant: 'live' | 'upcoming';
  autoSlideMs?: number;
}

function FeatureSnapCarousel({
  items,
  filterKey,
  darkMode,
  prefersReducedMotion,
  ariaLabel,
  statusVariant,
  autoSlideMs = 3800
}: FeatureSnapCarouselProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const touchHoldTimerRef = useRef<number | null>(null);

  const [activeStop, setActiveStop] = useState(0);
  const [snapCount, setSnapCount] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const metricsRef = useRef({ stepPx: 0, maxScroll: 0, maxStopIdx: 0 });
  const activeStopRef = useRef(0);
  activeStopRef.current = activeStop;

  const measureTrack = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>('[data-carousel-card="true"]');
    if (cards.length <= 1) {
      metricsRef.current = { stepPx: track.clientWidth, maxScroll: 0, maxStopIdx: 0 };
      setSnapCount(1);
      setActiveStop(0);
      return;
    }

    const stepPx = Math.max(1, cards[1].offsetLeft - cards[0].offsetLeft);
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const maxStopIdx = maxScroll <= 4 ? 0 : Math.max(1, Math.round(maxScroll / stepPx));
    metricsRef.current = { stepPx, maxScroll, maxStopIdx };
    setSnapCount(maxStopIdx + 1);

    const nextStop =
      maxStopIdx === 0
        ? 0
        : track.scrollLeft >= maxScroll - 6
          ? maxStopIdx
          : Math.min(maxStopIdx, Math.max(0, Math.round(track.scrollLeft / stepPx)));
    setActiveStop(nextStop);
  }, []);

  const scrollToStop = useCallback(
    (targetIdx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const { stepPx, maxScroll, maxStopIdx } = metricsRef.current;
      if (maxStopIdx <= 0) return;

      const wrappedIdx =
        targetIdx < 0 ? maxStopIdx : targetIdx > maxStopIdx ? 0 : targetIdx;
      const left =
        wrappedIdx === 0
          ? 0
          : wrappedIdx >= maxStopIdx
            ? maxScroll
            : Math.min(maxScroll, wrappedIdx * stepPx);

      track.scrollTo({
        left,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
      setActiveStop(wrappedIdx);
    },
    [prefersReducedMotion]
  );

  // Reset scroll position cleanly whenever the category filter tab switches
  useEffect(() => {
    const track = trackRef.current;
    if (track) {
      track.scrollTo({ left: 0, behavior: 'auto' });
    }
    setActiveStop(0);
    const id = window.requestAnimationFrame(measureTrack);
    return () => window.cancelAnimationFrame(id);
  }, [filterKey, items.length, measureTrack]);

  // Re-measure on container resize so responsive breakpoints always compute exact snap stops
  useEffect(() => {
    measureTrack();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measureTrack);
      return () => window.removeEventListener('resize', measureTrack);
    }
    const ro = new ResizeObserver(() => measureTrack());
    ro.observe(track);
    return () => ro.disconnect();
  }, [measureTrack, items.length]);

  // Only run auto-slide while the carousel section is actually visible in the viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle auto-slide that pauses on hover, touch, keyboard focus, hidden tab, or reduced motion
  useEffect(() => {
    if (
      prefersReducedMotion ||
      snapCount <= 1 ||
      isHovered ||
      isTouching ||
      isFocusedWithin ||
      !isInView
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      scrollToStop(activeStopRef.current + 1);
    }, autoSlideMs);
    return () => window.clearInterval(timer);
  }, [
    prefersReducedMotion,
    snapCount,
    isHovered,
    isTouching,
    isFocusedWithin,
    isInView,
    autoSlideMs,
    scrollToStop
  ]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (touchHoldTimerRef.current !== null) window.clearTimeout(touchHoldTimerRef.current);
    };
  }, []);

  const handleScroll = () => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      measureTrack();
    });
  };

  const handleTouchStart = () => {
    if (touchHoldTimerRef.current !== null) {
      window.clearTimeout(touchHoldTimerRef.current);
      touchHoldTimerRef.current = null;
    }
    setIsTouching(true);
  };

  const handleTouchEnd = () => {
    if (touchHoldTimerRef.current !== null) {
      window.clearTimeout(touchHoldTimerRef.current);
    }
    touchHoldTimerRef.current = window.setTimeout(() => {
      setIsTouching(false);
    }, 3200);
  };

  const arrowBtnClass = darkMode
    ? 'bg-[#0d1c2d]/92 hover:bg-[#152a42] text-[#F8FAFC] hover:text-[#ffc174] border-white/15 hover:border-amber-400/55 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.65)]'
    : 'bg-white/90 hover:bg-white text-slate-800 hover:text-amber-700 border-white hover:border-amber-300 shadow-[0_10px_24px_-6px_rgba(15,35,66,0.16)]';

  return (
    <div
      ref={wrapperRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onFocusCapture={() => setIsFocusedWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          scrollToStop(activeStopRef.current - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          scrollToStop(activeStopRef.current + 1);
        }
      }}
      className="relative w-full select-text"
    >
      {/* Desktop Floating Side Navigation Arrows (md+) */}
      {snapCount > 1 && (
        <>
          <button
            type="button"
            onClick={() => scrollToStop(activeStop - 1)}
            aria-label="Previous feature card"
            title="Previous"
            className={`hidden md:flex absolute -left-4 lg:-left-5 top-[44%] -translate-y-1/2 z-20 w-10 h-10 rounded-full border backdrop-blur-xl items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 ${arrowBtnClass}`}
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToStop(activeStop + 1)}
            aria-label="Next feature card"
            title="Next"
            className={`hidden md:flex absolute -right-4 lg:-right-5 top-[44%] -translate-y-1/2 z-20 w-10 h-10 rounded-full border backdrop-blur-xl items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 ${arrowBtnClass}`}
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
        </>
      )}

      {/* Horizontal Snap Scroll Track (1 card + peek on mobile, 2 on sm, 3 on lg+) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="w-full overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory flex items-stretch gap-4 sm:gap-5 py-2.5 px-1"
      >
        {items.map((item, idx) => (
          <motion.div
            key={`${filterKey}-${item.title}`}
            data-carousel-card="true"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              opacity: { duration: 0.28, delay: Math.min(idx, 3) * 0.04, ease: CLASSIC_EASE },
              y: { duration: 0.28, delay: Math.min(idx, 3) * 0.04, ease: CLASSIC_EASE }
            }}
            className="w-[85%] min-[420px]:w-[78%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] shrink-0 snap-center sm:snap-start pa-glass-card pa-card-lift p-5 sm:p-6 rounded-2xl border flex flex-col items-center justify-between text-center group"
          >
            <div className="flex flex-col items-center w-full">
              <div className="flex flex-col items-center gap-2 mb-3">
                <div
                  className={`w-11 h-11 rounded-xl ${item.accentBg} ${item.accentText} flex items-center justify-center shrink-0`}
                >
                  <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/40 dark:bg-white/[0.05] border border-white/60 dark:border-white/[0.08] ${item.accentText}`}
                >
                  {item.badge}
                </span>
              </div>

              <h3 className="text-[15.5px] leading-[22px] font-bold text-[#F8FAFC] mb-1.5">
                {item.title}
              </h3>

              <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                {item.description}
              </p>
            </div>

            {statusVariant === 'live' ? (
              <div className="w-full mt-5 pt-3 border-t border-slate-300/40 dark:border-white/[0.07] flex items-center justify-center gap-1.5 text-xs font-bold text-[#56e5a9]">
                <span className="material-symbols-outlined text-[15px]">check_circle</span>
                <span>Included in Dashboard</span>
              </div>
            ) : (
              <div className="w-full mt-5 pt-3 border-t border-slate-300/40 dark:border-white/[0.07] flex items-center justify-center gap-1.5 text-xs font-bold text-[#ffc174]">
                <span>Coming Soon</span>
                <span className="material-symbols-outlined text-[16px]">schedule</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Bottom Unified Carousel Control Bar: Prev Arrow + Morphing Pill Indicators + Slide Counter + Next Arrow */}
      {snapCount > 1 && (
        <div className="mt-3.5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollToStop(activeStop - 1)}
            aria-label="Scroll carousel left"
            className={`w-8 h-8 rounded-full border backdrop-blur-xl flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 shrink-0 ${arrowBtnClass}`}
          >
            <span className="material-symbols-outlined text-[17px]">chevron_left</span>
          </button>

          <div
            role="tablist"
            aria-label={`${ariaLabel} slides`}
            className="pa-glass-pill px-3 py-1.5 rounded-full border inline-flex items-center gap-1.5"
          >
            {Array.from({ length: snapCount }, (_, stopIdx) => {
              const isCurrent = activeStop === stopIdx;
              return (
                <button
                  key={stopIdx}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to slide ${stopIdx + 1} of ${snapCount}`}
                  onClick={() => scrollToStop(stopIdx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'w-6 bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] shadow-[0_0_10px_rgba(245,158,11,0.75)]'
                      : darkMode
                        ? 'w-2 bg-white/25 hover:bg-white/50'
                        : 'w-2 bg-slate-400/50 hover:bg-amber-600/70'
                  }`}
                />
              );
            })}
            <span
              className={`ml-1.5 pl-2 border-l text-[10.5px] font-mono font-bold tabular-nums ${
                darkMode
                  ? 'border-white/15 text-[#94a3b8]'
                  : 'border-slate-300/80 text-slate-600'
              }`}
            >
              {activeStop + 1}/{snapCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => scrollToStop(activeStop + 1)}
            aria-label="Scroll carousel right"
            className={`w-8 h-8 rounded-full border backdrop-blur-xl flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 shrink-0 ${arrowBtnClass}`}
          >
            <span className="material-symbols-outlined text-[17px]">chevron_right</span>
          </button>
        </div>
      )}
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
  userName,
  onTriggerSignIn,
  onTriggerSignOut,
  isSigningOut = false,
  darkMode = true,
  onToggleDarkMode
}: HomeViewProps) {
  const [spomFilter, setSpomFilter] = useState<'all' | 'revision' | 'practice'>('all');
  const [upcomingFilter, setUpcomingFilter] = useState<'all' | 'core' | 'syllabus'>('all');
  const [founderImgLoaded, setFounderImgLoaded] = useState(false);
  const [activePrepStep, setActivePrepStep] = useState<number>(0);
  const [hoveredPrepStep, setHoveredPrepStep] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Sequential one-after-the-other blink across the 4 steps in "How You Prepare Here"
  useEffect(() => {
    if (prefersReducedMotion || hoveredPrepStep !== null) return;
    const timer = window.setInterval(() => {
      setActivePrepStep((prev) => (prev + 1) % 4);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, hoveredPrepStep]);

  const highlightedPrepStep = hoveredPrepStep ?? activePrepStep;
  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001
  });

  const cardSurfaceBg = darkMode ? '#0d1c2d' : 'rgba(255, 255, 255, 0.56)';
  const cardSurfaceHoverBg = darkMode ? '#122131' : 'rgba(255, 255, 255, 0.84)';
  const secondaryBtnBg = darkMode ? '#122131' : 'rgba(255, 255, 255, 0.62)';
  const secondaryBtnHoverBg = darkMode ? '#172a3e' : 'rgba(255, 255, 255, 0.88)';
  const secondaryBtnText = darkMode ? '#d4e4fa' : '#0f172a';
  const secondaryBtnHoverText = darkMode ? '#ffc174' : '#b45309';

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

  // Filtered arrays eliminate faded/empty placeholder rows when switching category tabs
  const filterCounts = {
    spomAll: 8,
    spomPractice: 4,
    spomRevision: 4,
    upcomingAll: 8,
    upcomingCore: 4,
    upcomingSyllabus: 4
  };

  const isRevealPhase = true;

  const liveSpomWorkbenches: {
    title: string;
    badge: string;
    description: string;
    footerLabel: string;
    icon: string;
    accentText: string;
    accentBg: string;
    category: 'revision' | 'practice';
    onClick: () => void;
  }[] = [
    {
      title: 'Case Scenarios & Chapter MCQs',
      badge: '80+ Cases · 800+ MCQs',
      description:
        'Solve multi-question case scenarios and chapter MCQs with clear explanations and common exam-mistake notes.',
      footerLabel: 'Practise Questions',
      icon: 'quiz',
      accentText: darkMode ? 'text-[#f59e0b]' : 'text-amber-700',
      accentBg: 'pa-tile pa-tile-amber',
      category: 'practice',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
    },
    {
      title: 'Chapter Summary Notes',
      badge: '24 Chapters',
      description:
        'Read short, to-the-point chapter summaries along with statutory time-limit and penalty tables for quick revision.',
      footerLabel: 'Read Notes',
      icon: 'menu_book',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: 'pa-tile pa-tile-amber',
      category: 'revision',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
    },
    {
      title: 'Timed Mock Tests',
      badge: 'CBT Format',
      description:
        'Sit for a timed mock exam with a question palette, review flags, and a chapter-wise score breakdown at the end.',
      footerLabel: 'Start Mock Test',
      icon: 'timer',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: 'pa-tile pa-tile-sky',
      category: 'practice',
      onClick: () => launchSpom('mock')
    },
    {
      title: 'Revision Flashcards',
      badge: '220+ Cards',
      description:
        'Flip cards to recall section numbers, limits, and costing formulas, and mark each card as known or needs review.',
      footerLabel: 'Flip Flashcards',
      icon: 'style',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: 'pa-tile pa-tile-emerald',
      category: 'revision',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'flashcards' })
    },
    {
      title: 'Formula & Limit Calculators',
      badge: '9 Calculators',
      description:
        'Change numbers to see how costing formulas behave or check Companies Act, SEBI, and IBC threshold rules.',
      footerLabel: 'Try Calculators',
      icon: 'calculate',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: 'pa-tile pa-tile-sky',
      category: 'practice',
      onClick: () => launchSpom('sandbox')
    },
    {
      title: 'Chapter Progress Tracker',
      badge: 'Progress View',
      description:
        'See how many questions you have solved, where your accuracy drops, and which chapters are still pending.',
      footerLabel: 'Check Progress',
      icon: 'insights',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: 'pa-tile pa-tile-emerald',
      category: 'practice',
      onClick: () => launchSpom('dashboard')
    },
    {
      title: 'Bookmarked Questions & Notepad',
      badge: 'Quick Review',
      description:
        'Save tough questions to revisit the night before your exam and keep rough notes alongside your reading.',
      footerLabel: 'View Saved Questions',
      icon: 'bookmarks',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: 'pa-tile pa-tile-amber',
      category: 'revision',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'saved' })
    },
    {
      title: 'Printable A4 PDF Notes',
      badge: 'Offline Study',
      description:
        'Download clean A4 PDFs of chapter summaries, formula sheets, and case scenarios whenever you prefer reading offline.',
      footerLabel: 'Download PDFs',
      icon: 'picture_as_pdf',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: 'pa-tile pa-tile-emerald',
      category: 'revision',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
    }
  ];

  const upcomingCaCmaModules: {
    title: string;
    badge: string;
    description: string;
    icon: string;
    accentText: string;
    accentBg: string;
    category: 'core' | 'syllabus';
  }[] = [
    {
      title: 'Study Timer',
      badge: 'Daily Log',
      description:
        'Log actual study hours while watching classes or solving problems without switching tabs.',
      icon: 'timelapse',
      accentText: darkMode ? 'text-[#f59e0b]' : 'text-amber-700',
      accentBg: 'pa-tile pa-tile-amber',
      category: 'core'
    },
    {
      title: 'Daily Study & 1.5-Day Planner',
      badge: 'Exam Schedule',
      description:
        'Break your syllabus into realistic daily targets and build a clear 1.5-day plan before each paper.',
      icon: 'calendar_today',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: 'pa-tile pa-tile-amber',
      category: 'core'
    },
    {
      title: 'R1 to R3 Revision Log',
      badge: '3 Revisions',
      description:
        'Mark each chapter from first reading through three full revisions so nothing slips before exams.',
      icon: 'insights',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: 'pa-tile pa-tile-emerald',
      category: 'syllabus'
    },
    {
      title: 'Summary Notes & Lecture Links',
      badge: 'Chapter Notes',
      description:
        'Keep short statutory notes and your go-to faculty revision video links together chapter by chapter.',
      icon: 'menu_book',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: 'pa-tile pa-tile-amber',
      category: 'syllabus'
    },
    {
      title: 'Past Papers, RTPs & MTPs',
      badge: 'By Chapter',
      description:
        'Practise past exam questions, RTPs, and MTPs sorted by chapter, and star tough ones for final review.',
      icon: 'library_books',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: 'pa-tile pa-tile-sky',
      category: 'syllabus'
    },
    {
      title: 'Timed Writing & MCQ Practice',
      badge: 'Speed Practice',
      description:
        'Practise MCQs, case scenarios, and timed descriptive questions to improve your exam speed.',
      icon: 'history_edu',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: 'pa-tile pa-tile-sky',
      category: 'syllabus'
    },
    {
      title: 'Quick Section & Standard Lookup',
      badge: 'Fast Search',
      description:
        'Find any Accounting Standard, Auditing Standard, tax section, or chapter in seconds.',
      icon: 'search',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: 'pa-tile pa-tile-sky',
      category: 'core'
    },
    {
      title: 'Break Timer & Study Group',
      badge: 'Steady Routine',
      description:
        'Take timed breaks, track rest during long study months, and stay accountable with peers.',
      icon: 'self_improvement',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: 'pa-tile pa-tile-emerald',
      category: 'core'
    }
  ];

  return (
    <div
      className={`relative flex flex-col w-full font-sans antialiased selection:bg-[#f59e0b] selection:text-[#472a00] overflow-x-clip app-min-dvh bg-transparent ${
        darkMode ? 'text-[#d4e4fa]' : 'text-[#0f172a]'
      }`}
    >
      {/* Unified Continuous Full-Page Glass Ambient Halos (never clipped between logo & hero) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="pa-ambient-glow absolute -top-28 left-[5%] w-[44rem] h-[28rem] rounded-full bg-[#2563eb]/[0.19] dark:bg-[#2563eb]/[0.18] blur-3xl" />
        <div className="pa-ambient-glow absolute -top-8 right-[4%] w-[40rem] h-[26rem] rounded-full bg-[#ca942e]/[0.21] dark:bg-[#d99e38]/[0.14] blur-3xl" />
        <div className="pa-ambient-glow absolute top-[50%] -left-16 w-[36rem] h-[24rem] rounded-full bg-[#ca942e]/[0.13] dark:bg-[#0284c7]/[0.11] blur-3xl" />
        <div className="pa-ambient-glow absolute bottom-4 right-[10%] w-[42rem] h-[26rem] rounded-full bg-[#1e40af]/[0.16] dark:bg-[#4f46e5]/[0.14] blur-3xl" />
      </div>

      {/* Classic Top Reading / Scroll Progress Hairline */}
      {!prefersReducedMotion && (
        <motion.div
          style={{ scaleX: smoothScrollProgress }}
          className="fixed top-0 left-0 right-0 h-[2.5px] z-[110] origin-left bg-gradient-to-r from-[#f59e0b] via-[#ffc174] to-[#56e5a9] pointer-events-none"
        />
      )}

      {/* Top BrandMark Showcase + Theme Switcher & Sign In / Dashboard Button (Seamless Single-Canvas Header) */}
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
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDarkMode(e);
                }}
                className="pa-glass-pill h-11 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 text-[#020617] dark:text-[#F8FAFC] hover:scale-[1.02]"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <span className={`material-symbols-outlined text-[18px] ${darkMode ? 'text-[#f59e0b]' : 'text-[#78350f]'}`}>
                  {darkMode ? 'light_mode' : 'dark_mode'}
                </span>
                <span className="hidden md:inline">{darkMode ? 'Light' : 'Dark'}</span>
              </button>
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

        {/* TOP SECTION 1: Full-Width Centered Hero Header + Compact Symmetrical Glass Workspace Row */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 pt-3 sm:pt-5 pb-10 sm:pb-12">
          <div className="max-w-7xl mx-auto flex flex-col gap-7 sm:gap-8">
            {/* 1A. FULL-WIDTH CENTERED MAIN HERO HEADER (Two-line main heading just like earlier) */}
            <div className="w-full flex flex-col items-center text-center gap-3.5">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.52, delay: 0.04, ease: CLASSIC_EASE }}
                className="pa-glass-pill px-3.5 sm:px-4 py-1.5 rounded-full border inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-semibold tracking-wide max-w-full"
              >
                <span className="inline-flex items-center gap-1.5 text-[#56e5a9]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shrink-0" />
                  <span>Now Open · CA Final SPOM Set A &amp; Set B</span>
                </span>
                <span className="hidden sm:inline text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
                <span className="text-[#ffc174]">Chapter Notes · Case MCQs · Mock Tests</span>
              </motion.div>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                transition={{ duration: 0.6, delay: 0.1, ease: CLASSIC_EASE }}
                className="w-full max-w-5xl mx-auto text-[26px] leading-[34px] min-[390px]:text-3xl sm:text-4xl lg:text-[44px] lg:leading-[52px] font-extrabold text-[#F8FAFC] sm:leading-tight tracking-[-0.025em]"
              >
                <span className="sm:block">Revise notes, solve case MCQs, and</span>{' '}
                <span className="sm:block">take timed mocks in one study space.</span>
                <span className="block text-[#f59e0b] mt-1.5">
                  Built for CA Final SPOM Set A &amp; Set B.
                </span>
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.58, delay: 0.16, ease: CLASSIC_EASE }}
                className="text-[15px] sm:text-[16px] leading-[26px] text-[#d8c3ad] max-w-6xl mx-auto"
              >
                Read short <strong className="text-[#F8FAFC] font-semibold">chapter summaries</strong>, practise exam-style <strong className="text-[#F8FAFC] font-semibold">case scenarios and MCQs</strong>, check legal limits and costing formulas with <strong className="text-[#F8FAFC] font-semibold">calculators and flashcards</strong>, and test yourself with <strong className="text-[#F8FAFC] font-semibold">timed mock exams</strong>.
              </motion.p>
            </div>

            {/* 1B. BALANCED 12-COL GLASS DECK: Left Action & Study Highlights + Right Compact Zero-Void "How You Prepare Here" */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left Column (7 cols): Single Primary Entry CTA & 3 Centered Glass Study Highlights */}
              <div className="lg:col-span-7 pa-glass-card rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-4">
                {/* Single Unified Entry Button → Dashboard */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  transition={{ duration: 0.54, delay: 0.22, ease: CLASSIC_EASE }}
                  className="flex flex-col items-center gap-3 w-full"
                >
                  <motion.button
                    type="button"
                    onClick={() => launchSpom('dashboard')}
                    animate={{ backgroundColor: '#f59e0b', color: '#451a03' }}
                    whileHover={{ scale: 1.015, backgroundColor: '#fbbf24', color: '#451a03' }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="w-full h-14 px-6 rounded-xl text-sm sm:text-[15px] font-extrabold flex items-center justify-center gap-2.5 shadow-[0_12px_28px_-6px_rgba(245,158,11,0.52)] group cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[21px]">dashboard</span>
                    <span>Enter Study Space</span>
                    <span className="material-symbols-outlined text-[19px] transition-transform group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </motion.button>

                  <p className={`text-xs text-center leading-relaxed ${darkMode ? 'text-[#d8c3ad]' : 'text-slate-600'}`}>
                    Opens your CA Final SPOM Dashboard — browse Set A &amp; Set B notes, flashcards, and calculators right away, or sign in inside for practice &amp; mock tests.
                  </p>
                </motion.div>

                {/* 3 Core Study Areas — Centered & Symmetrical Glass Overview Tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                  {[
                    {
                      title: 'Chapter Summary Notes',
                      sub: 'Key sections, formulas & limits',
                      icon: 'menu_book',
                      tile: 'pa-tile pa-tile-amber',
                      color: 'text-[#F8FAFC]'
                    },
                    {
                      title: 'Case Scenarios & MCQs',
                      sub: '80+ case studies & 800+ MCQs',
                      icon: 'quiz',
                      tile: 'pa-tile pa-tile-emerald',
                      color: 'text-[#56e5a9]'
                    },
                    {
                      title: 'Timed Mocks & Cards',
                      sub: '25-min mock · 220+ flashcards',
                      icon: 'timer',
                      tile: 'pa-tile pa-tile-sky',
                      color: 'text-[#7bd0ff]'
                    }
                  ].map((pillar, idx) => (
                    <motion.div
                      key={pillar.title}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                      animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                      transition={{ duration: 0.48, delay: 0.31 + idx * 0.05, ease: CLASSIC_EASE }}
                      className="pa-glass-subcard p-3.5 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5"
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${pillar.tile}`}>
                        <span className="material-symbols-outlined text-[17px]">{pillar.icon}</span>
                      </div>
                      <span className={`text-[13.5px] font-bold ${pillar.color} leading-snug xl:whitespace-nowrap`}>
                        {pillar.title}
                      </span>
                      <span className="text-[11.5px] text-[#94a3b8] leading-tight xl:whitespace-nowrap">
                        {pillar.sub}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Right Column (5 cols): Compact Zero-Blank-Space "How You Prepare Here" 2x2 Glass Card with Sequential 1->2->3->4 Blink */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.99 }}
                animate={isRevealPhase ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.99 }}
                transition={{ duration: 0.6, delay: 0.18, ease: CLASSIC_EASE }}
                className="lg:col-span-5 flex"
              >
                <div
                  onMouseLeave={() => setHoveredPrepStep(null)}
                  className="w-full pa-glass-card rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 relative overflow-hidden"
                >
                  <div className="relative z-10 flex items-center justify-between gap-3 border-b border-slate-300/45 dark:border-white/[0.08] pb-2.5">
                    <span className="text-xs font-extrabold text-[#F8FAFC] tracking-wide">
                      How You Prepare Here
                    </span>
                    <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/30">
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        {[0, 1, 2, 3].map((dotIdx) => (
                          <span
                            key={dotIdx}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              highlightedPrepStep === dotIdx
                                ? 'w-3.5 bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.85)]'
                                : 'w-1.5 bg-emerald-500/40 dark:bg-emerald-400/35'
                            }`}
                          />
                        ))}
                      </span>
                      <span className="text-[#56e5a9] text-[11px] font-bold">
                        4 Simple Steps
                      </span>
                    </div>
                  </div>

                  {/* Compact 2x2 Grid with sequential one-after-the-other blink spotlight */}
                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
                    {[
                      {
                        title: '1. Read Notes',
                        sub: 'Chapter summaries & limit charts',
                        tag: 'Notes',
                        tagColor: 'text-[#ffc174]',
                        tile: 'pa-tile pa-tile-amber',
                        icon: 'menu_book',
                        activeClass: darkMode
                          ? 'ring-2 ring-amber-400/90 !border-amber-400/90 !bg-amber-500/[0.16] shadow-[0_0_24px_-4px_rgba(245,158,11,0.55)]'
                          : 'ring-2 ring-amber-400/95 !border-amber-400 !bg-white/95 shadow-[0_12px_28px_-6px_rgba(245,158,11,0.38)]',
                        dotClass: 'bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.9)]',
                        onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
                      },
                      {
                        title: '2. Solve MCQs',
                        sub: 'Cases & MCQs with explanations',
                        tag: '800+ MCQs',
                        tagColor: 'text-[#56e5a9]',
                        tile: 'pa-tile pa-tile-sky',
                        icon: 'quiz',
                        activeClass: darkMode
                          ? 'ring-2 ring-sky-400/90 !border-sky-400/90 !bg-sky-500/[0.16] shadow-[0_0_24px_-4px_rgba(56,189,248,0.55)]'
                          : 'ring-2 ring-sky-400/95 !border-sky-400 !bg-white/95 shadow-[0_12px_28px_-6px_rgba(14,165,233,0.34)]',
                        dotClass: 'bg-sky-500 dark:bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]',
                        onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
                      },
                      {
                        title: '3. Take Mocks',
                        sub: '25-min timed mocks & flashcards',
                        tag: 'Mock Test',
                        tagColor: 'text-[#7bd0ff]',
                        tile: 'pa-tile pa-tile-emerald',
                        icon: 'timer',
                        activeClass: darkMode
                          ? 'ring-2 ring-emerald-400/90 !border-emerald-400/90 !bg-emerald-500/[0.16] shadow-[0_0_24px_-4px_rgba(16,185,129,0.55)]'
                          : 'ring-2 ring-emerald-400/95 !border-emerald-400 !bg-white/95 shadow-[0_12px_28px_-6px_rgba(16,185,129,0.34)]',
                        dotClass: 'bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.9)]',
                        onClick: () => launchSpom('mock')
                      },
                      {
                        title: '4. Track & Export',
                        sub: 'Pending chapters & A4 PDFs',
                        tag: 'Cloud Sync',
                        tagColor: 'text-[#ffc174]',
                        tile: 'pa-tile pa-tile-amber',
                        icon: 'insights',
                        activeClass: darkMode
                          ? 'ring-2 ring-amber-400/90 !border-amber-400/90 !bg-amber-500/[0.16] shadow-[0_0_24px_-4px_rgba(245,158,11,0.55)]'
                          : 'ring-2 ring-amber-400/95 !border-amber-400 !bg-white/95 shadow-[0_12px_28px_-6px_rgba(245,158,11,0.38)]',
                        dotClass: 'bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.9)]',
                        onClick: () => launchSpom('dashboard')
                      }
                    ].map((step, idx) => {
                      const isStepActive = !prefersReducedMotion && highlightedPrepStep === idx;
                      return (
                        <motion.div
                          key={step.title}
                          onMouseEnter={() => setHoveredPrepStep(idx)}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                          animate={
                            prefersReducedMotion
                              ? { opacity: 1, y: 0, scale: 1 }
                              : isStepActive
                                ? { opacity: 1, y: -2, scale: 1.022 }
                                : { opacity: 0.72, y: 0, scale: 1 }
                          }
                          transition={{ duration: 0.36, ease: CLASSIC_EASE }}
                          className={`pa-glass-subcard p-3 rounded-xl border transition-all duration-300 flex flex-col items-center text-center justify-between gap-1.5 group ${
                            isStepActive ? step.activeClass : ''
                          }`}
                        >
                          <div className="w-full flex items-center justify-between gap-1.5">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 ${
                                step.tile
                              } ${isStepActive ? 'scale-110' : ''}`}
                            >
                              <span className="material-symbols-outlined text-[16px]">{step.icon}</span>
                            </div>
                            <span className={`inline-flex items-center gap-1 text-[10.5px] font-bold ${step.tagColor} shrink-0`}>
                              {isStepActive && (
                                <span
                                  aria-hidden="true"
                                  className={`w-1.5 h-1.5 rounded-full animate-ping ${step.dotClass}`}
                                />
                              )}
                              <span>{step.tag}</span>
                            </span>
                          </div>
                          <div className="w-full text-center pt-0.5">
                            <div className="text-[12.5px] font-bold text-[#F8FAFC] leading-snug xl:whitespace-nowrap">
                              {step.title}
                            </div>
                            <div className="text-[11px] text-[#94a3b8] leading-tight mt-0.5 xl:whitespace-nowrap">
                              {step.sub}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="relative z-10 pa-glass-subcard flex flex-wrap items-center justify-between px-3.5 py-2.5 border rounded-xl gap-2.5">
                    <BrandMark
                      size="sm"
                      showIcon
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    />
                    <div className="text-left min-[380px]:text-right shrink-0">
                      <span className="text-[11px] text-[#56e5a9] font-bold block leading-tight">
                        SPOM Set A &amp; Set B Ready
                      </span>
                      <span className="text-[11px] text-[#d8c3ad] font-medium block leading-tight mt-0.5">
                        Notes · MCQs · Mock Tests
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* TOP SECTION 2: What You Get Inside the Study Space */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-10 bg-transparent" id="features-grid">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.58, ease: CLASSIC_EASE }}
              className="flex flex-col items-center text-center mb-8 gap-4"
            >
              <div className="flex flex-col items-center">
                <div className="pa-glass-pill px-3.5 py-1 rounded-full border inline-flex items-center gap-2 text-[#56e5a9] text-xs font-bold tracking-wide mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  <span>Available Now for SPOM</span>
                </div>
                <h2 className="text-2xl sm:text-[30px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                  What You Get Inside the Study Space
                </h2>
                <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1.5 max-w-4xl">
                  Practical tools to read chapters quickly, practise case-based questions, and keep track of what you still need to revise.
                </p>
              </div>

              <div className="pa-glass-pill flex flex-wrap sm:inline-flex items-center justify-center gap-1 p-1 rounded-xl border w-full sm:w-auto max-w-full">
                {[
                  { id: 'all' as const, label: `All (${filterCounts.spomAll})` },
                  { id: 'practice' as const, label: `Practice & Mocks (${filterCounts.spomPractice})` },
                  { id: 'revision' as const, label: `Notes & Revision (${filterCounts.spomRevision})` }
                ].map((tab) => {
                  const isActive = spomFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSpomFilter(tab.id)}
                      className={`relative flex-1 sm:flex-initial px-2.5 sm:px-4 py-2 text-[11px] sm:text-xs rounded-lg font-bold cursor-pointer whitespace-nowrap text-center transition-colors ${
                        isActive
                          ? 'text-[#451a03]'
                          : darkMode
                            ? 'text-[#d4e4fa] hover:text-[#ffc174]'
                            : 'text-[#0f172a] hover:text-[#b45309]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="home-spom-filter-pill"
                          transition={{ type: 'spring', stiffness: 440, damping: 31 }}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] shadow-[0_4px_14px_-2px_rgba(245,158,11,0.45)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <FeatureSnapCarousel
              ariaLabel="What You Get Inside the Study Space"
              filterKey={`spom-${spomFilter}`}
              darkMode={darkMode}
              prefersReducedMotion={Boolean(prefersReducedMotion)}
              statusVariant="live"
              autoSlideMs={3800}
              items={
                spomFilter === 'all'
                  ? liveSpomWorkbenches
                  : liveSpomWorkbenches.filter((item) => item.category === spomFilter)
              }
            />
          </div>
        </section>

        {/* TOP SECTION 3: Active SPOM Subject Tracks Strip (Set A, Set B & CBT Mock) */}
        <section className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-6 bg-transparent">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.58, ease: CLASSIC_EASE }}
            className="max-w-7xl mx-auto flex flex-col items-center gap-4"
          >
            <div className="flex flex-wrap items-center justify-center gap-2.5 text-center">
              <span className="pa-glass-pill px-3.5 py-1 rounded-full border text-xs font-bold text-[#56e5a9] tracking-wide">
                Subjects Available Right Now
              </span>
              <span className="text-xs text-[#94a3b8] font-medium">
                Free for students · Progress syncs across phone and laptop
              </span>
            </div>

            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              {[
                {
                  title: 'SPOM Set A · Corporate & Economic Laws',
                  detail:
                    'All 14 chapters covering Directors, Board Powers, SEBI, FEMA, FCRA, and IBC, plus 4 statutory limit calculators.',
                  onClick: () => jumpToSpomSyllabus('setA')
                },
                {
                  title: 'SPOM Set B · Strategic Cost & Performance Mgmt.',
                  detail:
                    'All 10 modules covering Lean Systems, Cost of Quality, Target Costing, Relevant Costing, Transfer Pricing, and Balanced Scorecard.',
                  onClick: () => jumpToSpomSyllabus('setB')
                },
                {
                  title: 'Timed Mock Test & 9 Calculators',
                  detail:
                    'Take a 25-minute CBT-style mock test with a question palette and review flags, or test numbers in the calculators.',
                  onClick: () => launchSpom('mock')
                }
              ].map((track, idx) => (
                <motion.div
                  key={track.title}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{
                    opacity: { duration: 0.5, delay: idx * 0.065, ease: CLASSIC_EASE },
                    y: { duration: 0.5, delay: idx * 0.065, ease: CLASSIC_EASE }
                  }}
                  className="pa-glass-card h-full p-5 rounded-2xl border flex flex-col items-center justify-between text-center gap-2"
                >
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold uppercase tracking-wider text-[#56e5a9] shrink-0">
                    Live
                  </span>
                  <span className="text-sm sm:text-[15px] font-bold text-[#F8FAFC]">
                    {track.title}
                  </span>
                  <span className="text-xs text-[#94a3b8] leading-relaxed w-full">
                    {track.detail}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* TOP SECTION 4 & 5: Live Dual-Subject SPOM Curriculum + Student Sign-In Portal */}
        {spomMidSections}

        {/* =====================================================================
            RELEASING SOON BANNER & FULL CA (ICAI) / CMA (ICMAI) UPCOMING SUITE
            ===================================================================== */}
        <section
          id="ca-cma-releasing-soon"
          className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 pt-10 pb-14"
        >
          <div className="max-w-7xl mx-auto space-y-12">
            {/* Prominent RELEASING SOON Glass Banner — Centered & Balanced */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.99 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.65, ease: CLASSIC_EASE }}
              className="pa-glass-card rounded-2xl border p-6 sm:p-8 lg:p-10 relative overflow-hidden text-center"
            >
              <div
                aria-hidden="true"
                className="pa-ambient-glow absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#c9a84c]/[0.08] blur-3xl"
              />
              <div className="relative z-10 flex flex-col items-center gap-5 max-w-6xl mx-auto">
                <div className="inline-flex flex-wrap items-center justify-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#f59e0b] text-[#451a03] text-xs font-extrabold uppercase tracking-wider shadow-xs">
                    Coming Soon
                  </span>
                  <span className="text-xs font-bold text-[#ffc174] tracking-wide">
                    Full CA (ICAI) &amp; CMA (ICMAI) Study Space
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-[-0.02em] leading-tight">
                  Next Up: Full CA &amp; CMA Course Preparation
                </h2>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#d8c3ad] max-w-5xl">
                  <strong className="text-[#F8FAFC] font-semibold">CA Final SPOM Set A and Set B</strong> are ready to use above. Next, we are adding daily study schedules, a lecture study timer, R1 to R3 revision logs, past papers, and 1.5-day exam plans for <strong className="text-[#ffc174] font-semibold">CA and CMA Foundation, Intermediate, and Final</strong>.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <div className="pa-glass-subcard px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 text-[#ffc174]">
                    <span className="material-symbols-outlined text-[18px]">upcoming</span>
                    <span>Foundation · Intermediate · Final</span>
                  </div>
                  <div className="pa-glass-subcard px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 text-[#7bd0ff]">
                    <span className="material-symbols-outlined text-[18px]">layers</span>
                    <span>8 Study Tools · R1 to R3 Logs</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Upcoming Supported Professional Streams (Centered & Symmetrical) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.58, ease: CLASSIC_EASE }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <span className="pa-glass-pill px-3.5 py-1 rounded-full border text-xs font-bold text-[#ffc174] tracking-wide">
                  Courses Coming Soon
                </span>
                <span className="text-xs text-[#94a3b8] font-medium">
                  For CA (ICAI) and CMA (ICMAI) students across all three levels
                </span>
              </div>

              <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
                {[
                  {
                    title: 'CA / CMA Foundation',
                    detail:
                      'Accounting, business laws, quantitative aptitude, and economics for Foundation students.'
                  },
                  {
                    title: 'CA / CMA Intermediate',
                    detail:
                      'Group I and Group II papers for CA Intermediate and CMA Intermediate.'
                  },
                  {
                    title: 'CA / CMA Final',
                    detail:
                      'Both groups of CA Final and CMA Final papers.'
                  }
                ].map((stream, idx) => (
                  <motion.div
                    key={stream.title}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.52, delay: idx * 0.065, ease: CLASSIC_EASE }}
                    className="pa-glass-card h-full p-5 rounded-2xl border flex flex-col items-center justify-between text-center pa-card-lift gap-2"
                  >
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-bold uppercase tracking-wider text-[#ffc174] shrink-0">
                      Coming Soon
                    </span>
                    <span className="text-sm sm:text-[15px] font-bold text-[#F8FAFC]">
                      {stream.title}
                    </span>
                    <span className="text-xs text-[#94a3b8] leading-relaxed w-full">
                      {stream.detail}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Upcoming CA & CMA Core Preparation Modules (4x2 Centered Glass Grid) */}
            <div className="text-center">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.58, ease: CLASSIC_EASE }}
                className="flex flex-col items-center text-center mb-8 gap-4"
              >
                <div className="flex flex-col items-center">
                  <div className="pa-glass-pill px-3.5 py-1 rounded-full border inline-flex items-center gap-2 text-[#ffc174] text-xs font-bold tracking-wide mb-2">
                    <span>In Progress · Coming Soon</span>
                  </div>
                  <h3 className="text-2xl sm:text-[30px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                    Tools Being Built for Full CA &amp; CMA Papers
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1.5 max-w-4xl">
                    Eight practical tools to replace scattered Excel trackers and keep your daily study organized.
                  </p>
                </div>

                <div className="pa-glass-pill flex flex-wrap sm:inline-flex items-center justify-center gap-1 p-1 rounded-xl border w-full sm:w-auto max-w-full">
                  {[
                    { id: 'all' as const, label: `All (${filterCounts.upcomingAll})` },
                    { id: 'core' as const, label: `Planning & Timer (${filterCounts.upcomingCore})` },
                    { id: 'syllabus' as const, label: `Revision & Papers (${filterCounts.upcomingSyllabus})` }
                  ].map((tab) => {
                    const isActive = upcomingFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setUpcomingFilter(tab.id)}
                        className={`relative flex-1 sm:flex-initial px-2.5 sm:px-4 py-2 text-[11px] sm:text-xs rounded-lg font-bold cursor-pointer whitespace-nowrap text-center transition-colors ${
                          isActive
                            ? 'text-[#451a03]'
                            : darkMode
                              ? 'text-[#d4e4fa] hover:text-[#ffc174]'
                              : 'text-[#0f172a] hover:text-[#b45309]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="home-upcoming-filter-pill"
                            transition={{ type: 'spring', stiffness: 440, damping: 31 }}
                            className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] shadow-[0_4px_14px_-2px_rgba(245,158,11,0.45)]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              <FeatureSnapCarousel
                ariaLabel="Tools Being Built for Full CA and CMA Papers"
                filterKey={`upcoming-${upcomingFilter}`}
                darkMode={darkMode}
                prefersReducedMotion={Boolean(prefersReducedMotion)}
                statusVariant="upcoming"
                autoSlideMs={4300}
                items={
                  upcomingFilter === 'all'
                    ? upcomingCaCmaModules
                    : upcomingCaCmaModules.filter((item) => item.category === upcomingFilter)
                }
              />
            </div>

            {/* Upcoming 3-Phase CA & CMA Preparation Lifecycle (Centered & Balanced Glass Cards) */}
            <motion.div
              id="preparation-phases"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: CLASSIC_EASE }}
              className="text-center"
            >
              <div className="flex flex-col items-center mb-8 gap-1.5">
                <div className="pa-glass-pill px-3.5 py-1 rounded-full border text-xs text-[#f59e0b] font-bold tracking-wide mb-1">
                  How Full-Course Prep Will Work · Coming Soon
                </div>
                <h3 className="text-2xl sm:text-[30px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                  From First Class to the Last 1.5 Days
                </h3>
                <p className="text-[14px] leading-[22px] text-[#94a3b8] max-w-4xl">
                  Built around the three stages every CA and CMA student actually goes through.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                <div className="pa-glass-card h-full p-6 rounded-2xl border flex flex-col items-center text-center justify-between pa-card-lift">
                  <div className="flex flex-col items-center space-y-2.5">
                    <div className="w-11 h-11 rounded-xl pa-tile pa-tile-amber flex items-center justify-center">
                      <span className="material-symbols-outlined text-[21px]">desktop_windows</span>
                    </div>
                    <span className="text-xs font-bold text-[#f59e0b] tabular-nums">
                      1. First Reading
                    </span>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Finishing Classes &amp; Notes
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Cover lectures and concepts at a steady pace with daily chapter targets and organized notes.
                    </p>
                  </div>
                  <ul className="w-full mt-5 pt-4 border-t border-slate-300/40 dark:border-white/[0.07] space-y-2 text-xs text-[#d4e4fa] flex flex-col items-center">
                    <li className="inline-flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Study timer alongside classes</span>
                    </li>
                    <li className="inline-flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Chapter notes &amp; video links in one place</span>
                    </li>
                  </ul>
                </div>

                <div className="pa-glass-card h-full p-6 rounded-2xl border flex flex-col items-center text-center justify-between pa-card-lift">
                  <div className="flex flex-col items-center space-y-2.5">
                    <div className="w-11 h-11 rounded-xl pa-tile pa-tile-sky flex items-center justify-center">
                      <span className="material-symbols-outlined text-[21px]">military_tech</span>
                    </div>
                    <span className="text-xs font-bold text-[#7bd0ff] tabular-nums">
                      2. R1 to R3 Revisions
                    </span>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Multiple Revisions &amp; Past Papers
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Build confidence across three revision rounds with past papers, RTPs, and bookmarked questions.
                    </p>
                  </div>
                  <ul className="w-full mt-5 pt-4 border-t border-slate-300/40 dark:border-white/[0.07] space-y-2 text-xs text-[#d4e4fa] flex flex-col items-center">
                    <li className="inline-flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Chapter-wise R1, R2, and R3 checklist</span>
                    </li>
                    <li className="inline-flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Starred questions saved for quick review</span>
                    </li>
                  </ul>
                </div>

                <div className="pa-glass-card h-full p-6 rounded-2xl border flex flex-col items-center text-center justify-between pa-card-lift">
                  <div className="flex flex-col items-center space-y-2.5">
                    <div className="w-11 h-11 rounded-xl pa-tile pa-tile-emerald flex items-center justify-center">
                      <span className="material-symbols-outlined text-[21px]">bolt</span>
                    </div>
                    <span className="text-xs font-bold text-[#56e5a9] tabular-nums">
                      3. Last 1.5 Days
                    </span>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Before-Exam Revision Plan
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Walk into every paper with an hour-by-hour chapter plan for the 36 hours between exams.
                    </p>
                  </div>
                  <ul className="w-full mt-5 pt-4 border-t border-slate-300/40 dark:border-white/[0.07] space-y-2 text-xs text-[#d4e4fa] flex flex-col items-center">
                    <li className="inline-flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Hour-by-hour 1.5-day chapter slots</span>
                    </li>
                    <li className="inline-flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Built-in short break &amp; sleep reminders</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>

            {/* Founder's Note — Dedicated Standalone Block Reserved Exclusively for Photo & Founder's Word */}
          </div>
        </section>

        <section
          id="founder-story"
          className="relative z-10 w-full px-4 sm:px-10 lg:px-14 xl:px-20 py-10 sm:py-14"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.68, ease: CLASSIC_EASE }}
              className="pa-glass-card rounded-2xl border p-6 sm:p-8 lg:p-10 relative overflow-hidden"
            >
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-[12.5rem_minmax(0,1fr)] md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[15.5rem_minmax(0,1fr)] gap-6 sm:gap-8 lg:gap-12 items-center">
                {/* Dedicated Portrait Frame for the Founder */}
                <div className="flex flex-col items-center sm:items-start">
                  <div
                    className={`relative w-44 h-56 sm:w-48 sm:h-60 lg:w-56 lg:h-68 rounded-2xl border overflow-hidden flex flex-col items-center justify-center shadow-xl shrink-0 ${
                      darkMode
                        ? 'bg-gradient-to-b from-[#122131] to-[#071320] border-[#f59e0b]/35'
                        : 'bg-gradient-to-b from-[#fffbeb] to-[#f4f7fb] border-amber-300/80 shadow-md'
                    }`}
                  >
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
                      referrerPolicy="no-referrer"
                      onLoad={() => setFounderImgLoaded(true)}
                      onError={() => setFounderImgLoaded(false)}
                      className={`w-full h-full object-cover ${founderImgLoaded ? 'block' : 'hidden'}`}
                    />
                    {!founderImgLoaded && (
                      <div className="p-5 flex flex-col items-center justify-center text-center gap-3">
                        <div className="w-14 h-14 rounded-2xl pa-tile pa-tile-amber flex items-center justify-center">
                          <span className="material-symbols-outlined text-[28px]">person</span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-[#F8FAFC] block">
                            Founder Portrait
                          </span>
                          <span className="text-[11px] text-[#94a3b8] block">
                            Creator, practACE
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Founder's Word */}
                <div className="flex flex-col space-y-4 text-center sm:text-left min-w-0">
                  <div className="inline-flex items-center justify-center sm:justify-start gap-2 text-xs font-bold text-[#f59e0b] tracking-wide">
                    <span>About the Founder</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl lg:text-[28px] lg:leading-[36px] font-bold text-[#F8FAFC] tracking-[-0.02em]">
                    Built from firsthand experience of preparing for professional exams.
                  </h3>

                  <blockquote className="text-[14px] sm:text-[15.5px] leading-[25px] text-[#d8c3ad] max-w-5xl">
                    &ldquo;During my own exam preparation, I saw how much time and energy gets lost juggling separate spreadsheets, scattered revision videos, and last-minute 1.5-day plans. I built <strong className="text-[#F8FAFC] font-semibold">practACE</strong> so fellow students can focus on understanding concepts, revising on time, and practising questions within one calm study space.&rdquo;
                  </blockquote>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-center sm:justify-start">
                    <span className="text-xs sm:text-[13px] font-bold text-[#F8FAFC]">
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
