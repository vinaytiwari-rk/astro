import type { VastuZoneId } from './astroVastuEngine';
import { resolveMediniApiUrl } from '../medini/mediniApiBase';

export type VastuGalleryCategory = 'painting' | 'yantra' | 'crystal';

export interface VastuPaintingRecord {
  id: string;
  title: string;
  category?: VastuGalleryCategory;
  purpose: string;
  vastuZone: VastuZoneId | 'Brahmasthan' | 'All';
  placementRule?: string;
  imageUrl: string;
  rateInr: number;
  discountPercent: number;
  finalPriceInr: number;
  dimensions: string;
  description: string;
  uploadedBy: string;
  createdAtIso: string;
}

export const VASTU_STORE_CONTACT = {
  consultantName: 'Aashish Bhardwaj',
  whatsappNumber: '919958862033',
  whatsappDisplay: '+91 9958862033',
  instagramHandle: '@astroav3',
  instagramUrl: 'https://instagram.com/astroav3',
};

const GALLERY_STORAGE_KEY = 'av_vastu_paintings_gallery_v1';
const ADMIN_SESSION_KEY = 'av_vastu_admin_session_v1';
const ADMIN_SESSION_VALUE = 'authorized';

export async function verifyVastuAdminRemote(
  userId: string,
  password: string,
): Promise<{ authorized: boolean; error?: string }> {
  const cleanUser = userId.trim().toLowerCase();
  if (!cleanUser || !password) {
    return { authorized: false, error: 'User ID and password are required.' };
  }
  try {
    const res = await fetch(resolveMediniApiUrl('/api/vastu/admin'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ userId: cleanUser, password }),
    });
    const json = (await res.json()) as { authorized?: boolean; error?: string };
    return { authorized: Boolean(res.ok && json?.authorized), error: json?.error };
  } catch {
    return { authorized: false, error: 'Unable to reach admin verification server.' };
  }
}

export function isVastuAdminLoggedIn(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(ADMIN_SESSION_KEY) === ADMIN_SESSION_VALUE;
  } catch {
    return false;
  }
}

