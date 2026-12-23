/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import BrandMark from './BrandMark';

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
  const [founderImgLoaded, setFounderImgLoaded] = useState(false);
  const dockTimerRef = React.useRef<number | null>(null);
  const revealTimerRef = React.useRef<number | null>(null);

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

    setIntroPhase('center');
    clearIntroTimers();

    dockTimerRef.current = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('docking');
    }, 7800);

    revealTimerRef.current = window.setTimeout(() => {
      markWelcomeIntroPlayed();
      setIntroPhase('reveal');
    }, 8450);

    return () => {
      clearIntroTimers();
    };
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

  const getSpomCardOpacity = (category: 'revision' | 'practice') => {
    if (spomFilter === 'all') return 'opacity-100';
    return spomFilter === category ? 'opacity-100' : 'opacity-40';
  };

  const getUpcomingCardOpacity = (category: 'core' | 'syllabus') => {
    if (upcomingFilter === 'all') return 'opacity-100';
    return upcomingFilter === category ? 'opacity-100' : 'opacity-40';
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
      title: 'Exam Practice & Case Arena',
      badge: '80+ Cases · 800+ MCQs',
      description:
        'Practise integrated exam-pattern case scenarios and chapter-wise MCQs with instant explanations & Examiner Trap warnings.',
      footerLabel: 'Start Exam Practice',
      icon: 'quiz',
      accentText: darkMode ? 'text-[#f59e0b]' : 'text-amber-700',
      accentBg: darkMode ? 'bg-[#f59e0b]/15' : 'bg-amber-50 border border-amber-200/80',
      category: 'practice',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
    },
    {
      title: 'Crux Notes & Revision Summaries',
      badge: 'High-Retention Notes',
      description:
        'Revise concise chapter crux notes, concept blueprints, and one-glance statutory time-limit & penalty charts.',
      footerLabel: 'Read Crux Notes',
      icon: 'menu_book',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: darkMode ? 'bg-[#ffc174]/15' : 'bg-amber-50 border border-amber-200/80',
      category: 'revision',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
    },
    {
      title: 'Timed CBT Mock Exam Engine',
      badge: 'Real Exam Simulation',
      description:
        'Simulate real countdown CBT exams with question navigation palette, review flags, and chapter accuracy scorecards.',
      footerLabel: 'Take Timed Mock Test',
      icon: 'timer',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: darkMode ? 'bg-[#7bd0ff]/15' : 'bg-sky-50 border border-sky-200/80',
      category: 'practice',
      onClick: () => launchSpom('mock')
    },
    {
      title: '3D Active Recall Flashcards',
      badge: '220+ Recall Cards',
      description:
        'Flip interactive 3D flashcards, rate concepts as Known or Still Learning, and run quick formula & section quizzes.',
      footerLabel: 'Open 3D Flashcards',
      icon: 'style',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: darkMode ? 'bg-[#56e5a9]/15' : 'bg-emerald-50 border border-emerald-200/80',
      category: 'revision',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'flashcards' })
    },
    {
      title: 'Interactive Formula & Limit Simulators',
      badge: '9 Live Simulators',
      description:
        'Test live numerical sensitivity on costing models and verify statutory legal thresholds & limits interactively.',
      footerLabel: 'Launch Simulators',
      icon: 'calculate',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: darkMode ? 'bg-[#7bd0ff]/15' : 'bg-sky-50 border border-sky-200/80',
      category: 'practice',
      onClick: () => launchSpom('sandbox')
    },
    {
      title: 'Accuracy Dashboard & Telemetry',
      badge: 'Live Analytics',
      description:
        'Track solved vs. pending questions, chapter completion rings, and subject-wise accuracy trends in real time.',
      footerLabel: 'View Accuracy Dashboard',
      icon: 'insights',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: darkMode ? 'bg-[#56e5a9]/15' : 'bg-emerald-50 border border-emerald-200/80',
      category: 'practice',
      onClick: () => launchSpom('dashboard')
    },
    {
      title: 'Saved Questions Vault & Notepad',
      badge: 'Exam-Eve Review',
      description:
        'Bookmark tricky MCQs into your personal revision vault and jot key takeaways in a persistent study notepad.',
      footerLabel: 'Open Saved Vault',
      icon: 'bookmarks',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: darkMode ? 'bg-[#ffc174]/15' : 'bg-amber-50 border border-amber-200/80',
      category: 'revision',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'saved' })
    },
    {
      title: 'One-Click A4 PDF Deck Exporter',
      badge: 'Print-Ready PDFs',
      description:
        'Download clean, formatted A4 PDF study handouts for case scenarios, crux summaries, and revision decks anytime.',
      footerLabel: 'Export PDF Handouts',
      icon: 'picture_as_pdf',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: darkMode ? 'bg-[#56e5a9]/15' : 'bg-emerald-50 border border-emerald-200/80',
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
      title: 'Focus Timer & Study Overlay',
      badge: 'Real-Time Sync',
      description:
        'Track study hours alongside lectures with an always-on timer that auto-logs your revision progress.',
      icon: 'timelapse',
      accentText: darkMode ? 'text-[#f59e0b]' : 'text-amber-700',
      accentBg: darkMode ? 'bg-[#f59e0b]/15' : 'bg-amber-50 border border-amber-200/80',
      category: 'core'
    },
    {
      title: 'Adaptive Study Planner',
      badge: 'Auto Roadmap',
      description:
        'Schedule daily targets and auto-generate your 1.5-day pre-exam revision plan from your exam dates.',
      icon: 'calendar_today',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: darkMode ? 'bg-[#ffc174]/15' : 'bg-amber-50 border border-amber-200/80',
      category: 'core'
    },
    {
      title: 'Multi-Stage Revision Tracker',
      badge: 'Baseline to R3',
      description:
        'Track chapter completion across initial study and three revision cycles for every paper.',
      icon: 'insights',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: darkMode ? 'bg-[#56e5a9]/15' : 'bg-emerald-50 border border-emerald-200/80',
      category: 'syllabus'
    },
    {
      title: 'Statutory Notes & Video Vault',
      badge: 'Curated Library',
      description:
        'Review concise statutory summaries paired with chapter-wise faculty revision lectures.',
      icon: 'menu_book',
      accentText: darkMode ? 'text-[#ffc174]' : 'text-amber-700',
      accentBg: darkMode ? 'bg-[#ffc174]/15' : 'bg-amber-50 border border-amber-200/80',
      category: 'syllabus'
    },
    {
      title: 'Past Paper & RTP Archive',
      badge: 'Chapter-Indexed',
      description:
        'Practice Past Papers, RTPs, and MTPs with priority bookmarking for exam-eve review.',
      icon: 'library_books',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: darkMode ? 'bg-[#7bd0ff]/15' : 'bg-sky-50 border border-sky-200/80',
      category: 'syllabus'
    },
    {
      title: 'Timed Practice Arena',
      badge: 'Exam Simulation',
      description:
        'Build exam speed with timed MCQs, case scenarios, and daily answer-writing drills.',
      icon: 'history_edu',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: darkMode ? 'bg-[#7bd0ff]/15' : 'bg-sky-50 border border-sky-200/80',
      category: 'syllabus'
    },
    {
      title: 'Instant Syllabus Search',
      badge: 'Quick Lookup',
      description:
        'Jump directly to any Accounting or Auditing Standard, tax section, or chapter across your syllabus.',
      icon: 'search',
      accentText: darkMode ? 'text-[#7bd0ff]' : 'text-sky-700',
      accentBg: darkMode ? 'bg-[#7bd0ff]/15' : 'bg-sky-50 border border-sky-200/80',
      category: 'core'
    },
    {
      title: 'Rest & Peer Network',
      badge: 'Balanced Pace',
      description:
        'Sustain daily momentum with guided rest timers, sleep logs, and an accountability peer group.',
      icon: 'self_improvement',
      accentText: darkMode ? 'text-[#56e5a9]' : 'text-emerald-700',
      accentBg: darkMode ? 'bg-[#56e5a9]/15' : 'bg-emerald-50 border border-emerald-200/80',
      category: 'core'
    }
  ];

  return (
    <div
      className={`relative flex flex-col w-full font-sans antialiased selection:bg-[#f59e0b] selection:text-[#472a00] overflow-x-hidden ${
        darkMode ? 'bg-[#051424] text-[#d4e4fa]' : 'bg-transparent text-[#0f172a]'
      } ${!isRevealPhase ? 'app-min-dvh app-max-dvh overflow-y-hidden' : 'app-min-dvh'}`}
    >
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

            <div className="flex items-center justify-center max-w-full">
              <BrandMark
                showIcon
                showTagline
                animated={!isRevealPhase}
                align="center"
                onClick={!isRevealPhase ? handleSkipIntro : () => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Left Column: Core Exam Practice, Crux Notes & Revision Pitch */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide">
                  <span className="inline-flex items-center gap-1.5 text-[#56e5a9]">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span>Live Now · CA Final SPOM Set A &amp; Set B</span>
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-[#ffc174]">Exam Practice · Crux Notes · CBT Mocks</span>
                </div>

                <h1 className="text-3xl sm:text-4xl xl:text-[42px] xl:leading-[50px] font-extrabold text-[#F8FAFC] leading-tight tracking-[-0.025em] [text-wrap:balance]">
                  High-focus exam practice, crux notes &amp; active recall in one workspace.
                  <span className="block text-[#f59e0b] mt-1.5">
                    Live now for CA Final SPOM Set A &amp; Set B.
                  </span>
                </h1>

                <p className="text-[15px] sm:text-[16px] leading-[25px] text-[#d8c3ad] max-w-2xl">
                  Revise faster with concise <strong className="text-[#F8FAFC] font-semibold">crux notes</strong>, drill exam-pattern <strong className="text-[#F8FAFC] font-semibold">case scenarios &amp; MCQs</strong>, test conceptual clarity on <strong className="text-[#F8FAFC] font-semibold">interactive simulators &amp; 3D flashcards</strong>, and benchmark your speed with <strong className="text-[#F8FAFC] font-semibold">timed CBT mock tests</strong>.
                </p>

                {/* Primary Actions: Exam Practice & Crux Notes Front-and-Center */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 max-w-xl">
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
                    <span>Start Exam Practice</span>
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
                    <span>Open Crux Notes</span>
                    <span className="material-symbols-outlined text-[17px] text-[#7bd0ff] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </motion.button>
                </div>

                {/* Quick Access Strip: Timed Mock, 3D Flashcards, Set A & Set B */}
                <div
                  className={`mt-1 px-4 py-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    darkMode
                      ? 'bg-[#0b1f33]/90 border-amber-400/35 text-slate-200'
                      : 'bg-amber-50/90 border-amber-300 text-slate-800 shadow-xs'
                  }`}
                >
                  <div className="text-xs leading-relaxed">
                    <span className={`font-bold ${darkMode ? 'text-amber-300' : 'text-amber-800'}`}>
                      Quick-launch study modes:
                    </span>{' '}
                    <span className={darkMode ? 'text-slate-300' : 'text-slate-700'}>
                      Jump directly to CBT mocks, 3D flashcards, or your SPOM subject syllabus.
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => launchSpom('mock')}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Timed CBT Mock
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
                      3D Flashcards
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 Top Study Capabilities Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div
                  onClick={() => launchSpom('revision', undefined, { revisionView: 'study' })}
                  className={`p-4 rounded-xl border flex flex-col justify-center cursor-pointer transition-colors ${
                    darkMode ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.06]' : 'bg-white/56 hover:bg-white/85 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_10px_28px_-10px_rgba(15,35,66,0.12)]'
                  }`}
                >
                  <span className="text-base font-bold text-[#F8FAFC] tabular-nums">
                    Crux Notes &amp; Charts
                  </span>
                  <span className="text-xs text-[#94a3b8] mt-1">
                    Concise Summaries &amp; Limits
                  </span>
                </div>
                <div
                  onClick={() => launchSpom('practice', undefined, { practiceView: 'cases' })}
                  className={`p-4 rounded-xl border flex flex-col justify-center cursor-pointer transition-colors ${
                    darkMode ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.06]' : 'bg-white/56 hover:bg-white/85 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_10px_28px_-10px_rgba(15,35,66,0.12)]'
                  }`}
                >
                  <span className="text-base font-bold text-[#56e5a9] tabular-nums">
                    Exam Practice Arena
                  </span>
                  <span className="text-xs text-[#94a3b8] mt-1">
                    80+ Cases &amp; 800+ Exam MCQs
                  </span>
                </div>
                <div
                  onClick={() => launchSpom('mock')}
                  className={`p-4 rounded-xl border flex flex-col justify-center cursor-pointer transition-colors ${
                    darkMode ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.06]' : 'bg-white/56 hover:bg-white/85 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_10px_28px_-10px_rgba(15,35,66,0.12)]'
                  }`}
                >
                  <span className="text-base font-bold text-[#7bd0ff] tabular-nums">
                    CBT Mocks &amp; Recall
                  </span>
                  <span className="text-xs text-[#94a3b8] mt-1">
                    25-Min Mock · 220+ 3D Cards
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Closed-Loop Study & Exam Practice Workflow */}
            <div className="lg:col-span-5 flex">
              <div className={`w-full rounded-2xl border p-6 flex flex-col justify-between gap-5 relative overflow-hidden ${
                darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/58 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_16px_38px_-12px_rgba(15,35,66,0.14)]'
              }`}>
                <div className={`relative z-10 flex items-center justify-between gap-3 border-b pb-3.5 ${
                  darkMode ? 'border-white/[0.06]' : 'border-[#e2e8f0]'
                }`}>
                  <span className="text-xs font-bold text-[#F8FAFC] tracking-wide">
                    Study &amp; Exam Workflow
                  </span>
                  <span className="text-[#56e5a9] text-xs font-semibold">
                    Closed-Loop System
                  </span>
                </div>

                <div className="relative z-10 grid grid-cols-1 gap-3 my-auto">
                  <div
                    onClick={() => launchSpom('revision', undefined, { revisionView: 'study' })}
                    className={`p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      darkMode
                        ? 'bg-[#122131] hover:bg-[#172a3e] border-white/[0.04]'
                        : 'bg-white/60 hover:bg-white/90 border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        darkMode ? 'bg-[#f59e0b]/15 text-[#f59e0b]' : 'bg-amber-50 border border-amber-200/80 text-amber-700'
                      }`}>
                        <span className="material-symbols-outlined text-[18px]">menu_book</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#F8FAFC] truncate">
                          01. Revise Crux Notes
                        </div>
                        <div className="text-xs text-[#94a3b8] truncate">
                          Concise chapter summaries, blueprints &amp; limit charts
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#ffc174] shrink-0">
                      Quick Read
                    </span>
                  </div>

                  <div
                    onClick={() => launchSpom('practice', undefined, { practiceView: 'cases' })}
                    className={`p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      darkMode
                        ? 'bg-[#122131] hover:bg-[#172a3e] border-white/[0.04]'
                        : 'bg-white/60 hover:bg-white/90 border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        darkMode ? 'bg-[#7bd0ff]/15 text-[#7bd0ff]' : 'bg-sky-50 border border-sky-200/80 text-sky-700'
                      }`}>
                        <span className="material-symbols-outlined text-[18px]">quiz</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#F8FAFC] truncate">
                          02. Exam Practice &amp; Cases
                        </div>
                        <div className="text-xs text-[#94a3b8] truncate">
                          Integrated case scenarios, MCQs &amp; live simulators
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#56e5a9] shrink-0">800+ MCQs</span>
                  </div>

                  <div
                    onClick={() => launchSpom('mock')}
                    className={`p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      darkMode
                        ? 'bg-[#122131] hover:bg-[#172a3e] border-white/[0.04]'
                        : 'bg-white/60 hover:bg-white/90 border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        darkMode ? 'bg-[#56e5a9]/15 text-[#56e5a9]' : 'bg-emerald-50 border border-emerald-200/80 text-emerald-700'
                      }`}>
                        <span className="material-symbols-outlined text-[18px]">timer</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#F8FAFC] truncate">
                          03. Timed Mocks &amp; Recall
                        </div>
                        <div className="text-xs text-[#94a3b8] truncate">
                          25-min CBT mock exams, 3D flashcards &amp; analytics
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#7bd0ff] shrink-0">Exam-Ready</span>
                  </div>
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
                      SPOM Set A &amp; Set B Live
                    </span>
                    <span className="text-xs text-[#d8c3ad] font-medium block">
                      Notes · Practice · Mocks
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TOP SECTION 2: Core Study & Exam Practice Suite (4x2 Focus Top Position Grid) */}
        <section className="w-full px-6 py-10 bg-transparent" id="features-grid">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-7 gap-5 text-left">
              <div>
                <div className="inline-flex items-center gap-2 text-[#56e5a9] text-xs font-bold tracking-wide mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Published &amp; Live Study Suite</span>
                </div>
                <h2 className="text-2xl sm:text-[28px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                  Exam Practice, Crux Notes &amp; Revision Tools
                </h2>
                <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1 max-w-xl">
                  Everything you need in one place—concise crux notes, exam-pattern case &amp; MCQ practice, timed CBT mocks, 3D flashcards, and interactive simulators.
                </p>
              </div>

              <div className={`grid grid-cols-3 gap-1.5 p-1 rounded-xl border shrink-0 self-start lg:self-end ${
                darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-slate-200/60 backdrop-blur-md border-white/75 shadow-inner'
              }`}>
                {[
                  { id: 'all' as const, label: 'All Tools' },
                  { id: 'practice' as const, label: 'Exam Practice' },
                  { id: 'revision' as const, label: 'Crux & Recall' }
                ].map((tab) => (
                  <motion.button
                    key={tab.id}
                    type="button"
                    onClick={() => setSpomFilter(tab.id)}
                    animate={{
                      backgroundColor: spomFilter === tab.id ? '#f59e0b' : 'rgba(18, 33, 49, 0)',
                      color: spomFilter === tab.id ? '#451a03' : secondaryBtnText
                    }}
                    whileHover={{
                      backgroundColor: spomFilter === tab.id ? '#fbbf24' : cardSurfaceHoverBg,
                      color: spomFilter === tab.id ? '#451a03' : secondaryBtnHoverText
                    }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="px-3.5 py-2 text-xs rounded-lg font-semibold cursor-pointer whitespace-nowrap text-center"
                  >
                    {tab.label}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch text-left">
              {liveSpomWorkbenches.map((item) => (
                <motion.div
                  key={item.title}
                  onClick={item.onClick}
                  animate={{ backgroundColor: cardSurfaceBg }}
                  whileHover={{ scale: 1.015, backgroundColor: cardSurfaceHoverBg }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className={`h-full p-5 rounded-2xl border flex flex-col justify-between group cursor-pointer transition-opacity ${
                    darkMode
                      ? 'border-white/[0.06]'
                      : 'backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                  } ${getSpomCardOpacity(item.category)}`}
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
            </div>
          </div>
        </section>

        {/* TOP SECTION 3: Active SPOM Subject Tracks Strip (Set A, Set B & CBT Mock) */}
        <section className="w-full px-6 py-6 bg-transparent">
          <div className="max-w-7xl mx-auto flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-2.5">
              <span className="text-xs font-bold text-[#56e5a9] tracking-wide">
                Published &amp; Live SPOM Subjects
              </span>
              <span className="text-xs text-[#94a3b8]">
                100% Free Student Access · Cloud Progress Sync Across Devices
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
              {[
                {
                  title: 'SPOM Set A · Corporate & Economic Laws',
                  detail:
                    '14 chapters covering Directors, Managerial Personnel, Board Powers, SEBI, FEMA, FCRA & IBC with 5 legal calculators.',
                  onClick: () => jumpToSpomSyllabus('setA')
                },
                {
                  title: 'SPOM Set B · Strategic Cost & Performance Mgmt.',
                  detail:
                    '10 modules covering Lean Systems, Cost of Quality, Target Costing, Relevant Costing, Transfer Pricing & Balanced Scorecard.',
                  onClick: () => jumpToSpomSyllabus('setB')
                },
                {
                  title: '25-Min CBT Mock & 9 Live Simulators',
                  detail:
                    'Countdown CBT mock engine with question palette, review flags, chapter accuracy scorecards & interactive sensitivity sandboxes.',
                  onClick: () => launchSpom('mock')
                }
              ].map((track) => (
                <motion.button
                  key={track.title}
                  type="button"
                  onClick={track.onClick}
                  animate={{ backgroundColor: cardSurfaceBg }}
                  whileHover={{ scale: 1.015, backgroundColor: cardSurfaceHoverBg }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 22 }}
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
          </div>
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
            <div
              className={`rounded-2xl border p-6 sm:p-8 lg:p-10 relative overflow-hidden text-left ${
                darkMode
                  ? 'bg-gradient-to-br from-[#0f2238] via-[#0d1c2d] to-[#081523] border-amber-400/40 shadow-[0_0_40px_-12px_rgba(245,158,11,0.22)]'
                  : 'bg-gradient-to-br from-amber-50/95 via-white/90 to-sky-50/90 border-amber-300 shadow-lg'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <div className="inline-flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#f59e0b] text-[#451a03] text-xs font-extrabold uppercase tracking-wider shadow-xs">
                      Releasing Soon
                    </span>
                    <span className="text-xs font-bold text-[#ffc174] tracking-wide">
                      Full CA (ICAI) &amp; CMA (ICMAI) Preparation Workspace
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F8FAFC] tracking-[-0.02em] leading-tight">
                    Expanding Beyond SPOM: Complete CA &amp; CMA Exam Execution Suite
                  </h2>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#d8c3ad]">
                    While <strong className="text-[#F8FAFC] font-semibold">CA Final SPOM Set A &amp; Set B</strong> are live above, all full-course CA &amp; CMA modules below—study planning, focus timer overlay, R1–R3 multi-cycle revision tracking, RTP/MTP archives, and 1.5-day sprint schedules—are <strong className="text-[#ffc174] font-semibold">releasing soon</strong> across Foundation, Intermediate, and Final levels.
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
                </div>
              </div>
            </div>

            {/* Upcoming Supported Professional Streams (Under Releasing Soon Banner) */}
            <div className="flex flex-col gap-3.5 text-left">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-2.5">
                <span className="text-xs font-bold text-[#ffc174] tracking-wide">
                  Upcoming Professional Streams · Releasing Soon
                </span>
                <span className="text-xs text-[#94a3b8]">
                  Full CA (ICAI) &amp; CMA (ICMAI) Curriculum Across All Levels
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
                {[
                  {
                    title: 'CA / CMA Foundation',
                    detail:
                      'Core foundation subjects covering accounting, business laws, quantitative aptitude & economics.'
                  },
                  {
                    title: 'CA / CMA Inter',
                    detail:
                      'CA Intermediate and CMA Intermediate curriculum across Group I & Group II.'
                  },
                  {
                    title: 'CA / CMA Final',
                    detail:
                      'Advanced CA Final and CMA Final curriculum across both groups.'
                  }
                ].map((stream) => (
                  <div
                    key={stream.title}
                    style={{ backgroundColor: cardSurfaceBg }}
                    className={`h-full p-4 rounded-xl border flex flex-col items-start justify-between text-left ${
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
                        Releasing Soon
                      </span>
                    </div>
                    <span className="text-xs text-[#94a3b8] mt-1.5 line-clamp-2 w-full">
                      {stream.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming CA & CMA Core Preparation Modules (4x2 Grid Under Releasing Soon Banner) */}
            <div className="text-left">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-7 gap-5">
                <div>
                  <div className="inline-flex items-center gap-2 text-[#ffc174] text-xs font-bold tracking-wide mb-1">
                    <span>Upcoming Platform Capabilities · Releasing Soon</span>
                  </div>
                  <h3 className="text-2xl sm:text-[28px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                    CA &amp; CMA Core Preparation Modules
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1 max-w-xl">
                    Eight focused tools releasing soon to replace manual spreadsheets and keep daily CA &amp; CMA study on track.
                  </p>
                </div>

                <div className={`grid grid-cols-3 gap-1.5 p-1 rounded-xl border shrink-0 self-start lg:self-end ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-slate-200/60 backdrop-blur-md border-white/75 shadow-inner'
                }`}>
                  {[
                    { id: 'all' as const, label: 'All Modules' },
                    { id: 'core' as const, label: 'Planning & Focus' },
                    { id: 'syllabus' as const, label: 'Revision & Practice' }
                  ].map((tab) => (
                    <motion.button
                      key={tab.id}
                      type="button"
                      onClick={() => setUpcomingFilter(tab.id)}
                      animate={{
                        backgroundColor: upcomingFilter === tab.id ? '#f59e0b' : 'rgba(18, 33, 49, 0)',
                        color: upcomingFilter === tab.id ? '#451a03' : secondaryBtnText
                      }}
                      whileHover={{
                        backgroundColor: upcomingFilter === tab.id ? '#fbbf24' : cardSurfaceHoverBg,
                        color: upcomingFilter === tab.id ? '#451a03' : secondaryBtnHoverText
                      }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                      className="px-3.5 py-2 text-xs rounded-lg font-semibold cursor-pointer whitespace-nowrap text-center"
                    >
                      {tab.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                {upcomingCaCmaModules.map((item) => (
                  <div
                    key={item.title}
                    style={{ backgroundColor: cardSurfaceBg }}
                    className={`h-full p-5 rounded-2xl border flex flex-col justify-between transition-opacity ${
                      darkMode
                        ? 'border-white/[0.06]'
                        : 'backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                    } ${getUpcomingCardOpacity(item.category)}`}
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
                      <span>Releasing Soon</span>
                      <span className="material-symbols-outlined text-[16px]">
                        schedule
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming 3-Phase CA & CMA Preparation Lifecycle (Under Releasing Soon Banner) */}
            <div id="preparation-phases" className="text-left">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-7 gap-4">
                <div>
                  <div className="text-xs text-[#f59e0b] font-bold tracking-wide mb-1">
                    Upcoming CA &amp; CMA Roadmap · Releasing Soon
                  </div>
                  <h3 className="text-2xl sm:text-[28px] leading-tight font-bold text-[#F8FAFC] tracking-[-0.02em]">
                    Three-Phase Study Structure
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#94a3b8] mt-1 max-w-xl">
                    A clear progression from initial syllabus coverage to your final 1.5-day exam sprint.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                <div className={`h-full p-6 rounded-2xl border flex flex-col justify-between ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/56 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                }`}>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#f59e0b] tabular-nums">
                        01. First Read
                      </span>
                      <span className="material-symbols-outlined text-[20px] text-[#f59e0b]">desktop_windows</span>
                    </div>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Foundation &amp; Syllabus Completion
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Complete lectures and core concepts with daily chapter targets and centralized notes.
                    </p>
                  </div>
                  <ul className="mt-5 pt-4 border-t border-white/[0.06] space-y-2 text-xs text-[#d4e4fa]">
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Always-on focus timer for lectures</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Chapter-wise notes &amp; video links</span>
                    </li>
                  </ul>
                </div>

                <div className={`h-full p-6 rounded-2xl border flex flex-col justify-between ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/56 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                }`}>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#7bd0ff] tabular-nums">
                        02. R1–R3 Cycles
                      </span>
                      <span className="material-symbols-outlined text-[20px] text-[#7bd0ff]">military_tech</span>
                    </div>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      Revision Cycles &amp; Practice
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Strengthen recall through R1–R3 revision cycles, past papers, and timed writing.
                    </p>
                  </div>
                  <ul className="mt-5 pt-4 border-t border-white/[0.06] space-y-2 text-xs text-[#d4e4fa]">
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Auto-synced R1–R3 revision logs</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Bookmarked high-priority questions</span>
                    </li>
                  </ul>
                </div>

                <div className={`h-full p-6 rounded-2xl border flex flex-col justify-between ${
                  darkMode ? 'bg-[#0d1c2d] border-white/[0.06]' : 'bg-white/56 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_12px_32px_-10px_rgba(15,35,66,0.12)]'
                }`}>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#56e5a9] tabular-nums">
                        03. Exam Window
                      </span>
                      <span className="material-symbols-outlined text-[20px] text-[#56e5a9]">bolt</span>
                    </div>
                    <h4 className="text-[17px] leading-[24px] font-bold text-[#F8FAFC]">
                      1.5-Day Final Sprint
                    </h4>
                    <p className="text-[13px] leading-[20px] text-[#d8c3ad]">
                      Execute the final 36 hours before each exam with pre-planned chapter time blocks.
                    </p>
                  </div>
                  <ul className="mt-5 pt-4 border-t border-white/[0.06] space-y-2 text-xs text-[#d4e4fa]">
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Auto-allocated 1.5-day schedules</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[15px] text-[#56e5a9] shrink-0">check_circle</span>
                      <span>Built-in rest and recovery timers</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Founder's Note */}
            <div
              id="founder-story"
              className={`rounded-2xl border p-6 sm:p-8 lg:p-10 relative overflow-hidden ${
                darkMode
                  ? 'bg-[#0d1c2d] border-white/[0.06]'
                  : 'bg-white/58 backdrop-blur-2xl backdrop-saturate-[1.85] border-white/85 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),0_16px_38px_-12px_rgba(15,35,66,0.14)]'
              }`}
            >
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Static Dedicated Portrait Frame for the Founder */}
                <div className="lg:col-span-3 flex flex-col items-center lg:items-start">
                  <div className={`relative w-44 h-56 sm:w-48 sm:h-60 rounded-2xl border overflow-hidden flex flex-col items-center justify-center shadow-xl shrink-0 ${
                    darkMode
                      ? 'bg-gradient-to-b from-[#122131] to-[#071320] border-[#f59e0b]/35'
                      : 'bg-gradient-to-b from-[#fffbeb] to-[#f4f7fb] border-amber-300/80 shadow-md'
                  }`}>
                    <img
                      src="/founder-photo.jpg"
                      alt="Founder of practACE"
                      referrerPolicy="no-referrer"
                      onLoad={() => setFounderImgLoaded(true)}
                      onError={() => setFounderImgLoaded(false)}
                      className={`w-full h-full object-cover ${founderImgLoaded ? 'block' : 'hidden'}`}
                    />
                    {!founderImgLoaded && (
                      <div className="p-5 flex flex-col items-center justify-center text-center gap-3">
                        <div className="w-14 h-14 rounded-full bg-[#f59e0b]/15 border border-[#f59e0b]/30 text-[#f59e0b] flex items-center justify-center">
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

                {/* About the Founder Note */}
                <div className="lg:col-span-6 flex flex-col space-y-3.5 text-center lg:text-left">
                  <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs font-bold text-[#f59e0b] tracking-wide">
                    <span>About the Founder</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className="text-[#ffc174]">Founder&apos;s Note</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-[-0.02em] [text-wrap:balance]">
                    Built from firsthand experience of the professional exam preparation grind.
                  </h3>

                  <p className="text-[14px] leading-[22px] text-[#d8c3ad]">
                    &ldquo;During my own exam preparation, I experienced how much time and mental energy gets lost managing disconnected spreadsheets, scattered revision videos, and last-minute 1.5-day exam plans. I built <strong className="text-[#F8FAFC] font-semibold">practACE</strong> so fellow aspirants can focus entirely on conceptual clarity, disciplined revisions, and past-paper practice within one calm workspace.&rdquo;
                  </p>

                  <div className="pt-1 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-center lg:justify-start gap-1 sm:gap-3 text-xs">
                    <span className="font-bold text-[#F8FAFC]">
                      Founder &amp; Creator, practACE
                    </span>
                    <span className="hidden sm:inline text-slate-600" aria-hidden="true">·</span>
                    <span className="text-[#94a3b8]">
                      SPOM Set A &amp; B Live Now · Full CA &amp; CMA Suite Releasing Soon
                    </span>
                  </div>
                </div>

                {/* Aligned SPOM Actions */}
                <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
                  <motion.button
                    type="button"
                    onClick={() => launchSpom('revision', undefined, { revisionView: 'study' })}
                    animate={{ backgroundColor: '#f59e0b', color: '#451a03' }}
                    whileHover={{ scale: 1.02, backgroundColor: '#fbbf24', color: '#451a03' }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="h-12 px-5 rounded-xl font-bold text-xs sm:text-[13px] flex items-center justify-center gap-2 shadow-[0_0_24px_-4px_rgba(245,158,11,0.4)] cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[18px]">menu_book</span>
                    <span>Open SPOM Revision Hub</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => launchSpom('mock')}
                    animate={{ backgroundColor: secondaryBtnBg, color: secondaryBtnText }}
                    whileHover={{ scale: 1.02, backgroundColor: secondaryBtnHoverBg, color: secondaryBtnHoverText }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className={`h-12 px-5 rounded-xl font-semibold text-xs sm:text-[13px] border flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                      darkMode ? 'border-white/[0.06]' : 'border-[#dce4ef] shadow-xs'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#7bd0ff]">timer</span>
                    <span>Start 25-Min CBT Mock</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
