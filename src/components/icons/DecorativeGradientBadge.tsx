import React from 'react';

export type GradientTone =
  | 'saffron'
  | 'crimson'
  | 'gold'
  | 'emerald'
  | 'royal'
  | 'ocean'
  | 'rose'
  | 'teal';

interface TonePalette {
  bg: string;
  glow: string;
  ring: string;
  iconColor: string;
}

const TONE_MAP: Record<GradientTone, TonePalette> = {
  saffron: {
    bg: 'linear-gradient(135deg, #fb923c 0%, #ea580c 55%, #c2410c 100%)',
    glow: 'rgba(234, 88, 12, 0.42)',
    ring: 'rgba(255, 237, 213, 0.85)',
    iconColor: '#ffffff',
  },
  crimson: {
    bg: 'linear-gradient(135deg, #f87171 0%, #dc2626 52%, #991b1b 100%)',
    glow: 'rgba(220, 38, 38, 0.38)',
    ring: 'rgba(254, 226, 226, 0.85)',
    iconColor: '#ffffff',
  },
  gold: {
    bg: 'linear-gradient(135deg, #fde047 0%, #f59e0b 55%, #b45309 100%)',
    glow: 'rgba(245, 158, 11, 0.44)',
    ring: 'rgba(254, 249, 195, 0.9)',
    iconColor: '#ffffff',
  },
  emerald: {
    bg: 'linear-gradient(135deg, #34d399 0%, #10b981 55%, #047857 100%)',
    glow: 'rgba(16, 185, 129, 0.38)',
    ring: 'rgba(209, 250, 229, 0.85)',
    iconColor: '#ffffff',
  },
  royal: {
    bg: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 55%, #4f46e5 100%)',
    glow: 'rgba(124, 58, 237, 0.38)',
    ring: 'rgba(237, 233, 254, 0.85)',
    iconColor: '#ffffff',
  },
  ocean: {
    bg: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 55%, #1d4ed8 100%)',
    glow: 'rgba(2, 132, 199, 0.38)',
    ring: 'rgba(224, 242, 254, 0.85)',
    iconColor: '#ffffff',
  },
  rose: {
    bg: 'linear-gradient(135deg, #f472b6 0%, #e11d48 58%, #be123c 100%)',
    glow: 'rgba(225, 29, 72, 0.38)',
    ring: 'rgba(255, 228, 230, 0.85)',
    iconColor: '#ffffff',
  },
  teal: {
    bg: 'linear-gradient(135deg, #2dd4bf 0%, #0d9488 58%, #0f766e 100%)',
    glow: 'rgba(13, 148, 136, 0.38)',
    ring: 'rgba(204, 251, 241, 0.85)',
    iconColor: '#ffffff',
  },
};

export const GRADIENT_TONES: GradientTone[] = [
  'saffron',
  'gold',
  'crimson',
  'emerald',
  'royal',
  'ocean',
  'rose',
  'teal',
];

interface DecorativeGradientBadgeProps {
  tone?: GradientTone;
  size?: number;
  radius?: number;
  children: React.ReactNode;
  className?: string;
}

/**
 * Luminous decorative gradient icon container with specular sheen and soft outer glow.
 */
export const DecorativeGradientBadge: React.FC<DecorativeGradientBadgeProps> = ({
  tone = 'saffron',
  size = 30,
  radius = 9,
  children,
  className = '',
}) => {
  const palette = TONE_MAP[tone];
  return (
    <span
      className={`av-grad-icon-badge ${className}`.trim()}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${radius}px`,
        background: palette.bg,
        color: palette.iconColor,
        border: `1px solid ${palette.ring}`,
        boxShadow: `0 4px 12px ${palette.glow}, inset 0 1px 1px rgba(255, 255, 255, 0.55)`,
      }}
      aria-hidden="true"
    >
      <span className="av-grad-icon-sheen" />
      <span className="av-grad-icon-inner">{children}</span>
    </span>
  );
};
