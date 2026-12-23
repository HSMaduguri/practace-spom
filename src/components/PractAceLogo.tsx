import BrandMark from './BrandMark';

interface PractAceLogoProps {
  /** Optional explicit color scheme override; omit to follow active dark/light theme automatically. */
  mode?: 'dark' | 'light';
  /** Show the divider line and "Plan • Revise • Analyse • Correct • Track" tagline. */
  showTagline?: boolean;
  /** Show the book + arrow icon mark. */
  showIcon?: boolean;
  /** Additional CSS classes controlling SVG height (width scales proportionally). */
  className?: string;
}

export function PractAceLogo({
  mode,
  showTagline = true,
  showIcon = true,
  className = 'h-10 sm:h-12'
}: PractAceLogoProps) {
  return (
    <BrandMark
      mode={mode}
      showIcon={showIcon}
      showTagline={showTagline}
      svgClassName={className}
    />
  );
}

export default PractAceLogo;