export function setVastuAdminSession(loggedIn: boolean): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (loggedIn) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, ADMIN_SESSION_VALUE);
    } else {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

export function computeDiscountedPrice(rateInr: number, discountPercent: number): number {
  const safeRate = Math.max(0, Number.isFinite(rateInr) ? rateInr : 0);
  const safeDisc = Math.min(95, Math.max(0, Number.isFinite(discountPercent) ? discountPercent : 0));
  return Math.round(safeRate * (1 - safeDisc / 100));
}

export const VASTU_PAINTING_PURPOSES: ReadonlyArray<string> = [
  'Vastu Shanti & Positive Energy',
  'Wealth & Prosperity (North / Kubera)',
  'Peace of Mind & Meditation (NE / Ishanya)',
  'Career, Fame & Authority (East / Surya)',
  'Happy Married Life & Harmony (SW / NNW)',
  'Business Development & Gains (NW / W)',
  'Vedha Dosha Balancing Remedy',
  'Students & Wisdom (WSW / NE)',
];

export const DEFAULT_VASTU_YANTRA_CATALOG: ReadonlyArray<VastuPaintingRecord> = [
  {
    id: 'default-seven-horses-painting',
    title: '7 Running White Horses (Sunrise Vastu Painting)',
    category: 'painting',
    purpose: 'Career, Fame & Authority (East / Surya)',
    vastuZone: 'S',
    placementRule: 'Hang on South or East wall so the 7 horses gallop inward into the room (never facing out toward a door/window).',
    imageUrl: './vastu-products/seven-horses-painting.jpg',
    rateInr: 2400,
    discountPercent: 20,
    finalPriceInr: 1920,
    dimensions: '24 x 18 inch (Canvas)',
    description: 'High-energy Vastu painting of 7 white horses galloping across sunlit water under a golden sunrise — attracts momentum, career promotions, and financial growth.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-buddha-meditation-painting',
    title: 'Meditating Gautama Buddha (Bodhi Peace Art)',
    category: 'painting',
    purpose: 'Peace of Mind & Meditation (NE / Ishanya)',
    vastuZone: 'NE',
    placementRule: 'Place in North-East (Ishanya) prayer/meditation zone or East living room wall facing West/South.',
    imageUrl: './vastu-products/buddha-meditation-painting.jpg',
    rateInr: 2200,
    discountPercent: 20,
    finalPriceInr: 1760,
    dimensions: '24 x 18 inch (Canvas)',
    description: 'Serene painting of Lord Buddha meditating beneath a golden Bodhi tree by a lotus pond — dissolves anxiety, restores mental clarity, and calms home vibrations.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-radha-krishna-painting',
    title: 'Divine Radha-Krishna (Vrindavan Harmony Art)',
    category: 'painting',
    purpose: 'Happy Married Life & Harmony (SW / NNW)',
    vastuZone: 'SW',
    placementRule: 'Hang on South-West or North-East wall of master bedroom/living space (keep above eye level, clean & respectful).',
    imageUrl: './vastu-products/radha-krishna-painting.jpg',
    rateInr: 2500,
    discountPercent: 20,
    finalPriceInr: 2000,
    dimensions: '24 x 18 inch (Canvas)',
    description: 'Classical devotional painting of Radha-Krishna with peacocks and lotus pond — nurtures unconditional love, marital harmony, and emotional warmth.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-sampoorna-vastu-yantram',
    title: 'Shri Sampoorna Vastu Yantram (12-in-1 Maha Yantra)',
    category: 'yantra',
    purpose: 'Vastu Shanti & Positive Energy',
    vastuZone: 'All',
    placementRule: 'Install on North or East wall of Pooja room or near main entrance after morning worship.',
    imageUrl: './vastu-yantras/sampoorna-vastu-yantram.jpg',
    rateInr: 2500,
    discountPercent: 20,
    finalPriceInr: 2000,
    dimensions: '12 x 12 inch (Gold Plated Frame)',
    description: 'Complete 12-Yantra sacred frame featuring Shri Vastu Dosh Nivaran Yantra at center surrounded by Ganapati, Baglamukhi, Navdurga, Mahamrityunjaya, Kubera, Kali, and Navagraha Yantras.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-vastu-dosh-nivaran-yantram',
    title: 'Shri Vastu Dosh Nivaran Yantram (Vastu Purush Mandala)',
    category: 'yantra',
    purpose: 'Vedha Dosha Balancing Remedy',
    vastuZone: 'Brahmasthan',
    placementRule: 'Place in Brahmasthan, NE corner, or above defective entrance/kitchen zone for non-demolition balancing.',
    imageUrl: './vastu-yantras/vastu-dosh-nivaran-yantram.jpg',
    rateInr: 1800,
    discountPercent: 15,
    finalPriceInr: 1530,
    dimensions: '9 x 9 inch (24K Gold Plated)',
    description: 'Sacred Vastu Purush Mandala yantra inscribed with "Om Vastu Devaya Namah" and Ashtadikpala mantras to harmonize structural & directional Vastu defects without demolition.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-shri-lakshmi-yantra',
    title: 'Shri Yantra (Maha Lakshmi Yantra)',
    category: 'yantra',
    purpose: 'Wealth & Prosperity (North / Kubera)',
    vastuZone: 'N',
    placementRule: 'Keep in North (Kubera) zone, Pooja altar, or inside SW cash locker facing North.',
    imageUrl: './vastu-yantras/shri-lakshmi-yantra.jpg',
    rateInr: 1500,
    discountPercent: 20,
    finalPriceInr: 1200,
    dimensions: '6 x 6 inch (Gold Plated)',
    description: 'Sacred Sri Chakra / Lakshmi Yantra with Kamalavasini mantra for attracting steady wealth, business growth, and financial harmony in North / NE zones.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-vastu-devata-yantra',
    title: 'Shri Vastu Devata Yantra (64-Pada Sacred Grid)',
    category: 'yantra',
    purpose: 'Peace of Mind & Meditation (NE / Ishanya)',
    vastuZone: 'NE',
    placementRule: 'Ideal for Griha Pravesh, Vastu Shanti puja, and NE Ishanya wall placement.',
    imageUrl: './vastu-yantras/vastu-devata-yantra.jpg',
    rateInr: 1200,
    discountPercent: 15,
    finalPriceInr: 1020,
    dimensions: '6 x 6 inch (Brass / Gold Finish)',
    description: 'Traditional Shatkona & 64-Pada Vastu Devata Yantra with "Om Namo Bhagavate Vastu Devatabhyo Namah" for Griha Pravesh, Vastu Shanti, and peaceful home vibrations.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-moonstone-bracelet',
    title: 'Natural Moonstone Bracelet (Chandra Shanti)',
    category: 'crystal',
    purpose: 'Peace of Mind & Meditation (NE / Ishanya)',
    vastuZone: 'NW',
    placementRule: 'Wear on Monday morning or keep in NW/NE zone to soothe Moon/emotions & sleep.',
    imageUrl: './vastu-products/moonstone-bracelet.jpg',
    rateInr: 699,
    discountPercent: 29,
    finalPriceInr: 499,
    dimensions: '8mm Natural Beads (Energized)',
    description: '100% original genuine Moonstone bracelet — enhances intuition, promotes calmness, balances emotions, and aids restful sleep.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-amethyst-bracelet',
    title: 'Natural Amethyst Bracelet (Spiritual Growth & Clarity)',
    category: 'crystal',
    purpose: 'Students & Wisdom (WSW / NE)',
    vastuZone: 'W',
    placementRule: 'Wear on Saturday or place on WSW study desk / NE meditation corner.',
    imageUrl: './vastu-products/amethyst-bracelet.jpg',
    rateInr: 699,
    discountPercent: 29,
    finalPriceInr: 499,
    dimensions: '8mm Natural Beads (Energized)',
    description: '100% original genuine Amethyst bracelet — boosts spiritual growth, relieves stress & anxiety, and promotes mental clarity.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-rose-quartz-bracelet',
    title: 'Natural Rose Quartz Bracelet (Shukra Love & Harmony)',
    category: 'crystal',
    purpose: 'Happy Married Life & Harmony (SW / NNW)',
    vastuZone: 'SE',
    placementRule: 'Wear on Friday or keep on SW bedside table for relationship healing & harmony.',
    imageUrl: './vastu-products/rose-quartz-bracelet.jpg',
    rateInr: 699,
    discountPercent: 29,
    finalPriceInr: 499,
    dimensions: '8mm Natural Beads (Energized)',
    description: '100% original genuine Rose Quartz bracelet — attracts love & harmony, promotes inner healing, and enhances self-love.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-chalcedony-bracelet',
    title: 'Blue Chalcedony Crystal Bracelet (Inner Peace)',
    category: 'crystal',
    purpose: 'Peace of Mind & Meditation (NE / Ishanya)',
    vastuZone: 'N',
    placementRule: 'Wear on Wednesday/Monday or keep in North communication/study zone.',
    imageUrl: './vastu-products/chalcedony-bracelet.jpg',
    rateInr: 799,
    discountPercent: 25,
    finalPriceInr: 599,
    dimensions: '8mm Natural Beads (Energized)',
    description: 'Calming Blue Chalcedony crystal bracelet for inner peace, confident communication, and emotional harmony.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-money-magnet-bracelet',
    title: 'Money Magnet Bracelet (Pyrite · Citrine · Tiger Eye · Aventurine)',
    category: 'crystal',
    purpose: 'Wealth & Prosperity (North / Kubera)',
    vastuZone: 'N',
    placementRule: 'Wear on Thursday/Friday or place on office desk / North cash counter.',
    imageUrl: './vastu-products/money-magnet-bracelet.jpg',
    rateInr: 1199,
    discountPercent: 25,
    finalPriceInr: 899,
    dimensions: '10mm Multi-Crystal Beads',
    description: 'Synergistic abundance bracelet combining Pyrite, Citrine, Green Aventurine, Tiger Eye & Hematite for business development and cash-flow.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
  {
    id: 'default-rudraksha-1-14-mukhi',
    title: '1–14 Mukhi Original Energized Rudraksha',
    category: 'crystal',
    purpose: 'Vastu Shanti & Positive Energy',
    vastuZone: 'NE',
    placementRule: 'Energize on Monday morning and wear or keep in NE Pooja altar for peace & protection.',
    imageUrl: './vastu-products/rudraksha-1-14-mukhi.jpg',
    rateInr: 1500,
    discountPercent: 20,
    finalPriceInr: 1200,
    dimensions: 'Lab-Tested & Energized',
    description: 'Authentic, lab-tested & energized 1–14 Mukhi Rudraksha beads for peace, success, planetary remedies, and spiritual protection.',
    uploadedBy: 'astroashu',
    createdAtIso: '2026-12-05T00:00:00.000Z',
  },
];

export function loadVastuPaintings(): VastuPaintingRecord[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(GALLERY_STORAGE_KEY) : null;
    if (!raw) return [...DEFAULT_VASTU_YANTRA_CATALOG];
    const parsed = JSON.parse(raw) as VastuPaintingRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_VASTU_YANTRA_CATALOG];
  } catch {
    return [...DEFAULT_VASTU_YANTRA_CATALOG];
  }
}

export function upsertVastuPainting(
  record: Omit<VastuPaintingRecord, 'finalPriceInr' | 'createdAtIso'> & { createdAtIso?: string },
  isAdminAuthorized: boolean,
): VastuPaintingRecord[] {
  if (!isAdminAuthorized) {
    throw new Error('Unauthorized: Only admin astroashu can upload or edit Vastu Shanti paintings.');
  }
  const existing = loadVastuPaintings();
  const full: VastuPaintingRecord = {
    ...record,
    finalPriceInr: computeDiscountedPrice(record.rateInr, record.discountPercent),
    createdAtIso: record.createdAtIso || new Date().toISOString(),
  };
  const next = [full, ...existing.filter((p) => p.id !== full.id)];
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteVastuPainting(id: string, isAdminAuthorized: boolean): VastuPaintingRecord[] {
  if (!isAdminAuthorized) {
    throw new Error('Unauthorized: Only admin astroashu can delete Vastu Shanti paintings.');
  }
  const next = loadVastuPaintings().filter((p) => p.id !== id);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore
  }
  return next;
}
