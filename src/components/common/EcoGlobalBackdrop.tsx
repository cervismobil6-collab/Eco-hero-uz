import React from 'react';
import { NationalPatternId } from '../../types/eco';
import { NationalPatternBg } from './NationalPatternBg';

interface EcoGlobalBackdropProps {
  pattern?: NationalPatternId;
  patternOpacity?: number;
}

/**
 * Unified Global Dark Emerald EcoTech Backdrop
 * - Pure CSS atmospheric gradients + ultra-light inline vector SVG
 * - Zero large raster photos for instant paint, calm readability, and consistent depth across all pages
 */
export const EcoGlobalBackdrop: React.FC<EcoGlobalBackdropProps> = ({
  pattern = 'atlas',
  patternOpacity = 0.032,
}) => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#02120C]"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Core multi-stop dark emerald base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #02110B 0%, #041E14 45%, #03170F 78%, #010D08 100%)',
        }}
      />

      {/* Ambient luminous radial depth blooms */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[120vw] max-w-[1100px] h-[540px] rounded-full blur-3xl opacity-75"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0, 245, 160, 0.10) 0%, rgba(16, 185, 129, 0.06) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute bottom-[-18%] -left-24 w-[620px] h-[520px] rounded-full blur-3xl opacity-60"
        style={{
          background:
            'radial-gradient(circle at center, rgba(16, 185, 129, 0.11) 0%, rgba(5, 150, 105, 0.04) 48%, transparent 75%)',
        }}
      />
      <div
        className="absolute top-[38%] -right-28 w-[520px] h-[520px] rounded-full blur-3xl opacity-50"
        style={{
          background:
            'radial-gradient(circle at center, rgba(20, 184, 166, 0.09) 0%, rgba(16, 185, 129, 0.03) 50%, transparent 75%)',
        }}
      />

      {/* Ultra-light futuristic abstract Earth horizon + botanical silhouettes (Vector SVG) */}
      <svg
        className="absolute inset-0 w-full h-full opacity-90"
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ecoArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00F5A0" stopOpacity="0" />
            <stop offset="50%" stopColor="#34D399" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00F5A0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ecoWaveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#047857" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="ecoLeafGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00F5A0" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle Earth planetary horizon rings */}
        <circle
          cx="720"
          cy="1180"
          r="980"
          fill="none"
          stroke="url(#ecoArcGrad)"
          strokeWidth="1.2"
        />
        <circle
          cx="720"
          cy="1220"
          r="900"
          fill="none"
          stroke="url(#ecoArcGrad)"
          strokeWidth="0.75"
          strokeDasharray="6 10"
        />

        {/* Soft topographic ecological flow waves (river & mountain contour harmony) */}
        <path
          d="M-80 650 Q 260 570, 580 645 T 1180 620 T 1560 660"
          fill="none"
          stroke="url(#ecoWaveGrad)"
          strokeWidth="1.2"
        />
        <path
          d="M-80 710 Q 320 635, 640 705 T 1220 680 T 1560 725"
          fill="none"
          stroke="url(#ecoWaveGrad)"
          strokeWidth="0.9"
        />
        <path
          d="M-80 230 Q 340 165, 720 220 T 1520 185"
          fill="none"
          stroke="url(#ecoWaveGrad)"
          strokeWidth="0.85"
        />

        {/* Top-left delicate botanical leaf silhouette */}
        <g transform="translate(-18, -10) rotate(-14)" opacity="0.65">
          <path
            d="M40 220 C 50 110, 145 45, 255 38 C 240 148, 155 215, 40 220 Z"
            fill="url(#ecoLeafGlow)"
            stroke="#34D399"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
          <path
            d="M40 220 Q 140 130, 245 44"
            fill="none"
            stroke="#34D399"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
        </g>

        {/* Top-right subtle leaf geometry */}
        <g transform="translate(1210, 48) rotate(22)" opacity="0.55">
          <path
            d="M180 180 C 170 85, 95 25, 10 18 C 22 108, 92 168, 180 180 Z"
            fill="url(#ecoLeafGlow)"
            stroke="#00F5A0"
            strokeOpacity="0.1"
            strokeWidth="1"
          />
          <path
            d="M180 180 Q 98 102, 16 24"
            fill="none"
            stroke="#00F5A0"
            strokeOpacity="0.12"
            strokeWidth="0.9"
          />
        </g>

        {/* Bottom-right subtle layered fern/leaf motif */}
        <g transform="translate(1150, 680) rotate(-18)" opacity="0.55">
          <path
            d="M220 240 C 210 120, 120 45, 18 32 C 32 145, 118 220, 220 240 Z"
            fill="url(#ecoLeafGlow)"
            stroke="#34D399"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
          <path
            d="M220 240 Q 122 138, 24 38"
            fill="none"
            stroke="#34D399"
            strokeOpacity="0.12"
            strokeWidth="0.9"
          />
        </g>

        {/* Subtle micro ambient nodes */}
        <circle cx="230" cy="210" r="1.8" fill="#00F5A0" fillOpacity="0.28" />
        <circle cx="1180" cy="310" r="2" fill="#34D399" fillOpacity="0.24" />
        <circle cx="340" cy="790" r="1.6" fill="#00F5A0" fillOpacity="0.22" />
        <circle cx="1060" cy="820" r="2.2" fill="#34D399" fillOpacity="0.2" />
      </svg>

      {/* Ultra-light national ornament texture blended unobtrusively */}
      <NationalPatternBg
        pattern={pattern}
        opacity={Math.min(0.035, Math.max(0.015, patternOpacity * 0.7))}
        className="absolute inset-0"
      />

      {/* Subtle vignette for center focus & strong card contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 35%, rgba(1, 10, 6, 0.42) 100%)',
        }}
      />
    </div>
  );
};
