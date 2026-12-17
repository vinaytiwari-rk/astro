import React from 'react';

export type CartoonIconName =
  | 'dhol_shehnai'
  | 'griha_pravesh'
  | 'vahan'
  | 'property'
  | 'deepak'
  | 'jain_pachchakkhan'
  | 'pancha_pakshi'
  | 'kundli'
  | 'matching'
  | 'panchang'
  | 'festivals'
  | 'vastu'
  | 'medini'
  | 'predictions'
  | 'workstation'
  | 'numerology'
  | 'sade_sati'
  | 'doshas'
  | 'lal_kitab'
  | 'kp_system'
  | 'baby_muhurta'
  | 'gemstones'
  | 'btr'
  | 'palmistry'
  | 'calendars'
  | 'election_badge'
  | 'cinema_clap'
  | 'agriculture_crop'
  | 'health_ayurveda'
  | 'media_broadcast'
  | 'home'
  | 'share'
  | 'search'
  | 'settings'
  | 'printer'
  | 'menu'
  | 'earth_brown'
  | 'weather_cloud'
  | 'politics_crown'
  | 'economy_coin'
  | 'events_radar'
  | 'tarot_cards'
  | 'office_building'
  | 'gallery_art'
  | 'library_book'
  | 'compass_vastu'
  | 'pro_rocket';

interface CartoonAstroIconProps {
  name: CartoonIconName;
  size?: number;
  className?: string;
}

/**
 * Graphical cartoonish SVG icons styled after festive Indian Panchang & DrikPanchang emblems.
 */
