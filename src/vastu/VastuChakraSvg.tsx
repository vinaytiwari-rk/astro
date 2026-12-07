import React from 'react';
import { VASTU_16_ZONES, type VastuZoneId, type VastuZoneSpec } from './astroVastuEngine';

export interface VastuChakraSvgProps {
  selectedZoneId: VastuZoneId;
  onSelectZone: (id: VastuZoneId) => void;
  highlightedZones?: Set<VastuZoneId>;
  doshaZones?: Set<VastuZoneId>;
  facingDegrees?: number;
  isHi?: boolean;
}

export const VastuChakraSvg: React.FC<VastuChakraSvgProps> = ({
  selectedZoneId,
  onSelectZone,
  highlightedZones,
  doshaZones,
  facingDegrees = 0,
  isHi = false,
}) => {
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 178;
  const midR = 116;
  const innerR = 54;

  const polar = (r: number, degClockwiseFromNorth: number) => {
    const rad = ((degClockwiseFromNorth - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const wedgePath = (rIn: number, rOut: number, startDeg: number, endDeg: number) => {
    const p1 = polar(rOut, startDeg);
    const p2 = polar(rOut, endDeg);
    const p3 = polar(rIn, endDeg);
    const p4 = polar(rIn, startDeg);
    return `M ${p1.x} ${p1.y} A ${rOut} ${rOut} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rIn} ${rIn} 0 0 0 ${p4.x} ${p4.y} Z`;
  };

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      style={{ width: '100%', maxWidth: 400, height: 'auto', display: 'block', margin: '0 auto' }}
      role="img"
      aria-label={isHi ? '16-क्षेत्रीय वास्तु चक्र' : '16-Zone Vastu Chakra'}
    >
      <circle cx={cx} cy={cy} r={outerR + 8} fill="none" stroke="rgba(148,163,184,0.3)" strokeWidth="1" />

      {/* Rotating Compass Alignment Pointer */}
      <g
        className="av-vastu-needle"
        style={{
          transformOrigin: `${cx}px ${cy}px`,
          transform: `rotate(${facingDegrees}deg)`,
          pointerEvents: 'none',
        }}
      >
        <polygon
          points={`${cx},${cy - outerR - 14} ${cx - 5},${cy - outerR - 4} ${cx + 5},${cy - outerR - 4}`}
          fill="#b45309"
        />
      </g>

      {VASTU_16_ZONES.map((z: VastuZoneSpec) => {
        const start = z.angleDeg - 11.25;
        const end = z.angleDeg + 11.25;
        const isSelected = z.id === selectedZoneId;
        const isDosha = doshaZones?.has(z.id);
        const isHighlight = highlightedZones?.has(z.id);
        const labelPos = polar((outerR + midR) / 2, z.angleDeg);
        const devtaPos = polar((midR + innerR) / 2, z.angleDeg);

        const fillOpacity = isSelected ? 0.34 : isDosha ? 0.25 : isHighlight ? 0.2 : 0.1;
        const strokeColor = isSelected ? '#0f766e' : isDosha ? '#dc2626' : z.colorHex;

        return (
          <g
            key={z.id}
            style={{ cursor: 'pointer' }}
            onClick={() => onSelectZone(z.id)}
          >
            <path
              className={`av-vastu-wedge ${isSelected ? 'is-selected' : ''}`}
              d={wedgePath(innerR, outerR, start, end)}
              fill={isDosha ? '#ef4444' : z.colorHex}
              fillOpacity={fillOpacity}
              stroke={strokeColor}
              strokeWidth={isSelected ? 2.2 : 0.9}
            />
            <text
              x={labelPos.x}
              y={labelPos.y - 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fontWeight="700"
              fill="currentColor"
            >
              {z.id}
            </text>
            <text
              x={labelPos.x}
              y={labelPos.y + 10}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="7.5"
              fill="currentColor"
              opacity="0.78"
            >
              {z.element}
            </text>
            <text
              x={devtaPos.x}
              y={devtaPos.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="7"
              fill="currentColor"
              opacity="0.82"
            >
              {z.rulingPlanet.slice(0, 3)}
            </text>
          </g>
        );
      })}

      {/* Center Brahmasthan */}
      <circle
        cx={cx}
        cy={cy}
        r={innerR - 3}
        fill="rgba(234, 179, 8, 0.16)"
        stroke="#ca8a04"
        strokeWidth="1.5"
      />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="currentColor">
        {isHi ? 'ब्रह्मस्थान' : 'Brahmasthan'}
      </text>
      <text x={cx} y={cy + 8} textAnchor="middle" fontSize="7.5" fill="currentColor" opacity="0.8">
        {isHi ? 'आकाश तत्व (Center)' : 'Space · Open Core'}
      </text>
    </svg>
  );
};
