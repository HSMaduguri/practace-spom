/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, ClipboardList, Layers, Moon, Sun, Timer, User } from 'lucide-react';
import BrandMark from './BrandMark';
import { generalMCQs } from '../generalMCQs';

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
  chaptersSection?: React.ReactNode;
  faqAndSignupSections?: React.ReactNode;
  skipIntro?: boolean;
  userName?: string | null;
  onOpenSearch?: () => void;
  onTriggerSignIn?: () => void;
  onTriggerSignOut?: () => void;
  isSigningOut?: boolean;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

const STORAGE_KEY_WELCOME_SEEN = 'practace_welcome_intro_first_visit_v1';
let hasPlayedWelcomeIntroInMemory = false;

function prefersSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hasWelcomeIntroAlreadyBeenSeen(): boolean {
  if (hasPlayedWelcomeIntroInMemory) return true;
  try {
    if (localStorage.getItem(STORAGE_KEY_WELCOME_SEEN) === '1') {
      hasPlayedWelcomeIntroInMemory = true;
      return true;
    }
  } catch {}
  return false;
}

function markWelcomeIntroSeen(): void {
  hasPlayedWelcomeIntroInMemory = true;
  try {
    localStorage.setItem(STORAGE_KEY_WELCOME_SEEN, '1');
  } catch {}
}

export function resetWelcomeIntroForReplay(): void {
  hasPlayedWelcomeIntroInMemory = false;
}

const SAMPLE_QUESTION =
  generalMCQs.find((q) => q.id === 'gmcq-2-1') ?? generalMCQs[0];

