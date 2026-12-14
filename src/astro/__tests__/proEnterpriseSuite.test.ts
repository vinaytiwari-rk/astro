import { describe, expect, it } from 'vitest';
import { calculateChart } from '../calculator';
import { computeAdvancedChakrasAndYuddha } from '../advancedChakrasAndYuddha';
import { runCelebrityChartQuery } from '../chartQueryEngine';
import { evaluateConditionalDashas } from '../conditionalDashas';
import { computeJaiminiProSuite } from '../jaiminiProSuite';
import { computeKpRulingPlanetsTrigger } from '../kpRulingPlanetsTrigger';
import { computeTithiPravesha } from '../tithiPravesha';
import { computeVimshopakaAndVaisheshika } from '../vimshopakaVaisheshika';

const sampleChart = calculateChart({
  id: 'pro-suite-sample',
  name: 'Pro Suite Sample',
  date: '1990-05-15',
  time: '09:30:00',
  timezone: 'Asia/Kolkata',
  city: 'New Delhi',
  latitude: 28.6139,
  longitude: 77.209,
});

describe('Pro Enterprise Jyotish Suite (7 Specialized Systems)', () => {
  it('1. computes Annual & Monthly Tithi Pravesha with exact Sun-Moon return, Hora/Vaara Lord & Tithi Ashtottari', () => {
    const annual = computeTithiPravesha(sampleChart, 2026, 'annual');
    expect(annual.tpLagnaSign).toBeTruthy();
    expect(annual.vaaraLord).toBeTruthy();
    expect(annual.horaLord).toBeTruthy();
    expect(annual.tithiAshtottariDasha).toHaveLength(8);
    expect(annual.tripatakiChakra).toHaveLength(4);

    // Tithi angle of the TP chart must closely match natal Tithi angle
    const tpSun = annual.tpChart.planets.find((p) => p.id === 'Sun')!.longitude;
    const tpMoon = annual.tpChart.planets.find((p) => p.id === 'Moon')!.longitude;
    const tpAngle = ((tpMoon - tpSun) % 360 + 360) % 360;
    let diff = Math.abs(tpAngle - annual.natalTithiAngleDeg);
    if (diff > 180) diff = 360 - diff;
    expect(diff).toBeLessThan(0.2);

    const monthly = computeTithiPravesha(sampleChart, 2026, 'monthly', 8);
    expect(monthly.praveshaLocalDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('2. evaluates all 8 BPHS Conditional Nakshatra Dashas with applicability flags', () => {
    const dashas = evaluateConditionalDashas(sampleChart);
    expect(dashas).toHaveLength(8);
    for (const d of dashas) {
      expect(d.periods.length).toBeGreaterThanOrEqual(7);
      expect(typeof d.isApplicable).toBe('boolean');
      expect(d.currentMahadasha).not.toBeNull();
    }
  });

  it('3. computes Jaimini Pro Suite (Brahma/Rudra/Maheshwara, Moola, Sudasa, Drig, Sthira, Shoola & Argala Matrix)', () => {
    const jaimini = computeJaiminiProSuite(sampleChart);
    expect(jaimini.trinity.brahma).toBeTruthy();
    expect(jaimini.trinity.rudra).toBeTruthy();
    expect(jaimini.trinity.maheshwara).toBeTruthy();
    expect(jaimini.moolaDasha.length).toBeGreaterThanOrEqual(7);
    expect(jaimini.sudasa).toHaveLength(12);
    expect(jaimini.drigDasha).toHaveLength(12);
    expect(jaimini.sthiraDasha).toHaveLength(12);
    expect(jaimini.niryanaShoolaDasha).toHaveLength(12);
    expect(jaimini.argalaMatrix).toHaveLength(9); // 3 vargas * 3 houses
  });

  it('4. computes Vimshopaka Bala (Shad/Sapta/Dasa/Shodashavarga), Vaisheshikamsa & Ishta/Kashta Phala', () => {
    const rows = computeVimshopakaAndVaisheshika(sampleChart);
    expect(rows).toHaveLength(7);
    for (const r of rows) {
      expect(r.shadvargaScore).toBeGreaterThan(0);
      expect(r.shadvargaScore).toBeLessThanOrEqual(20);
      expect(r.shodashavargaScore).toBeLessThanOrEqual(20);
      expect(r.vaisheshikamsaTitle).toBeTruthy();
      expect(r.ishtaPhala).toBeGreaterThanOrEqual(0);
      expect(r.kashtaPhala).toBeGreaterThanOrEqual(0);
    }
  });

  it('5. queries the 10,646+ Celebrity Chart Database with boolean rules and category lift', async () => {
    const res = await runCelebrityChartQuery(
      [{ type: 'planetInHouse', planet: 'Jupiter', house: 1 }],
      'AND',
      20,
    );
    expect(res.totalSearched).toBeGreaterThan(10000);
    expect(res.categoryBreakdown).toHaveLength(6);
    expect(res.matchPct).toBeGreaterThanOrEqual(0);
  });

  it('6. computes KP Ruling Planets & hour-by-hour Moon Sign-Star-Sub trigger windows', () => {
    const rp = computeKpRulingPlanetsTrigger(sampleChart, Date.UTC(2026, 11, 14, 9, 0, 0), 14, true);
    expect(rp.snapshot.activeRulingPlanets.length).toBeGreaterThan(0);
    expect(rp.windows.length).toBeGreaterThan(0);
    for (const w of rp.windows) {
      expect(w.score).toBeGreaterThanOrEqual(82);
    }
  });

  it('7. computes Tripataki, Chandra/Surya Kalanala Chakras, Trisphuta/Chatussphuta/Panchasphuta & Graha Yuddha', () => {
    const chakras = computeAdvancedChakrasAndYuddha(sampleChart);
    expect(chakras.tripataki).toHaveLength(4);
    expect(chakras.chandraKalanala).toHaveLength(3);
    expect(chakras.suryaKalanala).toHaveLength(3);
    expect(chakras.sphutas).toHaveLength(3);
    expect(Array.isArray(chakras.grahaYuddha)).toBe(true);
  });
});
