import React, { useEffect, useRef, useState } from 'react';

export type EcoSurfaceTone =
  | 'panel'
  | 'card'
  | 'vivid'
  | 'subtle'
  | 'charcoal'
  | 'brown'
  | 'crimson'
  | 'green';

export interface Eco3DSurfaceProps {
  tone?: EcoSurfaceTone;
  variant?: EcoSurfaceTone;
  interactiveTilt?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
  role?: string;
  tabIndex?: number;
  'aria-disabled'?: boolean;
  'aria-label'?: string;
  className?: string;
  children: React.ReactNode;
  title?: string;
}

const TONE_CLASSES: Record<EcoSurfaceTone, string> = {
  panel: 'eco-glass-panel rounded-2xl',
  vivid: 'eco-glass-vivid rounded-2xl',
  card: 'eco-glass-card rounded-xl',
  subtle: 'eco-glass-subtle rounded-xl',
  charcoal: 'eco-surface-charcoal rounded-2xl',
  brown: 'eco-surface-brown rounded-2xl',
  crimson: 'eco-surface-crimson rounded-2xl',
  green: 'eco-surface-green rounded-2xl',
};

export const Eco3DSurface: React.FC<Eco3DSurfaceProps> = ({
  tone,
  variant,
  interactiveTilt = false,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  'aria-disabled': ariaDisabled,
  'aria-label': ariaLabel,
  className = '',
  children,
  title,
}) => {
  const resolvedTone: EcoSurfaceTone = tone || variant || 'card';
  const baseClass = `relative overflow-hidden transition-all duration-200 ${TONE_CLASSES[resolvedTone]} ${
    interactiveTilt ? 'eco-pressable will-change-transform' : ''
  } ${className}`;

  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties | undefined>(undefined);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!interactiveTilt || reducedMotionRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-ny * 3.0).toFixed(2);
    const ry = (nx * 3.0).toFixed(2);
    setTiltStyle({
      transform: `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-1px)`,
    });
  };

  const handleMouseLeave = () => {
    if (interactiveTilt) {
      setTiltStyle(undefined);
    }
  };

  if (onClick && !role) {
    return (
      <button
        type="button"
        onClick={onClick}
        onKeyDown={onKeyDown}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={tiltStyle}
        title={title}
        aria-disabled={ariaDisabled}
        aria-label={ariaLabel}
        className={baseClass}
      >
        {children}
      </button>
    );
  }

  return (
    <div
      role={role}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
      title={title}
      aria-disabled={ariaDisabled}
      aria-label={ariaLabel}
      className={baseClass}
    >
      {children}
    </div>
  );
};

export interface EcoSectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
  action?: React.ReactNode;
  variant?: 'default' | 'charcoal';
  className?: string;
}

export const EcoSectionHeader: React.FC<EcoSectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  icon,
  action,
  variant = 'default',
  className = '',
}) => {
  const isCharcoal = variant === 'charcoal';

  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) {
      return (
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
            isCharcoal
              ? 'bg-[#6D442B]/55 border border-[#8B5A3C]/50 text-[#6EE7B7]'
              : 'eco-well text-[#2D6A42]'
          }`}
        >
          {icon}
        </div>
      );
    }
    const IconComp = icon as React.ComponentType<{ className?: string }>;
    return (
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          isCharcoal
            ? 'bg-[#6D442B]/55 border border-[#8B5A3C]/50'
            : 'eco-well'
        }`}
      >
        <IconComp className={`w-4 h-4 ${isCharcoal ? 'text-[#6EE7B7]' : 'text-[#2D6A42]'}`} />
      </div>
    );
  };

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 ${
        isCharcoal
          ? 'rounded-2xl bg-[#1E1916]/90 backdrop-blur-md border border-[#8B5A3C]/45 px-3.5 py-2.5 shadow-md text-white'
          : ''
      } ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {renderIcon()}
        <div className="min-w-0">
          {eyebrow && (
            <div
              className={`text-[10px] font-extrabold uppercase tracking-wider truncate ${
                isCharcoal ? 'text-[#F59E0B]' : 'text-[#B84233]'
              }`}
            >
              {eyebrow}
            </div>
          )}
          <h3
            className={`text-sm sm:text-[15px] font-black tracking-tight truncate ${
              isCharcoal ? 'text-white' : 'text-[#1C1917]'
            }`}
          >
            {title}
          </h3>
          {subtitle && (
            <p
              className={`text-[11px] truncate ${
                isCharcoal ? 'text-[#D6CEC5]' : 'text-[#5C554E]'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export type EcoMetaItem = string | { label: string; accent?: boolean } | undefined | null | false;

export interface EcoMetaLineProps {
  items: EcoMetaItem[];
  className?: string;
}

export const EcoMetaLine: React.FC<EcoMetaLineProps> = ({ items, className = '' }) => {
  const normalized = items
    .map(item => {
      if (!item) return null;
      if (typeof item === 'string') {
        const clean = item.trim();
        return clean ? { label: clean, accent: false } : null;
      }
      const clean = item.label?.trim();
      return clean ? { label: clean, accent: Boolean(item.accent) } : null;
    })
    .filter((x): x is { label: string; accent: boolean } => x !== null);

  if (normalized.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-[#5C554E] ${className}`}>
      {normalized.map((item, idx) => (
        <React.Fragment key={`${item.label}-${idx}`}>
          {idx > 0 && <span aria-hidden="true" className="text-[#6D442B]/55">·</span>}
          <span className={item.accent ? 'text-[#2D6A42]' : undefined}>{item.label}</span>
        </React.Fragment>
      ))}
    </div>
  );
};

export interface AnimatedMetricNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export const AnimatedMetricNumber: React.FC<AnimatedMetricNumberProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}) => {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const [displayValue, setDisplayValue] = useState<number>(safeTarget);
  const prevRef = useRef<number>(safeTarget);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = safeTarget;

    if (
      typeof window === 'undefined' ||
      startVal === safeTarget ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      setDisplayValue(safeTarget);
      return;
    }

    let rafId = 0;
    const duration = 420;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (safeTarget - startVal) * eased;
      setDisplayValue(decimals > 0 ? Number(current.toFixed(decimals)) : Math.round(current));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(safeTarget);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [safeTarget, decimals]);

  const formatted =
    decimals > 0
      ? displayValue.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(displayValue).toLocaleString();

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
