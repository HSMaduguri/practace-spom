import React, { useId } from 'react';

export interface BrandMarkProps {
  showIcon?: boolean;
  showTagline?: boolean;
  animated?: boolean;
  align?: 'left' | 'center';
  size?: 'sm' | 'md' | 'lg';
  /** Optional explicit theme override for always-dark surfaces (e.g. dark footers/navbars). */
  mode?: 'dark' | 'light';
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
  svgClassName?: string;
}

export default function BrandMark({
  showIcon = true,
  showTagline = false,
  animated = false,
  align = 'left',
  size = 'md',
  mode,
  onClick,
  className = '',
  svgClassName
}: BrandMarkProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '_');
  const gradId = `practca-gold-${rawId}`;

  const defaultSizeClass =
    size === 'sm'
      ? 'h-8 sm:h-9'
      : size === 'lg'
        ? 'h-14 sm:h-16 md:h-20'
        : 'h-10 sm:h-12';

  const viewBox = showIcon
    ? showTagline
      ? '0 0 1160 288'
      : '0 0 1160 236'
    : showTagline
      ? '240 0 920 288'
      : '240 0 920 236';

  const forcedThemeStyle: React.CSSProperties | undefined =
    mode === 'dark'
      ? ({
          '--brand-gold-1': '#eac15a',
          '--brand-gold-2': '#dda93e',
          '--brand-gold-3': '#c28b28'
        } as React.CSSProperties)
      : mode === 'light'
        ? ({
            '--brand-gold-1': '#d97706',
            '--brand-gold-2': '#b45309',
            '--brand-gold-3': '#92400e'
          } as React.CSSProperties)
        : undefined;

  const practColorClass =
    mode === 'dark'
      ? 'practca-force-dark text-white'
      : mode === 'light'
        ? 'practca-force-light text-[#0f172a]'
        : 'text-[#0f172a] dark:text-white';

  return (
    <div
      onClick={onClick}
      style={forcedThemeStyle}
      className={`inline-flex items-center ${align === 'center' ? 'justify-center' : 'justify-start'} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`.trim()}
    >
      <svg
        viewBox={viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="geometricPrecision"
        textRendering="geometricPrecision"
        className={`${svgClassName ?? defaultSizeClass} w-auto overflow-visible select-none shrink-0`}
        aria-label="practACE"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="0"
            y1="20"
            x2="1152"
            y2="215"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="var(--brand-gold-1, #EAC15A)" />
            <stop offset="50%" stopColor="var(--brand-gold-2, #DCA83E)" />
            <stop offset="100%" stopColor="var(--brand-gold-3, #C38C29)" />
          </linearGradient>
        </defs>

        {showIcon && (
          <g transform="translate(-32, -3) scale(0.268)">
            <g className={animated ? 'practca-anim-book' : undefined}>
              <path
                d="M 198 332 L 234 344 L 234 706 C 315 690 420 712 494 795 C 568 712 673 690 754 706 L 754 448 L 790 410 L 790 748 C 678 728 566 750 494 834 C 422 750 310 728 198 748 Z"
                fill={`url(#${gradId})`}
              />
              <path
                d="M 260 294 C 355 308 440 355 498 442 C 435 382 358 354 296 344 L 296 642 C 365 650 438 696 494 792 C 428 720 345 678 260 672 Z"
                fill={`url(#${gradId})`}
              />
            </g>
            <path
              className={animated ? 'practca-anim-arrow' : undefined}
              d="M 391 472 L 475 556 L 786 206 L 742 165 L 928 98 L 895 298 L 836 250 L 473 660 L 342 521 Z"
              fill={`url(#${gradId})`}
            />
          </g>
        )}

        <g fill="currentColor" className={`practca-wordmark-pract ${practColorClass}`}>
          <path
            className={animated ? 'practca-anim-item practca-anim-p' : undefined}
            fillRule="evenodd"
            clipRule="evenodd"
            d="M 252 83 H 281 V 96 C 289 85 302 80 318 80 C 349 80 372 103 372 135 C 372 167 349 190 318 190 C 302 190 289 185 281 174 V 224 H 252 V 83 Z M 312 105 C 295 105 282 117 282 135 C 282 153 295 165 312 165 C 329 165 342 153 342 135 C 342 117 329 105 312 105 Z"
          />
          <path
            className={animated ? 'practca-anim-item practca-anim-r' : undefined}
            d="M 388 83 H 417 V 99 C 424 86 436 80 452 80 V 108 C 450 108 447 108 444 108 C 427 108 418 117 418 136 V 187 H 388 V 83 Z"
          />
          <path
            className={animated ? 'practca-anim-item practca-anim-a' : undefined}
            fillRule="evenodd"
            clipRule="evenodd"
            d="M 508 80 C 540 80 558 96 558 126 V 187 H 530 V 174 C 522 185 509 190 493 190 C 470 190 455 177 455 158 C 455 138 471 126 501 126 H 528 V 123 C 528 110 519 102 504 102 C 492 102 481 106 473 112 L 461 92 C 473 84 490 80 508 80 Z M 500 169 C 515 169 526 161 528 149 V 144 H 504 C 489 144 483 149 483 157 C 483 164 490 169 500 169 Z"
          />
          <path
            className={animated ? 'practca-anim-item practca-anim-c' : undefined}
            d="M 630 80 C 652 80 669 89 678 105 L 653 119 C 648 110 639 105 629 105 C 612 105 599 117 599 135 C 599 153 612 165 629 165 C 639 165 648 160 653 151 L 678 165 C 669 181 652 190 630 190 C 595 190 569 167 569 135 C 569 103 595 80 630 80 Z"
          />
          <path
            className={animated ? 'practca-anim-item practca-anim-t' : undefined}
            d="M 738 18 L 749 62 L 736 56 C 732 65 730 74 730 83 H 753 V 107 H 730 V 152 C 730 161 735 165 744 165 C 748 165 752 164 755 163 L 759 186 C 752 189 744 190 735 190 C 712 190 700 178 700 154 V 107 H 683 V 83 H 700 C 700 69 704 56 710 44 L 696 38 L 738 18 Z"
          />
        </g>

        <g fill={`url(#${gradId})`}>
          <path
            className={animated ? 'practca-anim-ace-a' : undefined}
            fillRule="evenodd"
            clipRule="evenodd"
            d="M 816 49 H 847 L 895 187 H 861 L 851 157 H 811 L 801 187 H 768 L 816 49 Z M 843 132 L 831 91 L 819 132 H 843 Z"
          />
          <path
            className={animated ? 'practca-anim-ace-c' : undefined}
            d="M 977 47 C 1005 47 1027 58 1039 77 L 1012 93 C 1004 80 992 74 977 74 C 953 74 936 92 936 118 C 936 144 953 162 977 162 C 992 162 1004 156 1012 143 L 1039 159 C 1027 178 1005 189 977 189 C 935 189 904 159 904 118 C 904 77 935 47 977 47 Z"
          />
          <path
            className={animated ? 'practca-anim-ace-e' : undefined}
            d="M 1054 49 H 1150 V 76 H 1085 V 104 H 1140 V 131 H 1085 V 160 H 1152 V 187 H 1054 V 49 Z"
          />
        </g>

        {showTagline && (
          <g>
            {animated && (
              <g
                className="practca-sub-words-group"
                fill={`url(#${gradId})`}
                fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
                fontSize="27"
                fontWeight="500"
                letterSpacing="0.04em"
                textAnchor="middle"
              >
                <text x="172" y="248" className="practca-sub-word practca-sub-p">
                  Plan.
                </text>
                <text x="375" y="248" className="practca-sub-word practca-sub-r">
                  Revise.
                </text>
                <text x="578" y="248" className="practca-sub-word practca-sub-a">
                  Analyse.
                </text>
                <text x="781" y="248" className="practca-sub-word practca-sub-c">
                  Correct.
                </text>
                <text x="984" y="248" className="practca-sub-word practca-sub-t">
                  Track.
                </text>
              </g>
            )}
            <rect
              x="252"
              y="232"
              width="900"
              height="3.5"
              rx="1.75"
              fill={`url(#${gradId})`}
              className={animated ? 'practca-sub-line' : undefined}
            />
            <text
              x="702"
              y="270"
              fill={`url(#${gradId})`}
              fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
              fontSize="25"
              fontWeight="500"
              letterSpacing="0.055em"
              textAnchor="middle"
              xmlSpace="preserve"
              className={animated ? 'practca-sub-below-line' : undefined}
            >
              {'Plan  \u2022  Revise  \u2022  Analyse  \u2022  Correct  \u2022  Track'}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
