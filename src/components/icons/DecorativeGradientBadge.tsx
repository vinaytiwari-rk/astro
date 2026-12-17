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
    bg: '#FACC15',
    glow: 'rgba(234, 179, 8, 0.44)',
    ring: '#FEF08A',
    iconColor: '#78350F',
  },
  crimson: {
    bg: '#FB7185',
    glow: 'rgba(225, 29, 72, 0.36)',
    ring: '#FFE4E6',
    iconColor: '#FFFFFF',
  },
  gold: {
    bg: '#F5C542',
    glow: 'rgba(212, 160, 23, 0.46)',
    ring: '#FEF9C3',
    iconColor: '#78350F',
  },
  emerald: {
    bg: '#FBCFE8',
    glow: 'rgba(236, 72, 153, 0.36)',
    ring: '#FCE7F3',
    iconColor: '#9D174D',
  },
  royal: {
    bg: '#E0E7FF',
    glow: 'rgba(99, 102, 241, 0.32)',
    ring: '#C7D2FE',
    iconColor: '#3730A3',
  },
  ocean: {
    bg: '#BAE6FD',
    glow: 'rgba(2, 132, 199, 0.32)',
    ring: '#E0F2FE',
    iconColor: '#075985',
  },
  rose: {
    bg: '#F9A8D4',
    glow: 'rgba(236, 72, 153, 0.38)',
    ring: '#FCE7F3',
    iconColor: '#831843',
  },
  teal: {
    bg: '#FDE68A',
    glow: 'rgba(146, 64, 14, 0.34)',
    ring: '#FEF3C7',
    iconColor: '#5C2A12',
  },
};

export const GRADIENT_TONES: GradientTone[] = [
  'gold',
  'rose',
  'saffron',
  'crimson',
  'royal',
  'ocean',
  'emerald',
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
 * Solid glowing cartoonish medallion badge (zero gradients, crisp outer ambient aura).
 */
export const DecorativeGradientBadge: React.FC<DecorativeGradientBadgeProps> = ({
  tone = 'gold',
  size = 30,
  radius = 9,
  children,
  className = '',
}) => {
  const palette = TONE_MAP[tone];
  return (
    <span
      className={`av-grad-icon-badge av-alive-icon ${className}`.trim()}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${radius}px`,
        backgroundColor: palette.bg,
        color: palette.iconColor,
        border: `1.5px solid ${palette.ring}`,
        boxShadow: `0 0 14px ${palette.glow}, 0 4px 10px ${palette.glow}`,
      }}
      aria-hidden="true"
    >
      <span className="av-grad-icon-inner">{children}</span>
    </span>
  );
};