export default function HomeView({
  onNavigate,
  onLaunchSpom,
  chaptersSection,
  faqAndSignupSections,
  skipIntro = false,
  userName,
  onTriggerSignIn,
  onTriggerSignOut,
  isSigningOut = false,
  darkMode = true,
  onToggleDarkMode
}: HomeViewProps) {
  const [introPhase, setIntroPhase] = useState<'center' | 'docking' | 'reveal'>(() =>
    skipIntro || prefersSystemReducedMotion() || hasWelcomeIntroAlreadyBeenSeen()
      ? 'reveal'
      : 'center'
  );
  const [introReplayKey, setIntroReplayKey] = useState(0);
  const [founderImgLoaded, setFounderImgLoaded] = useState(false);
  const [sampleAnswer, setSampleAnswer] = useState<'A' | 'B' | 'C' | 'D' | null>(null);

  const dockTimerRef = React.useRef<number | null>(null);
  const revealTimerRef = React.useRef<number | null>(null);

  const clearIntroTimers = useCallback(() => {
    if (dockTimerRef.current !== null) {
      window.clearTimeout(dockTimerRef.current);
      dockTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const closeIntroImmediately = useCallback(() => {
    clearIntroTimers();
    markWelcomeIntroSeen();
    setIntroPhase('reveal');
  }, [clearIntroTimers]);

  const startIntroPlayback = useCallback(
    (isReplay = false) => {
      clearIntroTimers();
      window.scrollTo({ top: 0, behavior: 'auto' });

      if (prefersSystemReducedMotion()) {
        markWelcomeIntroSeen();
        setIntroPhase('reveal');
        return;
      }

      if (isReplay) {
        resetWelcomeIntroForReplay();
        setIntroReplayKey((k) => k + 1);
      }
      setIntroPhase('center');

      // Total intro strictly capped to 2.0 seconds (1650ms animation + 350ms dock)
      dockTimerRef.current = window.setTimeout(() => {
        markWelcomeIntroSeen();
        setIntroPhase('docking');
      }, 1650);

      revealTimerRef.current = window.setTimeout(() => {
        markWelcomeIntroSeen();
        setIntroPhase('reveal');
      }, 2000);
    },
    [clearIntroTimers]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (skipIntro || prefersSystemReducedMotion() || hasWelcomeIntroAlreadyBeenSeen()) {
      setIntroPhase('reveal');
      return;
    }

    startIntroPlayback(false);

    return () => {
      clearIntroTimers();
    };
  }, [skipIntro, startIntroPlayback, clearIntroTimers]);

  // Close the opening intro immediately on any key press or scroll
  useEffect(() => {
    if (introPhase === 'reveal') return;
    const handleDismiss = () => closeIntroImmediately();
    window.addEventListener('keydown', handleDismiss, { passive: true });
    window.addEventListener('wheel', handleDismiss, { passive: true });
    window.addEventListener('touchmove', handleDismiss, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleDismiss);
      window.removeEventListener('wheel', handleDismiss);
      window.removeEventListener('touchmove', handleDismiss);
    };
  }, [introPhase, closeIntroImmediately]);

  const launchSpom: SpomLaunchHandler = (tab = 'dashboard', subject, options) => {
    if (onLaunchSpom) {
      onLaunchSpom(tab, subject, options);
    } else {
      onNavigate('dashboard');
    }
  };

  const isCenterPhase = introPhase === 'center';
  const isRevealPhase = introPhase === 'reveal';

  const primaryStudyTools: {
    name: string;
    description: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
    tileClass: string;
    onClick: () => void;
  }[] = [
    {
      name: 'Crux Notes',
      description: 'Each chapter in short, with time limits and penalties in charts',
      Icon: BookOpen,
      tileClass: 'pa-tile pa-tile-amber',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
    },
    {
      name: 'Exam Practice',
      description: '800+ multiple choice questions and 80+ case scenarios, with explanations',
      Icon: ClipboardList,
      tileClass: 'pa-tile pa-tile-sky',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'cases' })
    },
    {
      name: 'Mock Tests',
      description: '25 minutes, timed, with chapter-wise accuracy',
      Icon: Timer,
      tileClass: 'pa-tile pa-tile-emerald',
      onClick: () => launchSpom('mock')
    },
    {
      name: 'Recall Cards',
      description: '220+ flashcards for sections and formulas',
      Icon: Layers,
      tileClass: 'pa-tile pa-tile-amber',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'flashcards' })
    }
  ];

  const secondaryStudyTools: {
    label: string;
    onClick: () => void;
  }[] = [
    {
      label: 'Simulators: try formulas and legal limits',
      onClick: () => launchSpom('sandbox')
    },
    {
      label: 'Your progress: solved questions and accuracy',
      onClick: () => launchSpom('dashboard')
    },
    {
      label: 'Saved questions and notes',
      onClick: () => launchSpom('practice', undefined, { practiceView: 'saved' })
    },
    {
      label: 'Download as PDF',
      onClick: () => launchSpom('revision', undefined, { revisionView: 'study' })
    }
  ];

  return (
    <div
      className={`relative flex flex-col w-full font-sans antialiased selection:bg-[#f59e0b] selection:text-[#472a00] overflow-x-hidden ${
        darkMode ? 'bg-[#051424] text-[#d4e4fa]' : 'bg-transparent text-[#0f172a]'
      } ${!isRevealPhase ? 'app-min-dvh app-max-dvh overflow-y-hidden' : 'app-min-dvh'}`}
    >
      {/* 1. Opening intro (first-time visitors only, <= 2s, Skip button shown immediately) */}
      {!isRevealPhase && (
        <div
          onClick={closeIntroImmediately}
          className="welcome-intro-curtain fixed inset-0 z-[95] bg-[#051424] flex flex-col items-center justify-center px-4 cursor-pointer"
          aria-label="Opening intro"
        >
          <div className="flex flex-col items-center justify-center gap-3 pointer-events-none">
            {isCenterPhase && (
              <span className="welcome-intro-heading text-sm sm:text-base font-medium text-[#e2e8f0]">
                Welcome to
              </span>
            )}
            <div key={`intro-${introReplayKey}`} className="flex items-center justify-center max-w-[90vw]">
              <BrandMark
                showIcon
                showTagline
                animated
                mode="dark"
                align="center"
                svgClassName="h-16 sm:h-24 md:h-28 max-w-[88vw]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeIntroImmediately();
            }}
            className="welcome-skip-btn fixed top-4 right-4 sm:top-6 sm:right-6 px-3.5 py-2 text-xs font-semibold text-[#e2e8f0] hover:text-white bg-[#0d1c2d] hover:bg-[#122131] border border-white/15 rounded-lg transition-colors cursor-pointer"
          >
            Skip
          </button>
        </div>
      )}

      {/* 1. Header: Logo on the left, Theme & Sign in on the right, on one single line */}
      <header
        className={`w-full border-b ${
          darkMode ? 'border-white/[0.08] bg-[#051424]' : 'border-slate-200/90 bg-white/85'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex flex-row items-center justify-between gap-2 sm:gap-4">
          <div
            className="flex items-center justify-start min-w-0 shrink"
            title="Click to replay intro"
          >
            <BrandMark
              showIcon
              showTagline
              align="left"
              onClick={() => startIntroPlayback(true)}
              svgClassName="h-8 sm:h-10 md:h-11 w-auto max-w-[52vw] sm:max-w-none"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onToggleDarkMode && (
              <button
                type="button"
                onClick={onToggleDarkMode}
                className={`h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                  darkMode
                    ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.1] text-[#F8FAFC]'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-[#0f172a]'
                }`}
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? (
                  <Sun size={15} className="text-[#f59e0b] shrink-0" />
                ) : (
                  <Moon size={15} className="text-amber-600 shrink-0" />
                )}
                <span className="hidden sm:inline">{darkMode ? 'Light' : 'Dark'}</span>
              </button>
            )}

            {userName ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => launchSpom('dashboard')}
                  className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] text-[#451a03] text-xs sm:text-[13px] font-bold flex items-center justify-center cursor-pointer whitespace-nowrap"
                >
                  Study space
                </button>

                {onTriggerSignOut && (
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={onTriggerSignOut}
                    title="Sign out"
                    aria-label="Sign out"
                    className={`h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-lg border text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
                      darkMode
                        ? 'bg-[#0d1c2d] hover:bg-rose-500/15 border-rose-500/30 text-rose-300'
                        : 'bg-white hover:bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    {isSigningOut ? 'Signing out...' : 'Sign out'}
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (onTriggerSignIn) {
                    onTriggerSignIn();
                  } else {
                    launchSpom('dashboard');
                  }
                }}
                className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] text-[#451a03] text-xs sm:text-[13px] font-bold flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col w-full">
        {/* 2. Top section: Full-width headline, subtext & buttons on desktop + interactive sample question */}
        <section
          className={`w-full border-b py-8 sm:py-11 ${
            darkMode ? 'border-white/[0.08]' : 'border-slate-200/80'
          }`}
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7 text-left">
            {/* Full-width Hero Headline & Buttons */}
            <div className="w-full space-y-4">
              <h1 className="w-full text-2xl sm:text-4xl lg:text-[40px] lg:leading-[48px] font-bold text-[#F8FAFC] tracking-[-0.02em]">
                Notes and practice questions for CA Final Set A and Set B
              </h1>

              <p className="w-full text-[15px] sm:text-base leading-relaxed text-[#d8c3ad]">
                Free chapter notes, 800+ multiple choice questions, 80+ case scenarios and 25-minute mock tests.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => launchSpom('practice', undefined, { practiceView: 'cases' })}
                  className="h-11 px-5 rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] text-[#451a03] text-sm font-bold flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors"
                >
                  Practise questions
                </button>

                <button
                  type="button"
                  onClick={() => launchSpom('revision', undefined, { revisionView: 'study' })}
                  className={`h-11 px-5 rounded-lg text-sm font-semibold border flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors ${
                    darkMode
                      ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.1] text-[#F8FAFC]'
                      : 'bg-white hover:bg-slate-50 border-slate-300 text-[#0f172a]'
                  }`}
                >
                  Read notes
                </button>
              </div>
            </div>

            {/* Interactive Sample Question from existing question data (No sign-in required) */}
            {SAMPLE_QUESTION && (
              <div
                className={`w-full rounded-xl border p-5 sm:p-6 space-y-4 ${
                  darkMode
                    ? 'bg-[#0d1c2d] border-white/[0.08]'
                    : 'bg-white border-slate-200/90'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 border-slate-200/70 dark:border-white/[0.08]">
                  <span className="text-xs font-semibold text-[#ffc174]">
                    Try a sample question (Set B · {SAMPLE_QUESTION.topic})
                  </span>
                  {sampleAnswer && (
                    <button
                      type="button"
                      onClick={() => setSampleAnswer(null)}
                      className="text-xs font-semibold text-[#7bd0ff] hover:underline cursor-pointer"
                    >
                      Reset answer
                    </button>
                  )}
                </div>

                <p className="text-sm sm:text-[15px] font-semibold text-[#F8FAFC] leading-relaxed">
                  {SAMPLE_QUESTION.questionText}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                    const isPicked = sampleAnswer === optKey;
                    const isRight = SAMPLE_QUESTION.correctOption === optKey;
                    let optionStyle = darkMode
                      ? 'bg-[#122131] hover:bg-[#172a3e] border-white/[0.08] text-[#d4e4fa]'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800';

                    if (sampleAnswer) {
                      if (isRight) {
                        optionStyle = darkMode
                          ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200 font-semibold'
                          : 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                      } else if (isPicked) {
                        optionStyle = darkMode
                          ? 'bg-rose-950/60 border-rose-500/60 text-rose-200'
                          : 'bg-rose-50 border-rose-400 text-rose-950';
                      }
                    }

                    return (
                      <button
                        key={optKey}
                        type="button"
                        onClick={() => setSampleAnswer(optKey)}
                        className={`w-full text-left p-3.5 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 transition-colors cursor-pointer ${optionStyle}`}
                      >
                        <span
                          className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            sampleAnswer && isRight
                              ? 'bg-emerald-600 text-white'
                              : sampleAnswer && isPicked
                                ? 'bg-rose-600 text-white'
                                : darkMode
                                  ? 'bg-[#051424] text-[#F8FAFC]'
                                  : 'bg-white border border-slate-300 text-slate-700'
                          }`}
                        >
                          {optKey}
                        </span>
                        <span className="leading-relaxed">{SAMPLE_QUESTION.options[optKey]}</span>
                      </button>
                    );
                  })}
                </div>

                {sampleAnswer && (
                  <div className="space-y-3 pt-2">
                    <div
                      className={`p-4 rounded-lg border text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                        darkMode
                          ? 'bg-[#051424] border-white/[0.08] text-[#d4e4fa]'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <p className="font-bold text-[#F8FAFC] mb-1">
                        {sampleAnswer === SAMPLE_QUESTION.correctOption
                          ? `Correct — Option ${SAMPLE_QUESTION.correctOption}`
                          : `Not quite — the correct answer is Option ${SAMPLE_QUESTION.correctOption}`}
                      </p>
                      <p>{SAMPLE_QUESTION.explanation}</p>
                    </div>

                    {SAMPLE_QUESTION.examinerWarning && (
                      <div
                        className={`p-3.5 rounded-lg border text-xs sm:text-sm leading-relaxed ${
                          darkMode
                            ? 'bg-amber-950/35 border-amber-500/40 text-[#ffc174]'
                            : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}
                      >
                        <strong className="font-bold">Examiner Trap: </strong>
                        <span>{SAMPLE_QUESTION.examinerWarning}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 3. Chapters in Set A and Set B */}
        {chaptersSection}

        {/* 4. Study tools (4 cards + 4 simple list items below, no filter tabs) */}
        <section
          id="features-grid"
          className={`w-full border-b py-10 sm:py-12 ${
            darkMode ? 'border-white/[0.08]' : 'border-slate-200/80'
          }`}
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-left">
            <h2 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-[-0.015em]">
              Study tools
            </h2>

            {/* Four primary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {primaryStudyTools.map((tool) => (
                <button
                  key={tool.name}
                  type="button"
                  onClick={tool.onClick}
                  className={`h-full p-5 rounded-xl border text-left flex flex-col justify-start gap-3 transition-colors cursor-pointer ${
                    darkMode
                      ? 'bg-[#0d1c2d] hover:bg-[#122131] border-white/[0.08]'
                      : 'bg-white hover:bg-slate-50 border-slate-200/90'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg ${tool.tileClass} flex items-center justify-center shrink-0`}>
                    <tool.Icon size={18} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-[15px] font-bold text-[#F8FAFC]">
                      {tool.name}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-[#d8c3ad]">
                      {tool.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Four items as a simple list below */}
            <ul
              className={`rounded-xl border divide-y ${
                darkMode
                  ? 'bg-[#0d1c2d] border-white/[0.08] divide-white/[0.06]'
                  : 'bg-white border-slate-200/90 divide-slate-200/80'
              }`}
            >
              {secondaryStudyTools.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={item.onClick}
                    className={`w-full px-5 py-3.5 text-left text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      darkMode
                        ? 'text-[#d4e4fa] hover:bg-[#122131] hover:text-[#ffc174]'
                        : 'text-slate-800 hover:bg-slate-50 hover:text-amber-700'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5. Common questions & 6. Sign-up */}
        {faqAndSignupSections}

        {/* 7. Coming soon */}
        <section
          id="ca-cma-releasing-soon"
          className={`w-full border-b py-8 sm:py-10 ${
            darkMode ? 'border-white/[0.08]' : 'border-slate-200/80'
          }`}
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            <p
              className={`rounded-xl border px-5 py-4 text-sm leading-relaxed ${
                darkMode
                  ? 'bg-[#0d1c2d] border-white/[0.08] text-[#d8c3ad]'
                  : 'bg-white border-slate-200/90 text-slate-700'
              }`}
            >
              <strong className="font-bold text-[#F8FAFC]">Coming later:</strong>{' '}
              CA and CMA courses at Foundation, Intermediate and Final levels, with a study planner, revision tracker and past papers.
            </p>
          </div>
        </section>

        {/* Founder's Note (kept dedicated to portrait & founder's word, aligned to same width & left edge) */}
        <section id="founder-story" className="w-full py-10 sm:py-12">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            <div
              className={`rounded-xl border p-6 sm:p-8 ${
                darkMode
                  ? 'bg-[#0d1c2d] border-white/[0.08]'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-[12rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)] gap-6 sm:gap-8 items-center">
                <div className="flex flex-col items-start">
                  <div
                    className={`relative w-40 h-52 sm:w-44 sm:h-56 lg:w-52 lg:h-64 rounded-xl border overflow-hidden flex flex-col items-center justify-center shrink-0 ${
                      darkMode
                        ? 'bg-[#122131] border-[#f59e0b]/35'
                        : 'bg-[#fffbeb] border-amber-300/80'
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
                      <div className="p-4 flex flex-col items-center justify-center text-center gap-2.5">
                        <div className="w-12 h-12 rounded-xl pa-tile pa-tile-amber flex items-center justify-center">
                          <User size={22} />
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-[#F8FAFC] block">
                            Founder portrait
                          </span>
                          <span className="text-[11px] text-[#94a3b8] block">
                            Creator, practACE
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col space-y-3 text-left min-w-0">
                  <span className="text-xs font-bold text-[#f59e0b]">
                    About the founder
                  </span>

                  <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#F8FAFC] tracking-[-0.015em]">
                    Built from firsthand experience of preparing for professional exams
                  </h2>

                  <blockquote className="text-sm sm:text-[15px] leading-relaxed text-[#d8c3ad] max-w-4xl">
                    &ldquo;During my own exam preparation, I saw how much time and energy gets lost juggling separate spreadsheets, scattered revision videos, and last-minute 1.5-day plans. I built <strong className="text-[#F8FAFC] font-semibold">practACE</strong> so fellow students can focus on understanding concepts, revising on time, and practising questions within one calm study space.&rdquo;
                  </blockquote>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-start">
                    <span className="text-xs sm:text-[13px] font-bold text-[#F8FAFC]">
                      Founder &amp; Creator, practACE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
