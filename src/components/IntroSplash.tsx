import { useEffect, useState } from 'react';
import { PractAceLogo } from './PractAceLogo';

interface IntroSplashProps {
  onComplete: () => void;
}

const SEQUENCE = [
  { letter: 'p', word: 'Plan.', isGold: false },
  { letter: 'r', word: 'Revise.', isGold: false },
  { letter: 'a', word: 'Analyse.', isGold: false },
  { letter: 'c', word: 'Correct.', isGold: false },
  { letter: 't', word: 'Track.', isGold: false },
  { letter: 'ACE', word: 'CA & CMA Excellence.', isGold: true }
];

export function IntroSplash({ onComplete }: IntroSplashProps) {
  const [step, setStep] = useState(0); // 0..SEQUENCE.length - 1, then SEQUENCE.length = full lockup
  const [exiting, setExiting] = useState(false);

  const finish = () => {
    setExiting(true);
    try {
      sessionStorage.setItem('practace_intro_seen', '1');
    } catch {
      // ignore storage errors
    }
    window.setTimeout(onComplete, 420);
  };

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKeyDown);

    const timers: number[] = [];
    SEQUENCE.forEach((_, idx) => {
      if (idx === 0) return;
      timers.push(window.setTimeout(() => setStep(idx), idx * 520));
    });
    // Full logo lockup
    timers.push(window.setTimeout(() => setStep(SEQUENCE.length), SEQUENCE.length * 520 + 260));
    // Auto fade-out
    timers.push(window.setTimeout(finish, SEQUENCE.length * 520 + 1350));

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      timers.forEach((id) => window.clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isLockup = step >= SEQUENCE.length;
  const active = SEQUENCE[Math.min(step, SEQUENCE.length - 1)];
  const progressPct = isLockup ? 100 : Math.round(((step + 1) / SEQUENCE.length) * 100);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 transition-opacity duration-400 select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundColor: '#051424',
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.14) 0%, rgba(5, 20, 36, 0) 58%)'
      }}
      role="dialog"
      aria-label="practACE Intro Animation"
    >
      <div className="flex flex-col items-center text-center gap-6 max-w-xl w-full">
        <span className="text-xs sm:text-sm font-semibold tracking-[0.26em] uppercase text-[#ffc174]/90 animate-fadeIn">
          Welcome to
        </span>

        {!isLockup ? (
          <div className="flex flex-col items-center justify-center min-h-[140px] sm:min-h-[168px] gap-4">
            <div
              key={active.letter}
              className={`font-extrabold tracking-tight leading-none animate-fadeIn ${
                active.isGold
                  ? 'text-6xl sm:text-8xl bg-gradient-to-br from-[#F2CE6B] via-[#E4B44B] to-[#C9922E] bg-clip-text text-transparent'
                  : 'text-7xl sm:text-9xl text-[#F8FAFC]'
              }`}
            >
              {active.letter}
            </div>

            <div
              key={active.word}
              className="text-base sm:text-xl font-bold tracking-wide text-[#ffc174] animate-fadeIn"
            >
              {active.word}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[140px] sm:min-h-[168px] gap-4 animate-fadeIn">
            <PractAceLogo mode="dark" showTagline className="h-14 sm:h-20 md:h-24 w-auto" />
          </div>
        )}

        {/* Progress hairline */}
        <div className="w-44 sm:w-56 h-[2px] rounded-full bg-white/10 overflow-hidden mt-2">
          <div
            className="h-full bg-gradient-to-r from-[#F2CE6B] via-[#f59e0b] to-[#C9922E] transition-all duration-400 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Subtle Skip Intro button in bottom-right corner */}
      <button
        type="button"
        onClick={finish}
        className="fixed bottom-6 right-6 h-10 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-amber-400/50 text-xs font-bold tracking-wide text-slate-300 hover:text-[#ffc174] cursor-pointer transition-all"
      >
        Skip Intro →
      </button>
    </div>
  );
}

export default IntroSplash;
