import type { VastuZoneId } from './astroVastuEngine';

export interface VastuPaintingRecord {
  id: string;
  title: string;
  purpose: string;
  vastuZone: VastuZoneId | 'Brahmasthan' | 'All';
  imageUrl: string;
  rateInr: number;
  discountPercent: number;
  finalPriceInr: number;
  dimensions: string;
  description: string;
  uploadedBy: string;
  createdAtIso: string;
}

const GALLERY_STORAGE_KEY = 'av_vastu_paintings_gallery_v1';
const ADMIN_SESSION_KEY = 'av_vastu_admin_session_v1';

// Admin credentials check (User ID: astroashu)
const EXPECTED_USER_ID = 'astroashu';
const EXPECTED_PASS_B64 = 'QXN0cm9hc2h1QDMwMDc=';

export function verifyVastuAdminCredentials(userId: string, password: string): boolean {
  const cleanUser = userId.trim().toLowerCase();
  if (cleanUser !== EXPECTED_USER_ID) return false;
  try {
    return btoa(password) === EXPECTED_PASS_B64;
  } catch {
    return false;
  }
}

export function isVastuAdminLoggedIn(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(ADMIN_SESSION_KEY) === EXPECTED_USER_ID;
  } catch {
    return false;
  }
}

export function setVastuAdminSession(loggedIn: boolean): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (loggedIn) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, EXPECTED_USER_ID);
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
    id: 'default-sampoorna-vastu-yantram',
    title: 'Shri Sampoorna Vastu Yantram (12-in-1 Maha Yantra)',
    purpose: 'Vastu Shanti & Positive Energy',
    vastuZone: 'All',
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
    purpose: 'Vedha Dosha Balancing Remedy',
    vastuZone: 'Brahmasthan',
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
    purpose: 'Wealth & Prosperity (North / Kubera)',
    vastuZone: 'N',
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
    purpose: 'Peace of Mind & Meditation (NE / Ishanya)',
    vastuZone: 'NE',
    imageUrl: './vastu-yantras/vastu-devata-yantra.jpg',
    rateInr: 1200,
    discountPercent: 15,
    finalPriceInr: 1020,
    dimensions: '6 x 6 inch (Brass / Gold Finish)',
    description: 'Traditional Shatkona & 64-Pada Vastu Devata Yantra with "Om Namo Bhagavate Vastu Devatabhyo Namah" for Griha Pravesh, Vastu Shanti, and peaceful home vibrations.',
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
