import { describe, expect, it } from 'vitest';
import { generateKp249Table, lookupKpHorary } from '../kpHorary';

describe('KP 1-249 Horary Subdivisions Engine', () => {
  it('generates exactly 249 authentic subdivisions across 12 signs', () => {
    const table = generateKp249Table();
    expect(table).toHaveLength(249);

    // Number 1 should be Aries, Ketu star, Ketu sub
    const entry1 = lookupKpHorary(1);
    expect(entry1).toBeDefined();
    expect(entry1?.signName).toBe('Aries');
    expect(entry1?.nakshatraLord).toBe('Ketu');
    expect(entry1?.subLord).toBe('Ketu');

    // Number 249 should be Pisces, Mercury star, Saturn sub
    const entry249 = lookupKpHorary(249);
    expect(entry249).toBeDefined();
    expect(entry249?.signName).toBe('Pisces');
    expect(entry249?.toDeg).toBeCloseTo(360, 4);
  });
});
