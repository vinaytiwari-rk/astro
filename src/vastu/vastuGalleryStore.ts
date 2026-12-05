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

export function loadVastuPaintings(): VastuPaintingRecord[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(GALLERY_STORAGE_KEY) : null;
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VastuPaintingRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