export const CartoonAstroIcon: React.FC<CartoonAstroIconProps> = ({
  name,
  size = 38,
  className = '',
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: `av-cartoon-svg ${className}`.trim(),
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'dhol_shehnai':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF1E6" stroke="#F59E0B" strokeWidth="2" />
          {/* Golden Shehnai Pipe */}
          <path d="M18 19 L42 12 L46 21 L21 25 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="45" cy="16.5" rx="3.5" ry="6.5" transform="rotate(-14 45 16.5)" fill="#DC2626" stroke="#92400E" strokeWidth="1.6" />
          <circle cx="17" cy="22" r="3" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          {/* Red & Gold Dholak Drum */}
          <rect x="14" y="29" width="32" height="20" rx="8" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <ellipse cx="16" cy="39" rx="4.5" ry="10" fill="#FEF3C7" stroke="#7F1D1D" strokeWidth="1.8" />
          <ellipse cx="44" cy="39" rx="4.5" ry="10" fill="#FEF3C7" stroke="#7F1D1D" strokeWidth="1.8" />
          <path d="M20 30 L26 48 L32 30 L38 48 L41 34" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="51" cy="28" r="2" fill="#F59E0B" />
          <circle cx="12" cy="17" r="2" fill="#EA580C" />
        </svg>
      );

    case 'griha_pravesh':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
          {/* Cottage Roof */}
          <path d="M10 31 L32 13 L54 31 Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
          {/* House Body */}
          <rect x="16" y="30" width="32" height="22" rx="3" fill="#FEF9C3" stroke="#92400E" strokeWidth="2" />
          {/* Door */}
          <rect x="27" y="37" width="10" height="15" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="1.6" />
          {/* Marigold Toran Garland */}
          <path d="M18 31 Q25 36 32 31 Q39 36 46 31" stroke="#16A34A" strokeWidth="2.5" fill="none" />
          <circle cx="25" cy="33.5" r="2.2" fill="#F59E0B" />
          <circle cx="39" cy="33.5" r="2.2" fill="#F59E0B" />
          {/* Tiny Kalash on side */}
          <circle cx="44" cy="46" r="4" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          <path d="M41 42 L44 37 L47 42 Z" fill="#16A34A" />
        </svg>
      );

    case 'vahan':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
          {/* Cartoon Red Car Cabin */}
          <path d="M17 31 L23 20 H41 L47 31 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 22 H40 L44 30 H20 Z" fill="#BAE6FD" stroke="#7F1D1D" strokeWidth="1.4" />
          {/* Car Body */}
          <rect x="11" y="30" width="42" height="14" rx="5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          {/* Auspicious Swastik Dot on Hood */}
          <circle cx="32" cy="37" r="3.5" fill="#FEF08A" />
          {/* Headlights */}
          <circle cx="15" cy="36" r="2.6" fill="#FDE047" stroke="#92400E" strokeWidth="1" />
          <circle cx="49" cy="36" r="2.6" fill="#FDE047" stroke="#92400E" strokeWidth="1" />
          {/* Wheels */}
          <circle cx="20" cy="45" r="5.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="20" cy="45" r="2.2" fill="#E2E8F0" />
          <circle cx="44" cy="45" r="5.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="44" cy="45" r="2.2" fill="#E2E8F0" />
        </svg>
      );

    case 'property':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEFCE8" stroke="#EAB308" strokeWidth="2" />
          <path d="M11 32 L27 17 L43 32 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="15" y="31" width="24" height="18" rx="2" fill="#FFFFFF" stroke="#14532D" strokeWidth="1.8" />
          <rect x="23" y="37" width="8" height="12" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          {/* Giant Golden Key */}
          <circle cx="47" cy="24" r="6" fill="#FACC15" stroke="#854D0E" strokeWidth="1.8" />
          <circle cx="47" cy="24" r="2" fill="#FEFCE8" />
          <path d="M47 30 V48 H53 M47 42 H52" stroke="#CA8A04" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'deepak':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF7ED" stroke="#FB923C" strokeWidth="2" />
          {/* Glowing Sacred Aura */}
          <circle cx="32" cy="23" r="13" fill="#FEF08A" opacity="0.7" />
          {/* Flame */}
          <path d="M32 10 C39 18 40 27 32 32 C24 27 25 18 32 10 Z" fill="#F97316" stroke="#9A3412" strokeWidth="1.6" />
          <path d="M32 16 C36 21 36 27 32 30 C28 27 28 21 32 16 Z" fill="#FDE047" />
          {/* Clay Diya Lamp Bowl */}
          <path d="M12 34 Q32 39 52 34 C50 47 42 52 32 52 C22 52 14 47 12 34 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="2" />
          <ellipse cx="32" cy="34.5" rx="18" ry="3.5" fill="#FDBA74" stroke="#7C2D12" strokeWidth="1.5" />
          <circle cx="17" cy="18" r="2" fill="#F59E0B" />
          <circle cx="47" cy="18" r="2" fill="#F59E0B" />
        </svg>
      );

    case 'jain_pachchakkhan':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />
          {/* Sacred Lotus Petals */}
          <path d="M32 14 C37 22 37 31 32 35 C27 31 27 22 32 14 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          <path d="M22 19 C28 24 30 32 28 36 C21 33 19 25 22 19 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
          <path d="M42 19 C45 25 43 33 36 36 C34 32 36 24 42 19 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
          {/* Golden Bowl & Dharma Base */}
          <path d="M16 39 H48 C46 47 40 51 32 51 C24 51 18 47 16 39 Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          <circle cx="32" cy="45" r="3" fill="#DC2626" />
        </svg>
      );

    case 'pancha_pakshi':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="2" />
          {/* Fanned Peacock Feathers */}
          <ellipse cx="22" cy="24" rx="9" ry="13" transform="rotate(-24 22 24)" fill="#10B981" stroke="#065F46" strokeWidth="1.6" />
          <circle cx="20" cy="19" r="3.5" fill="#FACC15" />
          <circle cx="20" cy="19" r="1.7" fill="#1D4ED8" />
          <ellipse cx="32" cy="20" rx="8" ry="13" fill="#059669" stroke="#065F46" strokeWidth="1.6" />
          <circle cx="32" cy="15" r="3.5" fill="#FACC15" />
          <circle cx="32" cy="15" r="1.7" fill="#1D4ED8" />
          {/* Bird Body & Head */}
          <path d="M27 36 C27 29 35 25 41 25 C45 25 47 28 45 31 C42 34 45 43 37 48 C29 48 27 42 27 36 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.8" />
          <path d="M46 27 L52 29 L46 31 Z" fill="#F59E0B" />
          <circle cx="42" cy="28" r="1.5" fill="#FFFFFF" />
          <path d="M33 48 V53 M39 48 V53" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'kundli':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <rect x="15" y="15" width="34" height="34" rx="4" fill="#FEF3C7" stroke="#9A3412" strokeWidth="2" />
          <path d="M15 15 L49 49 M49 15 L15 49 M32 15 L49 32 L32 49 L15 32 Z" stroke="#DC2626" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="3.5" fill="#EA580C" />
        </svg>
      );

    case 'matching':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF1F2" stroke="#F43F5E" strokeWidth="2" />
          <path d="M24 44 C15 37 12 31 12 25 C12 20 16 17 20 17 C23 17 25 19 26 21 C27 19 29 17 32 17 C36 17 40 20 40 25 C40 31 37 37 24 44 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="1.8" />
          <path d="M39 47 C33 42 30 37 30 32 C30 28 33 26 36 26 C38 26 39 27 40 29 C41 27 42 26 44 26 C47 26 50 28 50 32 C50 37 47 42 39 47 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="1.8" />
        </svg>
      );

    case 'panchang':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEFCE8" stroke="#F59E0B" strokeWidth="2" />
          {/* Sun Rays */}
          <path d="M32 8 V14 M32 50 V56 M8 32 H14 M50 32 H56 M15 15 L19 19 M45 45 L49 49 M49 15 L45 19 M19 45 L15 49" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="32" r="13" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <circle cx="28" cy="30" r="1.6" fill="#78350F" />
          <circle cx="36" cy="30" r="1.6" fill="#78350F" />
          <path d="M27 35 Q32 39 37 35" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'festivals':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF7ED" stroke="#F97316" strokeWidth="2" />
          {/* Mango Leaves */}
          <path d="M22 25 C16 17 22 13 28 21 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.4" />
          <path d="M42 25 C48 17 42 13 36 21 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.4" />
          {/* Coconut */}
          <circle cx="32" cy="21" r="7" fill="#78350F" stroke="#451A03" strokeWidth="1.6" />
          {/* Brass Kalash Pot */}
          <path d="M22 28 H42 C46 34 45 49 32 50 C19 49 18 34 22 28 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <path d="M29 36 H35 M32 33 V39" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'vastu':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2.2" />
          <polygon points="32,11 49,27 49,49 15,49 15,27" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="32,19 41,32 32,45 23,32" fill="#EC4899" stroke="#831843" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="3.5" fill="#FDE047" />
        </svg>
      );

    case 'medini':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="18" fill="#5C2A12" stroke="#D97706" strokeWidth="2" />
          <ellipse cx="32" cy="32" rx="18" ry="6.5" stroke="#FDE68A" strokeWidth="1.5" fill="none" />
          <ellipse cx="32" cy="32" rx="8" ry="18" stroke="#FDE68A" strokeWidth="1.5" fill="none" />
          <circle cx="44" cy="21" r="3" fill="#FACC15" />
          <circle cx="20" cy="41" r="2.8" fill="#F59E0B" />
        </svg>
      );

    case 'predictions':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#EEF2FF" stroke="#6366F1" strokeWidth="2" />
          <circle cx="32" cy="29" r="14" fill="#818CF8" stroke="#312E81" strokeWidth="2" />
          <path d="M27 24 L29 28 L33 29 L29 31 L27 35 L25 31 L21 29 L25 28 Z" fill="#FDE047" />
          <rect x="21" y="44" width="22" height="6" rx="3" fill="#F59E0B" stroke="#78350F" strokeWidth="1.6" />
        </svg>
      );

    case 'workstation':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
          <rect x="13" y="16" width="38" height="26" rx="4" fill="#FFFFFF" stroke="#312E81" strokeWidth="2" />
          <rect x="17" y="20" width="14" height="18" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
          <rect x="34" y="20" width="13" height="8" rx="2" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.3" />
          <rect x="34" y="30" width="13" height="8" rx="2" fill="#D1FAE5" stroke="#059669" strokeWidth="1.3" />
          <path d="M25 46 H39 L42 50 H22 Z" fill="#4F46E5" />
        </svg>
      );

    case 'numerology':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FAF5FF" stroke="#A855F7" strokeWidth="2" />
          <rect x="15" y="15" width="34" height="34" rx="5" fill="#FFFFFF" stroke="#6B21A8" strokeWidth="2" />
          <path d="M26 15 V49 M38 15 V49 M15 26 H49 M15 38 H49" stroke="#C084FC" strokeWidth="1.6" />
          <circle cx="20.5" cy="20.5" r="2.5" fill="#F59E0B" />
          <circle cx="32" cy="32" r="2.8" fill="#EF4444" />
          <circle cx="43.5" cy="43.5" r="2.5" fill="#10B981" />
        </svg>
      );

    case 'sade_sati':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <circle cx="32" cy="32" r="11" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="32" cy="32" rx="21" ry="6.5" transform="rotate(-22 32 32)" stroke="#334155" strokeWidth="2.4" fill="none" />
        </svg>
      );

    case 'doshas':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF2F2" stroke="#EF4444" strokeWidth="2" />
          <path d="M32 14 L46 21 V33 C46 42 39 48 32 51 C25 48 18 42 18 33 V21 Z" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="2" />
          <path d="M27 32 L31 36 L38 27" stroke="#15803D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'lal_kitab':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
          <rect x="17" y="14" width="30" height="36" rx="4" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <rect x="21" y="14" width="4" height="36" fill="#991B1B" />
          <circle cx="35" cy="31" r="6" fill="#FDE047" />
        </svg>
      );

    case 'kp_system':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
          <circle cx="32" cy="32" r="16" stroke="#4F46E5" strokeWidth="2" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="8" stroke="#EA580C" strokeWidth="1.8" fill="#FEF3C7" />
          <path d="M32 11 V53 M11 32 H53" stroke="#6366F1" strokeWidth="1.5" />
        </svg>
      );

    case 'baby_muhurta':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FDF2F8" stroke="#EC4899" strokeWidth="2" />
          <path d="M16 32 H48 C46 42 39 46 32 46 C25 46 18 42 16 32 Z" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" />
          <circle cx="32" cy="27" r="6" fill="#FDE68A" stroke="#9D174D" strokeWidth="1.6" />
          <path d="M21 47 L17 52 M43 47 L47 52 M15 52 H49" stroke="#9D174D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'gemstones':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="2" />
          <polygon points="22,18 42,18 50,28 32,50 14,28" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" strokeLinejoin="round" />
          <path d="M14 28 H50 M22 18 L27 28 L32 50 L37 28 L42 18" stroke="#E0F2FE" strokeWidth="1.5" fill="none" />
        </svg>
      );

    case 'btr':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <circle cx="32" cy="32" r="17" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.2" />
          <path d="M32 21 V32 L40 36" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.2" fill="#B45309" />
        </svg>
      );

    case 'palmistry':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF7ED" stroke="#F97316" strokeWidth="2" />
          <path d="M21 36 V22 C21 20 24 20 24 22 V31 M25 31 V18 C25 16 28 16 28 18 V30 M29 30 V16 C29 14 33 14 33 16 V30 M34 31 V19 C34 17 37 17 37 19 V33 M38 35 L43 29 C45 28 47 30 45 32 L39 42 C37 47 33 49 28 49 C23 49 21 44 21 36 Z" fill="#FED7AA" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M24 38 Q30 35 36 39" stroke="#DC2626" strokeWidth="1.5" fill="none" />
        </svg>
      );

    case 'election_badge':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <path d="M22 39 L32 49 L42 39" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.6" />
          <circle cx="32" cy="27" r="13" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          <path d="M32 19 L34.5 24 L40 24.8 L36 28.6 L37 34 L32 31.3 L27 34 L28 28.6 L24 24.8 L29.5 24 Z" fill="#991B1B" />
        </svg>
      );

    case 'cinema_clap':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2" />
          <rect x="14" y="26" width="36" height="23" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <path d="M14 25 L48 16 L50 22 L16 30 Z" fill="#EC4899" stroke="#831843" strokeWidth="1.6" />
          <circle cx="32" cy="37" r="6" fill="#FDE047" />
        </svg>
      );

    case 'agriculture_crop':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#ECFDF5" stroke="#16A34A" strokeWidth="2" />
          <path d="M32 48 V22" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="25" cy="26" rx="5" ry="3" transform="rotate(-35 25 26)" fill="#FACC15" stroke="#854D0E" strokeWidth="1.4" />
          <ellipse cx="39" cy="26" rx="5" ry="3" transform="rotate(35 39 26)" fill="#FACC15" stroke="#854D0E" strokeWidth="1.4" />
          <ellipse cx="25" cy="35" rx="5" ry="3" transform="rotate(-35 25 35)" fill="#FBBF24" stroke="#854D0E" strokeWidth="1.4" />
          <ellipse cx="39" cy="35" rx="5" ry="3" transform="rotate(35 39 35)" fill="#FBBF24" stroke="#854D0E" strokeWidth="1.4" />
          <ellipse cx="32" cy="18" rx="3.5" ry="5" fill="#FDE047" stroke="#854D0E" strokeWidth="1.4" />
        </svg>
      );

    case 'health_ayurveda':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#F0FDF4" stroke="#22C55E" strokeWidth="2" />
          <path d="M18 33 H46 C44 45 38 49 32 49 C26 49 20 45 18 33 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
          <path d="M26 24 C29 18 35 18 38 24 C34 27 30 27 26 24 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="1.6" />
          <path d="M32 21 V31 M30 38 H34 M32 36 V40" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'media_broadcast':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <rect x="15" y="18" width="34" height="24" rx="5" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="2" />
          <polygon points="28,24 28,36 39,30" fill="#EA580C" />
          <path d="M24 46 H40" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'home':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFFBEB" stroke="#EAB308" strokeWidth="2.2" />
          <path d="M12 31 L32 13 L52 31 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          <rect x="18" y="30" width="28" height="20" rx="4" fill="#FFFFFF" stroke="#92400E" strokeWidth="2" />
          <rect x="27" y="37" width="10" height="13" rx="2" fill="#D97706" />
          <circle cx="48" cy="16" r="4" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
        </svg>
      );

    case 'share':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FDF2F8" stroke="#EC4899" strokeWidth="2.2" />
          <line x1="22" y1="32" x2="41" y2="21" stroke="#9D174D" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="22" y1="32" x2="41" y2="43" stroke="#9D174D" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="20" cy="32" r="6" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
          <circle cx="43" cy="20" r="6" fill="#F472B6" stroke="#831843" strokeWidth="2" />
          <circle cx="43" cy="44" r="6" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
        </svg>
      );

    case 'search':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF9C3" stroke="#EAB308" strokeWidth="2.2" />
          <circle cx="28" cy="28" r="12" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
          <path d="M37 37 L48 48" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <path d="M28 21 L29.8 25.5 L34.5 26 L31 29 L32 33.5 L28 31 L24 33.5 L25 29 L21.5 26 L26.2 25.5 Z" fill="#FACC15" />
        </svg>
      );

    case 'settings':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFFBEB" stroke="#EAB308" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="15" fill="#FDE047" stroke="#92400E" strokeWidth="2.4" strokeDasharray="6 3" />
          <circle cx="32" cy="32" r="6.5" fill="#FFFFFF" stroke="#92400E" strokeWidth="2.2" />
        </svg>
      );

    case 'printer':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
          <rect x="20" y="13" width="24" height="10" rx="2" fill="#FFFFFF" stroke="#92400E" strokeWidth="1.8" />
          <rect x="14" y="22" width="36" height="18" rx="5" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
          <rect x="20" y="34" width="24" height="15" rx="2" fill="#FFFFFF" stroke="#92400E" strokeWidth="1.8" />
          <line x1="24" y1="39" x2="40" y2="39" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
          <line x1="24" y1="44" x2="36" y2="44" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'menu':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF9C3" stroke="#EAB308" strokeWidth="2.2" />
          <rect x="17" y="19" width="30" height="5.5" rx="2.75" fill="#B45309" />
          <rect x="17" y="29" width="30" height="5.5" rx="2.75" fill="#D97706" />
          <rect x="17" y="39" width="22" height="5.5" rx="2.75" fill="#991B1B" />
          <circle cx="45" cy="41.5" r="3.5" fill="#FACC15" stroke="#92400E" strokeWidth="1.4" />
        </svg>
      );

    case 'earth_brown':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="19" fill="#5C2A12" stroke="#F5C542" strokeWidth="2.2" />
          <ellipse cx="32" cy="32" rx="9" ry="19" stroke="#FDE68A" strokeWidth="1.6" fill="none" />
          <path d="M13 32 H51 M17 22 H47 M17 42 H47" stroke="#FDE68A" strokeWidth="1.5" />
          <circle cx="45" cy="18" r="3.5" fill="#FACC15" />
        </svg>
      );

    case 'weather_cloud':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF9C3" stroke="#D97706" strokeWidth="2.2" />
          <circle cx="42" cy="21" r="7" fill="#FACC15" stroke="#92400E" strokeWidth="1.6" />
          <path d="M18 39 H44 C48 39 50 35 48 31 C46 28 42 28 40 29 C38 23 30 22 26 27 C21 27 17 31 18 39 Z" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 44 L22 49 M32 44 L30 49 M40 44 L38 49" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'politics_crown':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
          <path d="M14 42 L18 22 L27 32 L32 18 L37 32 L46 22 L50 42 Z" fill="#FACC15" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          <rect x="14" y="42" width="36" height="6" rx="2.5" fill="#B45309" />
          <circle cx="32" cy="34" r="3" fill="#DC2626" />
        </svg>
      );

    case 'economy_coin':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF9C3" stroke="#D97706" strokeWidth="2.2" />
          <circle cx="28" cy="35" r="13" fill="#FACC15" stroke="#78350F" strokeWidth="2" />
          <circle cx="37" cy="27" r="11" fill="#FDE047" stroke="#92400E" strokeWidth="2" />
          <text x="37" y="31" textAnchor="middle" fontSize="13" fontWeight="900" fill="#78350F">₹</text>
        </svg>
      );

    case 'events_radar':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF7ED" stroke="#B45309" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="19" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="11" fill="none" stroke="#D97706" strokeWidth="1.8" />
          <line x1="32" y1="32" x2="45" y2="19" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="3.5" fill="#78350F" />
          <circle cx="43" cy="24" r="3" fill="#DC2626" />
        </svg>
      );

    case 'tarot_cards':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2.2" />
          <rect x="16" y="18" width="18" height="27" rx="3" transform="rotate(-12 25 31)" fill="#FDE047" stroke="#9D174D" strokeWidth="2" />
          <rect x="28" y="17" width="18" height="27" rx="3" transform="rotate(10 37 30)" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" />
          <circle cx="37" cy="30" r="4.5" fill="#FFFFFF" stroke="#DB2777" strokeWidth="1.5" />
        </svg>
      );

    case 'office_building':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2.2" />
          <rect x="17" y="18" width="18" height="32" rx="3" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" />
          <rect x="35" y="25" width="13" height="25" rx="2.5" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <rect x="21" y="23" width="4" height="4" fill="#FFFFFF" />
          <rect x="27" y="23" width="4" height="4" fill="#FFFFFF" />
          <rect x="21" y="31" width="4" height="4" fill="#FFFFFF" />
          <rect x="27" y="31" width="4" height="4" fill="#FFFFFF" />
          <rect x="23" y="41" width="6" height="9" fill="#9D174D" />
        </svg>
      );

    case 'gallery_art':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FDF2F8" stroke="#DB2777" strokeWidth="2.2" />
          <rect x="14" y="17" width="36" height="28" rx="4" fill="#FFFFFF" stroke="#9D174D" strokeWidth="2.2" />
          <circle cx="24" cy="26" r="4" fill="#FACC15" />
          <path d="M17 41 L28 30 L36 37 L42 32 L47 41 Z" fill="#F472B6" />
        </svg>
      );

    case 'library_book':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFFBEB" stroke="#EAB308" strokeWidth="2.2" />
          <path d="M13 21 C20 18 28 19 32 23 C36 19 44 18 51 21 V45 C44 42 36 43 32 47 C28 43 20 42 13 45 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          <line x1="32" y1="23" x2="32" y2="47" stroke="#92400E" strokeWidth="2" />
          <line x1="18" y1="28" x2="27" y2="28" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
          <line x1="37" y1="28" x2="46" y2="28" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'compass_vastu':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="19" fill="#FFFFFF" stroke="#9D174D" strokeWidth="2" />
          <polygon points="32,16 37,32 32,29 27,32" fill="#DB2777" />
          <polygon points="32,48 37,32 32,35 27,32" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
          <circle cx="32" cy="32" r="3.5" fill="#9D174D" />
        </svg>
      );

    case 'pro_rocket':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FEF9C3" stroke="#EAB308" strokeWidth="2.2" />
          <path d="M32 13 C40 20 42 32 38 42 H26 C22 32 24 20 32 13 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
          <circle cx="32" cy="27" r="4.5" fill="#FFFFFF" stroke="#92400E" strokeWidth="1.8" />
          <path d="M26 37 L18 44 L26 42 M38 37 L46 44 L38 42" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          <path d="M29 43 L32 51 L35 43 Z" fill="#F59E0B" />
        </svg>
      );

    case 'calendars':
    default:
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="29" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <rect x="15" y="17" width="34" height="32" rx="4" fill="#FFFFFF" stroke="#9A3412" strokeWidth="2" />
          <rect x="15" y="17" width="34" height="9" rx="3" fill="#EA580C" />
          <circle cx="23" cy="17" r="2" fill="#FFFFFF" />
          <circle cx="41" cy="17" r="2" fill="#FFFFFF" />
          <rect x="20" y="31" width="6" height="5" rx="1" fill="#FDE047" />
          <rect x="29" y="31" width="6" height="5" rx="1" fill="#BBF7D0" />
          <rect x="38" y="31" width="6" height="5" rx="1" fill="#FECACA" />
          <rect x="20" y="39" width="6" height="5" rx="1" fill="#E2E8F0" />
          <rect x="29" y="39" width="6" height="5" rx="1" fill="#E2E8F0" />
        </svg>
      );
  }
};
