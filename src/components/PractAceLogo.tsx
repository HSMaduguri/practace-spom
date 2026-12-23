import { useId } from 'react';

interface PractAceLogoProps {
  /** Explicit color scheme; matches the surface behind the logo. */
  mode?: 'dark' | 'light';
  /** Show the "Plan · Revise · Analyse · Correct · Track" tagline below the wordmark. */
  showTagline?: boolean;
  /** Additional CSS classes controlling height (width scales proportionally). */
  className?: string;
}

/**
 * Crisp, resolution-independent vector logo for practACE with dedicated
 * Dark Mode (gold + white) and Light Mode (bronze + deep navy) palettes.
 */
export function PractAceLogo({
  mode = 'dark',
  showTagline = true,
  className = 'h-10 sm:h-12 w-auto'
}: PractAceLogoProps) {
  const uid = useId().replace(/:/g, '');
  const isDark = mode === 'dark';

  const goldGradId = `pa-gold-${uid}`;
  const accentFill = isDark ? `url(#${goldGradId})` : '#8f5120';
  const primaryTextFill = isDark ? '#F8FAFC' : '#0b162c';
  const taglineFill = isDark ? '#E8BF5A' : '#8f5120';
  const ruleStroke = isDark ? '#E8BF5A' : '#8f5120';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={showTagline ? '0 0 430 112' : '0 0 430 88'}
      role="img"
      aria-label="practACE — Plan. Revise. Analyse. Correct. Track."
      className={`select-none shrink-0 ${className}`}
      style={{ display: 'block' }}
    >
      {isDark && (
        <defs>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F2CE6B" />
            <stop offset="50%" stopColor="#E4B44B" />
            <stop offset="100%" stopColor="#C9922E" />
          </linearGradient>
        </defs>
      )}

      {/* Open Book + Rising Checkmark Arrow Mark */}
      <g transform="translate(8, 12)">
        {/* Outer left spine */}
        <path
          d="M4 22 L4 64 Q18 60 36 74"
          fill="none"
          stroke={accentFill}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner left page */}
        <path
          d="M14 14 L14 55 Q24 52 36 62"
          fill="none"
          stroke={accentFill}
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Top curved left page edge */}
        <path
          d="M14 14 Q26 15 36 27"
          fill="none"
          stroke={accentFill}
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right bottom cover curve */}
        <path
          d="M36 74 Q54 60 72 64 L72 34"
          fill="none"
          stroke={accentFill}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Bold checkmark turning into upward-right arrow */}
        <path
          d="M23 39 L37 54 L67 16"
          fill="none"
          stroke={accentFill}
          strokeWidth="8.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="56,11 76,6 70,26 63,18" fill={accentFill} />
      </g>

      {/* Wordmark: practACE (with signature upward arrow integrated into the 't') */}
      <g transform="translate(100, 0)">
        <text
          x="0"
          y="68"
          fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
          fontSize="66"
          fontWeight="800"
          letterSpacing="-1.6"
          fill={primaryTextFill}
        >
          prac
        </text>

        {/* Custom 't' with integrated upward arrow top */}
        <g transform="translate(148, 0)">
          {/* Horizontal crossbar */}
          <rect x="-3" y="31" width="26" height="10" rx="1.5" fill={primaryTextFill} />
          {/* Vertical stem curving slightly into foot */}
          <path
            d="M7 20 L18 20 L18 56 Q18 60 22 60 L25 60 L25 69 L19 69 Q7 69 7 56 Z"
            fill={primaryTextFill}
          />
          {/* Arrowhead cap rising slightly right */}
          <polygon points="1,22 14,5 25,21 17,20 15,24 9,23 8,20" fill={primaryTextFill} />
        </g>

        <text
          x="178"
          y="68"
          fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
          fontSize="66"
          fontWeight="800"
          letterSpacing="-1"
          fill={accentFill}
        >
          ACE
        </text>
      </g>

      {showTagline && (
        <g transform="translate(102, 0)">
          {!isDark && (
            <line
              x1="0"
              y1="82"
              x2="314"
              y2="82"
              stroke={ruleStroke}
              strokeWidth="1.6"
              opacity="0.7"
            />
          )}
          <text
            x={isDark ? 0 : 157}
            y={isDark ? 95 : 101}
            textAnchor={isDark ? 'start' : 'middle'}
            fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
            fontSize={isDark ? 15.5 : 14}
            fontWeight={isDark ? '600' : '700'}
            letterSpacing={isDark ? '0.2' : '0.45'}
            fill={taglineFill}
          >
            {isDark
              ? 'Plan. Revise. Analyse. Correct. Track.'
              : 'Plan  •  Revise  •  Analyse  •  Correct  •  Track'}
          </text>
        </g>
      )}
    </svg>
  );
}

export default PractAceLogo;
