import React, { useId } from 'react';
import { NationalPatternId } from '../../types/eco';

interface NationalPatternBgProps {
  pattern?: NationalPatternId;
  opacity?: number;
  className?: string;
}

export const NationalPatternBg: React.FC<NationalPatternBgProps> = ({
  pattern = 'atlas',
  opacity = 0.045,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '_');

  if (!pattern || pattern === 'none' || opacity <= 0) {
    return null;
  }

  const patternId = `uz_ornament_${pattern}_${uid}`;

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none w-full h-full ${className}`}
      style={{ opacity, color: 'var(--eco-primary, #15803D)' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {pattern === 'atlas' && (
          <pattern id={patternId} width="64" height="64" patternUnits="userSpaceOnUse">
            <path
              d="M0 16 Q 16 0, 32 16 T 64 16 M0 48 Q 16 32, 32 48 T 64 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M16 0 Q 32 16, 16 32 T 16 64 M48 0 Q 64 16, 48 32 T 48 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeOpacity="0.65"
            />
            <circle cx="32" cy="32" r="2.2" fill="currentColor" fillOpacity="0.45" />
          </pattern>
        )}

        {pattern === 'ikat' && (
          <pattern id={patternId} width="48" height="72" patternUnits="userSpaceOnUse">
            <polygon
              points="24,4 44,36 24,68 4,36"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <polygon
              points="24,18 35,36 24,54 13,36"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <line x1="24" y1="0" x2="24" y2="72" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 3" />
          </pattern>
        )}

        {pattern === 'kosa_gul' && (
          <pattern id={patternId} width="72" height="72" patternUnits="userSpaceOnUse">
            <circle cx="36" cy="36" r="14" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <path
              d="M36 10 C42 22, 42 26, 36 36 C30 26, 30 22, 36 10 Z M36 62 C42 50, 42 46, 36 36 C30 46, 30 50, 36 62 Z M10 36 C22 30, 26 30, 36 36 C26 42, 22 42, 10 36 Z M62 36 C50 30, 46 30, 36 36 C46 42, 50 42, 62 36 Z"
              fill="currentColor"
              fillOpacity="0.25"
            />
            <circle cx="0" cy="0" r="5" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="72" cy="0" r="5" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="0" cy="72" r="5" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="72" cy="72" r="5" fill="none" stroke="currentColor" strokeWidth="0.9" />
          </pattern>
        )}

        {pattern === 'girih' && (
          <pattern id={patternId} width="80" height="80" patternUnits="userSpaceOnUse">
            <polygon
              points="40,6 50,24 70,24 56,38 70,56 50,56 40,74 30,56 10,56 24,38 10,24 30,24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
            />
            <rect
              x="28"
              y="28"
              width="24"
              height="24"
              transform="rotate(45 40 40)"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.85"
              strokeOpacity="0.7"
            />
            <circle cx="40" cy="40" r="4" fill="currentColor" fillOpacity="0.3" />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};
