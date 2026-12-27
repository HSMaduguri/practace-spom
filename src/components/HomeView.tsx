/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from 'motion/react';
import BrandMark from './BrandMark';

const CLASSIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT_ONCE = { once: true, amount: 0.14 } as const;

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
  onToggleDarkMode?: () => void;
}

const SESSION_KEY_WELCOME_PLAYED = 'practca_welcome_intro_played_v3';
let hasPlayedWelcomeIntroInMemory = false;

function hasWelcomeIntroAlreadyPlayed(): boolean {
  if (hasPlayedWelcomeIntroInMemory) return true;
  try {
    if (sessionStorage.getItem(SESSION_KEY_WELCOME_PLAYED) === '1') {
      hasPlayedWelcomeIntroInMemory = true;
      return true;
    }
  } catch {}
  return false;
}

function markWelcomeIntroPlayed(): void {
  hasPlayedWelcomeIntroInMemory = true;
  try {
    sessionStorage.setItem(SESSION_KEY_WELCOME_PLAYED, '1');
  } catch {}
}

export function resetWelcomeIntroForReplay(): void {
  hasPlayedWelcomeIntroInMemory = false;
  try {
    sessionStorage.removeItem(SESSION_KEY_WELCOME_PLAYED);
  } catch {}
}

export default function HomeView({
  onNavigate,
  onLaunchSpom,
  onSelectSpomCurriculum,
  spomMidSections,
  skipIntro = false,
  userName,
  onTriggerSignIn,
  onTriggerSignOut,
  isSigningOut = false,
  darkMode = true,
  onToggleDarkMode
}: HomeViewProps) {
  const [spomFilter, setSpomFilter] = useState<'all' | 'revision' | 'practice'>('all');
  const [upcomingFilter, setUpcomingFilter] = useState<'all' | 'core' | 'syllabus'>('all');
  const [introPhase, setIntroPhase] = useState<'center' | 'docking' | 'reveal'>(() =>
    skipIntro || hasWelcomeIntroAlreadyPlayed() ? 'reveal' : 'center'
  );
  const [introReplayKey, setIntroReplayKey] = useState(0);
  const [founderImgLoaded, setFounderImgLoaded] = useState(false);
  const dockTimerRef = React.useRef<number | null>(null);
  const revealTimerRef = React.useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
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

  const clearIntroTimers = () => {
    if (dockTimerRef.current !== null) {
      window.clearTimeout(dockTimerRef.current);
      dockTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  };

  const startIntroPlayback = (isReplay = false) => {
    clearIntroTimers();
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (isReplay) {
      resetWelcomeIntroForReplay();
      setIntroReplayKey((k) => k + 1);
    }
    setIntroPhase('center');

    dockTimerRef.current = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('docking');
    }, 7800);

    revealTimerRef.current = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('reveal');
    }, 8450);
  };

  useEffect(() => {
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (skipIntro || hasWelcomeIntroAlreadyPlayed()) {
      setIntroPhase('reveal');
      return;
    }

    startIntroPlayback(false);

    return () => {
      clearIntroTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipIntro]);

  useEffect(() => {
    if (introPhase !== 'docking') return;
    const timer = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('reveal');
    }, 650);
    return () => window.clearTimeout(timer);
  }, [introPhase]);

  const handleSkipIntro = () => {
    clearIntroTimers();
    markWelcomeIntroPlayed();
    if (introPhase === 'center') {
      setIntroPhase('docking');
    } else if (introPhase === 'docking') {
      setIntroPhase('reveal');
    }
  };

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

  const isCenterPhase = introPhase === 'center';
  const isRevealPhase = introPhase === 'reveal';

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
      className={`relative flex flex-col w-full font-sans antialiased selection:bg-[#f59e0b] selection:text-[#472a00] overflow-x-hidden ${
        darkMode ? 'bg-[#051424] text-[#d4e4fa]' : 'bg-transparent text-[#0f172a]'
      } ${!isRevealPhase ? 'app-min-dvh app-max-dvh overflow-y-hidden' : 'app-min-dvh'}`}
    >
      {/* Classic Top Reading / Scroll Progress Hairline */}
      {isRevealPhase && !prefersReducedMotion && (
        <motion.div
          style={{ scaleX: smoothScrollProgress }}
          className="fixed top-0 left-0 right-0 h-[2.5px] z-[110] origin-left bg-gradient-to-r from-[#f59e0b] via-[#ffc174] to-[#56e5a9] pointer-events-none"
        />
      )}
      {/* Full-Screen Intro Curtain (Shown Automatically on First Open) */}
      <div
        onClick={handleSkipIntro}
        className={`welcome-intro-curtain fixed inset-0 z-[90] bg-[#051424] transition-opacity duration-700 ease-out ${
          isRevealPhase ? 'opacity-0 pointer-events-none' : 'opacity-100 cursor-pointer'
        }`}
        aria-hidden="true"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(36rem,92vw)] h-[min(36rem,92vw)] rounded-full bg-[#EAC15A]/[0.06] blur-3xl pointer-events-none" />
        {!isRevealPhase && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSkipIntro();
            }}
            className="welcome-skip-btn absolute bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1.25rem,env(safe-area-inset-right,0px))] sm:bottom-8 sm:right-8 px-4 py-2.5 text-xs font-medium text-[#94a3b8] hover:text-[#f8fafc] bg-[#0d1c2d]/90 hover:bg-[#122131] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Skip Intro
          </button>
        )}
      </div>

      {/* Top BrandMark Showcase + Theme Switcher & Sign In / Dashboard Button */}
      <div
        onClick={!isRevealPhase ? handleSkipIntro : undefined}
        className={`relative z-[100] w-full pt-[max(1.25rem,env(safe-area-inset-top,0px))] sm:pt-8 pb-3 sm:pb-4 safe-x-pad sm:px-6 flex flex-col items-center justify-center transition-colors duration-500 ${
          isRevealPhase ? 'bg-transparent' : 'welcome-intro-playing bg-transparent cursor-pointer'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto relative flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <div
            className={`flex flex-col items-center justify-center transition-transform duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isCenterPhase ? 'translate-y-[18dvh] sm:translate-y-[26dvh]' : 'translate-y-0'
            }`}
          >
            <div
              className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col items-center ${
                isCenterPhase
                  ? 'max-h-16 opacity-100 mb-2 sm:mb-3'
                  : 'max-h-0 opacity-0 mb-0 pointer-events-none'
              }`}
            >
              <span className="welcome-intro-heading text-base sm:text-lg md:text-xl font-medium tracking-[0.04em] text-[#e2e8f0] antialiased">
                Welcome to
              </span>
            </div>

            <div
              key={introReplayKey}
              className="flex items-center justify-center max-w-full"
              title={isRevealPhase ? 'Click to replay intro animation' : 'Skip Intro'}
            >
              <BrandMark
                showIcon
                showTagline
                animated={!isRevealPhase}
                align="center"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isRevealPhase) {
                    handleSkipIntro();
                  } else {
                    startIntroPlayback(true);
                  }
                }}
                svgClassName={`transition-[height] duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-w-[90vw] ${
                  isCenterPhase
                    ? 'h-20 sm:h-32 md:h-40 lg:h-48'
                    : 'h-14 sm:h-16 md:h-20'
                }`}
              />
            </div>
          </div>

          <div
            className={`sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 flex items-center gap-2.5 transition-all duration-500 ${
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
                  onToggleDarkMode();
                }}
                className={`h-11 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs ${
                  darkMode
                    ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.08] text-[#F8FAFC]'
                    : 'bg-white/60 backdrop-blur-2xl backdrop-saturate-[1.85] hover:bg-white/90 border-white/85 text-[#0f172a] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_6px_18px_-6px_rgba(15,35,66,0.10)]'
                }`}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <span className={`material-symbols-outlined text-[18px] ${darkMode ? 'text-[#f59e0b]' : 'text-amber-600'}`}>
                  {darkMode ? 'light_mode' : 'dark_mode'}
                </span>
                <span className="hidden md:inline">{darkMode ? 'Light' : 'Dark'}</span>
              </button>
            )}

            {userName ? (
              <div className="flex items-center gap-2 shrink-0">
                <motion.button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    launchSpom('dashboard');
                  }}
                  animate={{ backgroundColor: '#f59e0b', color: '#451a03' }}
                  whileHover={{ scale: 1.03, backgroundColor: '#fbbf24', color: '#451a03' }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  className="h-11 px-4 sm:px-5 rounded-xl text-xs sm:text-[13px] font-bold flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(245,158,11,0.45)] group cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-600 shrink-0" />
                  <span>Dashboard</span>
                  <span className="material-symbols-outlined text-[17px] transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </motion.button>

                {onTriggerSignOut && (
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTriggerSignOut();
                    }}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className={`h-11 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
                      darkMode
                        ? 'bg-[#0d1c2d] hover:bg-rose-500/15 border-rose-500/30 hover:border-rose-400/60 text-rose-300'
                        : 'bg-white/75 backdrop-blur-2xl hover:bg-rose-50 border-rose-200 text-rose-700 shadow-xs'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">logout</span>
                    <span className="hidden sm:inline">{isSigningOut ? 'Signing out...' : 'Sign Out'}</span>
                  </button>
                )}
              </div>
            ) : (
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onTriggerSignIn) {
                    onTriggerSignIn();
                  } else {
                    launchSpom('dashboard');
                  }
                }}
                animate={{ backgroundColor: '#f59e0b', color: '#451a03' }}
                whileHover={{ scale: 1.03, backgroundColor: '#fbbf24', color: '#451a03' }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="h-11 px-5 rounded-xl text-xs sm:text-[13px] font-bold flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(245,158,11,0.45)] group cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">login</span>
                <span>Sign In</span>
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

        {/* TOP SECTION 1: Core Exam Practice, Crux Notes & SPOM Hero */}
        <section className="relative w-full safe-x-pad sm:px-6 pt-4 sm:pt-6 pb-10 sm:pb-12 overflow-hidden">
          {/* Subtle Ambient Breathing Halo */}
          <div
            aria-hidden="true"
            className="pa-ambient-glow absolute -top-24 left-1/4 w-[28rem] h-[18rem] rounded-full bg-[#f59e0b]/[0.07] blur-3xl"
          />

          <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Left Column: Core Exam Practice, Crux Notes & Revision Pitch */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  transition={{ duration: 0.55, delay: 0.04, ease: CLASSIC_EASE }}
                  className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide"
                >
                  <span className="inline-flex items-center gap-1.5 text-[#56e5a9]">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span>Now Open · CA Final SPOM Set A &amp; Set B</span>
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-[#ffc174]">Chapter Notes · Case MCQs · Mock Tests</span>
                </motion.div>

                <motion.h1
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                  transition={{ duration: 0.62, delay: 0.11, ease: CLASSIC_EASE }}
                  className="text-3xl sm:text-4xl xl:text-[42px] xl:leading-[50px] font-extrabold text-[#F8FAFC] leading-tight tracking-[-0.025em] [text-wrap:balance]"
                >
                  Revise notes, solve case MCQs, and take timed mocks in one study space.
                  <span className="block text-[#f59e0b] mt-1.5">
                    Built for CA Final SPOM Set A &amp; Set B.
                  </span>
                </motion.h1>

                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  transition={{ duration: 0.6, delay: 0.18, ease: CLASSIC_EASE }}
                  className="text-[15px] sm:text-[16px] leading-[25px] text-[#d8c3ad] max-w-2xl"
                >
                  Read short <strong className="text-[#F8FAFC] font-semibold">chapter summaries</strong>, practise exam-style <strong className="text-[#F8FAFC] font-semibold">case scenarios and MCQs</strong>, check legal limits and costing formulas with <strong className="text-[#F8FAFC] font-semibold">calculators and flashcards</strong>, and test yourself with <strong className="text-[#F8FAFC] font-semibold">timed mock exams</strong>.
                </motion.p>

                {/* Primary Actions: Exam Practice & Chapter Notes Front-and-Center */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  transition={{ duration: 0.58, delay: 0.25, ease: CLASSIC_EASE }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 w-full"
                >
                  <motion.button
                    type="button"
                    onClick={() => launchSpom('practice', undefined, { practiceView: 'cases' })}
                    animate={{ backgroundColor: '#f59e0b', color: '#451a03' }}
                    whileHover={{ scale: 1.02, backgroundColor: '#fbbf24', color: '#451a03' }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="h-12 px-5 rounded-xl text-[13px] font-bold flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(245,158,11,0.4)] group cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[19px]">quiz</span>
                    <span>Practise Case MCQs</span>
                    <span className="material-symbols-outlined text-[17px] transition-transform group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => launchSpom('revision', undefined, { revisionView: 'study' })}
                    animate={{ backgroundColor: cardSurfaceBg, color: secondaryBtnText }}
                    whileHover={{ scale: 1.02, backgroundColor: cardSurfaceHoverBg, color: secondaryBtnHoverText }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className={`h-12 px-5 rounded-xl text-[13px] font-semibold border flex items-center justify-center gap-2 group cursor-pointer whitespace-nowrap ${
                      darkMode ? 'border-white/[0.06]' : 'backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_8px_22px_-8px_rgba(15,35,66,0.12)]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[19px] text-[#7bd0ff]">menu_book</span>
                    <span>Read Chapter Notes</span>
                    <span className="material-symbols-outlined text-[17px] text-[#7bd0ff] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </motion.button>
                </motion.div>

                {/* Quick Access Strip: Timed Mock & Flashcards */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  transition={{ duration: 0.56, delay: 0.31, ease: CLASSIC_EASE }}
                  className={`mt-1 px-4 py-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    darkMode
                      ? 'bg-[#0b1f33]/90 border-amber-400/35 text-slate-200'
                      : 'bg-amber-50/90 border-amber-300 text-slate-800 shadow-xs'
                  }`}
                >
                  <div className="text-xs leading-relaxed">
                    <span className={`font-bold ${darkMode ? 'text-amber-300' : 'text-amber-800'}`}>
                      Short on time?
                    </span>{' '}
                    <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>
                      Take a 25-minute mock test or flip through quick revision flashcards.
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => launchSpom('mock')}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Take Mock Test
                    </button>
                    <button
                      type="button"
                      onClick={() => launchSpom('revision', undefined, { revisionView: 'flashcards' })}
                      className={`px-3 py-1.5 rounded-lg border font-bold text-xs whitespace-nowrap cursor-pointer transition-colors ${
                        darkMode
                          ? 'bg-[#122131] hover:bg-[#172a3e] border-white/[0.12] text-[#F8FAFC]'
                          : 'bg-white hover:bg-slate-50 border-amber-300 text-slate-900'
                      }`}
                    >
                      Open Flashcards
                    </button>
                  </div>
                </motion.div>
              </div>

              {/* 3 Core Study Areas */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                {[
                  {
                    title: 'Chapter Summary Notes',
                    sub: 'Key sections, formulas & limits',
                    color: 'text-[#F8FAFC]',
                    onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
                  },
                  {
                    title: 'Case Scenarios & MCQs',
                    sub: '80+ case studies & 800+ MCQs',
                    color: 'text-[#56e5a9]',
                    onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
                  },
                  {
                    title: 'Timed Mocks & Cards',
                    sub: '25-min mock · 220+ flashcards',
                    color: 'text-[#7bd0ff]',
                    onClick: () => launchSpom('mock')
                  }
                ].map((pillar, idx) => (
                  <motion.div
                    key={pillar.title}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={isRevealPhase ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    transition={{ duration: 0.52, delay: 0.35 + idx * 0.06, ease: CLASSIC_EASE }}
                    onClick={pillar.onClick}
                    className={`p-4 rounded-xl border flex flex-col justify-center cursor-pointer transition-colors ${
                      darkMode
                        ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.06]'
                        : 'bg-white/56 hover:bg-white/85 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_10px_28px_-10px_rgba(15,35,66,0.12)]'
                    }`}
                  >
                    <span className={`text-base font-bold ${pillar.color} tabular-nums`}>
                      {pillar.title}
                    </span>
                    <span className="text-xs text-[#94a3b8] mt-1">
                      {pillar.sub}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right Column: Closed-Loop Study & Exam Practice Workflow */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.985 }}
              animate={isRevealPhase ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 22, scale: 0.985 }}
              transition={{ duration: 0.68, delay: 0.16, ease: CLASSIC_EASE }}
              className="lg:col-span-5 flex"
            >
              <div className={`w-full rounded-2xl border p-6 flex flex-col justify-between gap-5 relative overflow-hidden ${
                darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/58 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_16px_38px_-12px_rgba(15,35,66,0.14)]'
              }`}>
                <div className={`relative z-10 flex items-center justify-between gap-3 border-b pb-3.5 ${
                  darkMode ? 'border-white/[0.06]' : 'border-[#e2e8f0]'
                }`}>
                  <span className="text-xs font-bold text-[#F8FAFC] tracking-wide">
                    How You Prepare Here
                  </span>
                  <span className="text-[#56e5a9] text-xs font-semibold">
                    4 Simple Steps
                  </span>
                </div>

                <div className="relative z-10 flex-1 flex flex-col justify-between gap-2.5">
                  {[
                    {
                      title: '1. Read Chapter Notes',
                      sub: 'Short summaries, section charts & key formulas',
                      tag: 'Notes',
                      tagColor: 'text-[#ffc174]',
                      tile: 'pa-tile pa-tile-amber',
                      icon: 'menu_book',
                      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
                    },
                    {
                      title: '2. Solve Cases & MCQs',
                      sub: 'Case scenarios & chapter questions with explanations',
                      tag: '800+ MCQs',
                      tagColor: 'text-[#56e5a9]',
                      tile: 'pa-tile pa-tile-sky',
                      icon: 'quiz',
                      onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
                    },
                    {
                      title: '3. Revise with Mocks & Cards',
                      sub: 'Timed mock tests and quick-flip flashcards',
                      tag: 'Mock Test',
                      tagColor: 'text-[#7bd0ff]',
                      tile: 'pa-tile pa-tile-emerald',
                      icon: 'timer',
                      onClick: () => launchSpom('mock')
                    },
                    {
                      title: '4. Check Progress & Save PDFs',
                      sub: 'See pending chapters, saved questions & A4 PDFs',
                      tag: 'Cloud Sync',
                      tagColor: 'text-[#ffc174]',
                      tile: 'pa-tile pa-tile-amber',
                      icon: 'insights',
                      onClick: () => launchSpom('dashboard')
                    }
                  ].map((step, idx) => (
                    <motion.div
                      key={step.title}
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
                      animate={isRevealPhase ? { opacity: 1, x: 0 } : { opacity: 0, x: 14 }}
                      whileHover={prefersReducedMotion ? undefined : { x: 4 }}
                      transition={{ duration: 0.5, delay: 0.26 + idx * 0.075, ease: CLASSIC_EASE }}
                      onClick={step.onClick}
                      className={`p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer group ${
                        darkMode
                          ? 'bg-[#122131] hover:bg-[#172a3e] border-white/[0.04]'
                          : 'bg-white/60 hover:bg-white/90 border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${step.tile}`}>
                          <span className="material-symbols-outlined text-[18px]">{step.icon}</span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#F8FAFC] truncate">
                            {step.title}
                          </div>
                          <div className="text-xs text-[#94a3b8] truncate">
                            {step.sub}
                          </div>
                        </div>
                      </div>
                      <span className={`text-xs font-bold ${step.tagColor} shrink-0`}>
                        {step.tag}
                      </span>
                    </motion.div>
                  ))}
                </div>

                <div className={`relative z-10 flex items-center justify-between px-4 py-3 border rounded-xl gap-3 ${
                  darkMode ? 'bg-[#051424]/80 border-white/[0.05]' : 'bg-white/55 backdrop-blur-md border-white/80'
                }`}>
                  <BrandMark
                    size="sm"
                    showIcon
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  />
                  <div className="text-right shrink-0">
                    <span className="text-[11px] text-[#56e5a9] font-bold block">
                      SPOM Set A &amp; Set B Ready
                    </span>
                    <span className="text-xs text-[#d8c3ad] font-medium block">
                      Notes · MCQs · Mock Tests
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* TOP SECTION 2: What You Get Inside the Study Space */}
        <section className="w-full px-6 py-10 bg-transparent" id="features-grid">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.58, ease: CLASSIC_EASE }}
              className="flex flex-col lg:flex-row lg:items-end justify-between mb-7 gap-5 text-left"
            >
              <div>
                <div className="inline-flex items-center gap-2 text-[#56e5a9] text-xs font-bold tracking-wide mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Available Now for SPOM</span>
                </div>
                <h2 className="text-2xl sm:text-[28px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                  What You Get Inside the Study Space
                </h2>
                <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1 max-w-xl">
                  Practical tools to read chapters quickly, practise case-based questions, and keep track of what you still need to revise.
                </p>
              </div>

              <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl border shrink-0 w-full sm:w-auto self-start lg:self-end ${
                darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-slate-200/60 backdrop-blur-md border-white/75 shadow-inner'
              }`}>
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
                      className={`relative px-3.5 py-2 text-xs rounded-lg font-bold cursor-pointer whitespace-nowrap text-center transition-colors ${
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

            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch text-left"
            >
              <AnimatePresence mode="popLayout">
                {(spomFilter === 'all'
                  ? liveSpomWorkbenches
                  : liveSpomWorkbenches.filter((item) => item.category === spomFilter)
                ).map((item, idx) => (
                  <motion.div
                    layout
                    key={item.title}
                    onClick={item.onClick}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1, backgroundColor: cardSurfaceBg }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
                    whileHover={
                      prefersReducedMotion
                        ? { backgroundColor: cardSurfaceHoverBg }
                        : { y: -4, backgroundColor: cardSurfaceHoverBg }
                    }
                    whileTap={{ scale: 0.99 }}
                    transition={{
                      opacity: { duration: 0.32, delay: idx * 0.03, ease: CLASSIC_EASE },
                      y: { duration: 0.32, delay: idx * 0.03, ease: CLASSIC_EASE },
                      layout: { type: 'spring', stiffness: 380, damping: 30 },
                      default: { type: 'spring', stiffness: 360, damping: 24 }
                    }}
                    className={`h-full p-5 rounded-2xl border flex flex-col justify-between group cursor-pointer ${
                      darkMode
                        ? 'border-white/[0.06]'
                        : 'backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl ${item.accentBg} ${item.accentText} flex items-center justify-center shrink-0`}
                        >
                          <span className="material-symbols-outlined text-[21px]">{item.icon}</span>
                        </div>
                        <span className={`text-xs font-semibold ${item.accentText}`}>
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="text-[15px] leading-[21px] font-bold text-[#F8FAFC] group-hover:text-[#ffc174] transition-colors mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#7bd0ff] group-hover:text-[#ffc174] transition-colors">
                      <span>{item.footerLabel}</span>
                      <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
                        arrow_forward
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* TOP SECTION 3: Active SPOM Subject Tracks Strip (Set A, Set B & CBT Mock) */}
        <section className="w-full px-6 py-6 bg-transparent">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.58, ease: CLASSIC_EASE }}
            className="max-w-7xl mx-auto flex flex-col gap-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-2.5">
              <span className="text-xs font-bold text-[#56e5a9] tracking-wide">
                Subjects Available Right Now
              </span>
              <span className="text-xs text-[#94a3b8]">
                Free for students · Progress syncs across phone and laptop
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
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
                <motion.button
                  key={track.title}
                  type="button"
                  onClick={track.onClick}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  animate={{ backgroundColor: cardSurfaceBg }}
                  whileHover={
                    prefersReducedMotion
                      ? { backgroundColor: cardSurfaceHoverBg }
                      : { y: -3, backgroundColor: cardSurfaceHoverBg }
                  }
                  whileTap={{ scale: 0.99 }}
                  transition={{
                    opacity: { duration: 0.5, delay: idx * 0.065, ease: CLASSIC_EASE },
                    y: { duration: 0.5, delay: idx * 0.065, ease: CLASSIC_EASE },
                    default: { type: 'spring', stiffness: 400, damping: 22 }
                  }}
                  className={`h-full p-4 rounded-xl border flex flex-col items-start justify-between text-left cursor-pointer ${
                    darkMode
                      ? 'border-emerald-500/25 hover:border-emerald-400/50'
                      : 'backdrop-blur-2xl backdrop-saturate-[1.85] border-emerald-300/80 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_10px_28px_-10px_rgba(15,35,66,0.12)]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#F8FAFC]">
                      {track.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold uppercase tracking-wider text-[#56e5a9] shrink-0">
                      Live
                    </span>
                  </div>
                  <span className="text-xs text-[#94a3b8] mt-1.5 line-clamp-2 w-full">
                    {track.detail}
                  </span>
                </motion.button>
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
          className="w-full px-4 sm:px-6 pt-12 pb-16 border-t border-white/[0.08]"
        >
          <div className="max-w-7xl mx-auto space-y-12">
            {/* Prominent RELEASING SOON Banner */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.99 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.65, ease: CLASSIC_EASE }}
              className={`rounded-2xl border p-6 sm:p-8 lg:p-10 relative overflow-hidden text-left ${
                darkMode
                  ? 'bg-gradient-to-br from-[#0f2238] via-[#0d1c2d] to-[#081523] border-amber-400/40 shadow-[0_0_40px_-12px_rgba(245,158,11,0.22)]'
                  : 'bg-gradient-to-br from-amber-50/95 via-white/90 to-sky-50/90 border-amber-300 shadow-lg'
              }`}
            >
              <div
                aria-hidden="true"
                className="pa-ambient-glow absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#f59e0b]/[0.09] blur-3xl"
              />
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <div className="inline-flex flex-wrap items-center gap-2">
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
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#d8c3ad]">
                    <strong className="text-[#F8FAFC] font-semibold">CA Final SPOM Set A and Set B</strong> are ready to use above. Next, we are adding daily study schedules, a lecture study timer, R1 to R3 revision logs, past papers, and 1.5-day exam plans for <strong className="text-[#ffc174] font-semibold">CA and CMA Foundation, Intermediate, and Final</strong>.
                  </p>
                </div>

                <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <div
                    className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                      darkMode
                        ? 'bg-[#051424]/80 border-amber-400/30 text-[#ffc174]'
                        : 'bg-amber-50 border-amber-300 text-amber-900'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">upcoming</span>
                    <span>Foundation · Intermediate · Final</span>
                  </div>
                  <div
                    className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                      darkMode
                        ? 'bg-[#051424]/80 border-white/[0.08] text-[#7bd0ff]'
                        : 'bg-sky-50 border-sky-200 text-sky-900'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">layers</span>
                    <span>8 Study Tools · R1 to R3 Logs</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Upcoming Supported Professional Streams (Under Coming Soon Banner) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.58, ease: CLASSIC_EASE }}
              className="flex flex-col gap-3.5 text-left"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-2.5">
                <span className="text-xs font-bold text-[#ffc174] tracking-wide">
                  Courses Coming Soon
                </span>
                <span className="text-xs text-[#94a3b8]">
                  For CA (ICAI) and CMA (ICMAI) students across all three levels
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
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
                    style={{ backgroundColor: cardSurfaceBg }}
                    className={`h-full p-4 rounded-xl border flex flex-col items-start justify-between text-left pa-card-lift ${
                      darkMode
                        ? 'border-white/[0.06]'
                        : 'backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_10px_28px_-10px_rgba(15,35,66,0.12)]'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#F8FAFC]">
                        {stream.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-bold uppercase tracking-wider text-[#ffc174] shrink-0">
                        Coming Soon
                      </span>
                    </div>
                    <span className="text-xs text-[#94a3b8] mt-1.5 line-clamp-2 w-full">
                      {stream.detail}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Upcoming CA & CMA Core Preparation Modules (4x2 Grid Under Releasing Soon Banner) */}
            <div className="text-left">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.58, ease: CLASSIC_EASE }}
                className="flex flex-col lg:flex-row lg:items-end justify-between mb-7 gap-5"
              >
                <div>
                  <div className="inline-flex items-center gap-2 text-[#ffc174] text-xs font-bold tracking-wide mb-1">
                    <span>In Progress · Coming Soon</span>
                  </div>
                  <h3 className="text-2xl sm:text-[28px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                    Tools Being Built for Full CA &amp; CMA Papers
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1 max-w-xl">
                    Eight practical tools to replace scattered Excel trackers and keep your daily study organized.
                  </p>
                </div>

                <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl border shrink-0 w-full sm:w-auto self-start lg:self-end ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-slate-200/60 backdrop-blur-md border-white/75 shadow-inner'
                }`}>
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
                        className={`relative px-3.5 py-2 text-xs rounded-lg font-bold cursor-pointer whitespace-nowrap text-center transition-colors ${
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

              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch"
              >
                <AnimatePresence mode="popLayout">
                  {(upcomingFilter === 'all'
                    ? upcomingCaCmaModules
                    : upcomingCaCmaModules.filter((item) => item.category === upcomingFilter)
                  ).map((item, idx) => (
                    <motion.div
                      layout
                      key={item.title}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
                      transition={{
                        opacity: { duration: 0.32, delay: idx * 0.03, ease: CLASSIC_EASE },
                        y: { duration: 0.32, delay: idx * 0.03, ease: CLASSIC_EASE },
                        layout: { type: 'spring', stiffness: 380, damping: 30 }
                      }}
                      style={{ backgroundColor: cardSurfaceBg }}
                      className={`h-full p-5 rounded-2xl border flex flex-col justify-between pa-card-lift group ${
                        darkMode
                          ? 'border-white/[0.06]'
                          : 'backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3.5">
                          <div
                            className={`w-10 h-10 rounded-xl ${item.accentBg} ${item.accentText} flex items-center justify-center shrink-0`}
                          >
                            <span className="material-symbols-outlined text-[21px]">{item.icon}</span>
                          </div>
                          <span className={`text-xs font-semibold ${item.accentText}`}>
                            {item.badge}
                          </span>
                        </div>
                        <h4 className="text-[15px] leading-[21px] font-bold text-[#F8FAFC] mb-1.5">
                          {item.title}
                        </h4>
                        <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#ffc174]">
                        <span>Coming Soon</span>
                        <span className="material-symbols-outlined text-[16px]">
                          schedule
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Upcoming 3-Phase CA & CMA Preparation Lifecycle (Under Releasing Soon Banner) */}
            <motion.div
              id="preparation-phases"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, ease: CLASSIC_EASE }}
              className="text-left"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-7 gap-4">
                <div>
                  <div className="text-xs text-[#f59e0b] font-bold tracking-wide mb-1">
                    How Full-Course Prep Will Work · Coming Soon
                  </div>
                  <h3 className="text-2xl sm:text-[28px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                    From First Class to the Last 1.5 Days
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1 max-w-xl">
                    Built around the three stages every CA and CMA student actually goes through.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                <div className={`h-full p-6 rounded-2xl border flex flex-col justify-between pa-card-lift ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/56 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                }`}>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#f59e0b] tabular-nums">
                        1. First Reading
                      </span>
                      <span className="material-symbols-outlined text-[20px] text-[#f59e0b]">desktop_windows</span>
                    </div>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Finishing Classes &amp; Notes
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Cover lectures and concepts at a steady pace with daily chapter targets and organized notes.
                    </p>
                  </div>
                  <ul className="mt-5 pt-4 border-t border-white/[0.06] space-y-2 text-xs text-[#d4e4fa]">
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Study timer alongside classes</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Chapter notes &amp; video links in one place</span>
                    </li>
                  </ul>
                </div>

                <div className={`h-full p-6 rounded-2xl border flex flex-col justify-between pa-card-lift ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/56 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                }`}>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#7bd0ff] tabular-nums">
                        2. R1 to R3 Revisions
                      </span>
                      <span className="material-symbols-outlined text-[20px] text-[#7bd0ff]">military_tech</span>
                    </div>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Multiple Revisions &amp; Past Papers
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Build confidence across three revision rounds with past papers, RTPs, and bookmarked questions.
                    </p>
                  </div>
                  <ul className="mt-5 pt-4 border-t border-white/[0.06] space-y-2 text-xs text-[#d4e4fa]">
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Chapter-wise R1, R2, and R3 checklist</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Starred questions saved for quick review</span>
                    </li>
                  </ul>
                </div>

                <div className={`h-full p-6 rounded-2xl border flex flex-col justify-between pa-card-lift ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/56 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                }`}>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#56e5a9] tabular-nums">
                        3. Last 1.5 Days
                      </span>
                      <span className="material-symbols-outlined text-[20px] text-[#56e5a9]">bolt</span>
                    </div>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Before-Exam Revision Plan
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Walk into every paper with an hour-by-hour chapter plan for the 36 hours between exams.
                    </p>
                  </div>
                  <ul className="mt-5 pt-4 border-t border-white/[0.06] space-y-2 text-xs text-[#d4e4fa]">
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Hour-by-hour 1.5-day chapter slots</span>
                    </li>
                    <li className="flex items-center gap-2">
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
          className="w-full px-4 sm:px-6 py-12 sm:py-16 border-t border-white/[0.08]"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.68, ease: CLASSIC_EASE }}
              className={`rounded-2xl border p-6 sm:p-8 lg:p-10 relative overflow-hidden ${
                darkMode
                  ? 'bg-[#0d1c2d] border-white/[0.06]'
                  : 'bg-white/62 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_16px_38px_-12px_rgba(15,35,66,0.14)]'
              }`}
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
                      src={`${import.meta.env.BASE_URL}founder-photo.jpg`}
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

                  <h3 className="text-xl sm:text-2xl lg:text-[28px] lg:leading-[36px] font-bold text-[#F8FAFC] tracking-[-0.02em] [text-wrap:balance]">
                    Built from firsthand experience of preparing for professional exams.
                  </h3>

                  <blockquote className="text-[14px] sm:text-[15.5px] leading-[25px] text-[#d8c3ad] max-w-4xl">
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
