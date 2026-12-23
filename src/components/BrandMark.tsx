import { PractAceLogo } from './PractAceLogo';

interface BrandMarkProps {
  showIcon?: boolean;
  showTagline?: boolean;
  animated?: boolean;
  align?: 'left' | 'center';
  size?: 'sm' | 'md' | 'lg';
  mode?: 'dark' | 'light';
  onClick?: () => void;
  svgClassName?: string;
}

export default function BrandMark({
  showTagline = false,
  animated = false,
  align = 'left',
  size = 'md',
  mode = 'dark',
  onClick,
  svgClassName
}: BrandMarkProps) {
  const defaultSizeClass =
    size === 'sm' ? 'h-6 w-auto' : size === 'lg' ? 'h-16 w-auto' : 'h-10 sm:h-12 w-auto';

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center ${align === 'center' ? 'justify-center' : 'justify-start'} ${
        onClick ? 'cursor-pointer' : ''
      } ${animated ? 'animate-fadeIn' : ''}`}
    >
      <PractAceLogo
        mode={mode}
        showTagline={showTagline}
        className={svgClassName ? `${svgClassName} w-auto` : defaultSizeClass}
      />
    </div>
  );
}
