import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { calculateChart } from '../../astro/calculator';
import { LanguageProvider } from '../../i18n/LanguageContext';
import {
  auditPropertyVastu,
  computeAyadiShadVarga,
  evaluateBhumiPariksha,
  evaluateDwaraPada32,
  evaluateDwaraVedha,
  evaluateHomeInteriorVastu,
  evaluateHouseFacing,
  evaluateRashiVastuAlignment,
  evaluateVastuMuhurtaAndKhat,
  recommendVastuArtAndRemedies,
  ROOM_DIRECTION_CHEAT_SHEET,
  VASTU_16_ZONES,
} from '../astroVastuEngine';
import { AstroVastuApp } from '../AstroVastuApp';
import { VastuChakraSvg } from '../VastuChakraSvg';
import { VASTU_GUIDES_CATALOG } from '../vastuGuidesCatalog';
import {
  computeDiscountedPrice,
  DEFAULT_VASTU_YANTRA_CATALOG,
  deleteVastuPainting,
  upsertVastuPainting,
  verifyVastuAdminCredentials,
} from '../vastuGalleryStore';

describe('Astro Vastu Shastra (16-Zone Vastu Chakra, Auditor & 34 Guides)', () => {
  it('contains all 16 Vastu zones and all 34 guides across Residential, Commercial & Daily Life', () => {
    expect(VASTU_16_ZONES).toHaveLength(16);
    expect(VASTU_GUIDES_CATALOG.filter((g) => g.category === 'residential')).toHaveLength(8);
    expect(VASTU_GUIDES_CATALOG.filter((g) => g.category === 'commercial')).toHaveLength(13);
    expect(VASTU_GUIDES_CATALOG.filter((g) => g.category === 'daily_life')).toHaveLength(13);
    expect(ROOM_DIRECTION_CHEAT_SHEET).toHaveLength(15);
    expect(DEFAULT_VASTU_YANTRA_CATALOG).toHaveLength(13);

    const neFacing = evaluateHouseFacing(45);
    expect(neFacing.facing.id).toBe('NE');
    expect(neFacing.facing.verdict).toBe('Best');
    expect(neFacing.subZone16.id).toBe('NE');

    const ayadi = computeAyadiShadVarga(30, 40);
    expect(ayadi.areaSqFt).toBe(1200);
    expect(ayadi.aya).toBeGreaterThanOrEqual(1);
    expect(ayadi.vyaya).toBeGreaterThanOrEqual(1);

    const bhumi = evaluateBhumiPariksha({
      soilColor: 'yellow_clay',
      slope: 'ne_n_e',
      shape: 'square_rect',
      shalya: 'clean_firm',
      usage: 'residential',
    });
    expect(bhumi.score).toBeGreaterThanOrEqual(80);

    const vedhaSW = evaluateDwaraVedha('veethi_shoola', 'SW');
    expect(vedhaSW.hasDosha).toBe(true);
    const vedhaNE = evaluateDwaraVedha('veethi_shoola', 'NE');
    expect(vedhaNE.hasDosha).toBe(false);

    const mk = evaluateVastuMuhurtaAndKhat('vaishakha', 'mon_wed_thu_fri', 'S');
    expect(mk.auspiciousNakshatras).toContain('Rohini');

    const rashiVastu = evaluateRashiVastuAlignment(3); // Water sign Cancer
    expect(rashiVastu.tattva).toBe('Water');
    expect(rashiVastu.bestFacingsEn).toContain('North');

    const interiorBad = evaluateHomeInteriorVastu({
      staircase: 'center_ne',
      mirror: 'opposite_bed',
      kitchenStoveSink: 'adjacent_clash',
      beamOrSharedWall: 'pooja_toilet_wall',
      brahmasthan: 'toilet_pillar',
      wallClock: 'stopped_broken',
      threshold: 'shoe_rack_dustbin',
      cashSafe: 'under_stairs',
    });
    expect(interiorBad.score).toBeLessThan(40);
    expect(interiorBad.items).toHaveLength(8);
    expect(interiorBad.remediesEn.length).toBe(8);

    const n4 = evaluateDwaraPada32('North', 4);
    expect(n4.deity).toContain('Bhallata');
    expect(n4.verdict).toBe('Auspicious');

    const recs = recommendVastuArtAndRemedies(undefined, {
      score: 70,
      grade: 'Balanced',
      findings: [],
      astroVastuLinks: [],
    });
    expect(recs.length).toBeGreaterThanOrEqual(2);
  });

  it('audits property Vastu, Vedha Dosha, and links Personal Birth Chart', () => {
    const chart = calculateChart({
      id: 'vastu-test',
      name: 'Test Native',
      date: '1990-05-15',
      time: '10:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
    });

    const goodAudit = auditPropertyVastu(
      {
        entranceZone: 'NE',
        kitchenZone: 'SE',
        masterBedroomZone: 'SW',
        poojaZone: 'NE',
        toiletZone: 'SSW',
        studyOrDeskZone: 'WSW',
        cashSafeZone: 'SW',
        hasExternalVedha: false,
      },
      chart,
    );
    expect(goodAudit.score).toBe(100);
    expect(goodAudit.grade).toBe('Excellent');
    expect(goodAudit.astroVastuLinks.length).toBeGreaterThan(0);

    const doshaAudit = auditPropertyVastu(
      {
        entranceZone: 'SW',
        kitchenZone: 'NE',
        masterBedroomZone: 'NE',
        poojaZone: 'SSW',
        toiletZone: 'NE',
        studyOrDeskZone: 'WNW',
        cashSafeZone: 'SE',
        hasExternalVedha: true,
      },
      chart,
    );
    expect(doshaAudit.score).toBeLessThan(50);
    expect(doshaAudit.grade).toBe('Needs Remedies');
    expect(doshaAudit.findings.some((f) => f.id === 'vedha-dosha')).toBe(true);
  });

  it('renders VastuChakraSvg and AstroVastuApp cleanly', () => {
    const svgHtml = renderToStaticMarkup(
      <VastuChakraSvg selectedZoneId="NE" onSelectZone={() => undefined} />,
    );
    expect(svgHtml).toContain('Brahmasthan');
    expect(svgHtml).toContain('NE');

    const appHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => undefined}>
        <AstroVastuApp theme="light" onToggleTheme={() => undefined} onSwitchMode={() => undefined} />
      </LanguageProvider>,
    );
    expect(appHtml).toContain('Astro Vastu Shastra');
    expect(appHtml).toContain('Interactive 16-Zone Vastu Chakra');

    const chart = calculateChart({
      id: 'vastu-test-embedded',
      name: 'Test Native',
      date: '1990-05-15',
      time: '10:30:00',
      city: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      utcOffsetMinutes: 330,
    });
    const embeddedHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={() => undefined}>
        <AstroVastuApp embedded externalChart={chart} />
      </LanguageProvider>,
    );
    expect(embeddedHtml).not.toContain('av-medini-topbar');
    expect(embeddedHtml).toContain('Interactive 16-Zone Vastu Chakra');
    expect(embeddedHtml).toContain('Vastu Shanti Paintings Gallery');
  });

  it('enforces strict admin credentials (astroashu) and computes rate & discount for Vastu Shanti paintings', () => {
    expect(verifyVastuAdminCredentials('astroashu', 'Astroashu@3007')).toBe(true);
    expect(verifyVastuAdminCredentials('astroashu', 'wrongpass')).toBe(false);
    expect(verifyVastuAdminCredentials('otheruser', 'Astroashu@3007')).toBe(false);

    expect(computeDiscountedPrice(5000, 20)).toBe(4000);

    expect(() =>
      upsertVastuPainting(
        {
          id: 'p1',
          title: 'Seven Horses',
          purpose: 'Career, Fame & Authority (East / Surya)',
          vastuZone: 'E',
          imageUrl: 'https://example.com/horses.jpg',
          rateInr: 5000,
          discountPercent: 20,
          dimensions: '24x36',
          description: 'East wall',
          uploadedBy: 'guest',
        },
        false,
      ),
    ).toThrow(/Unauthorized/);

    const uploaded = upsertVastuPainting(
      {
        id: 'p1',
        title: 'Seven Horses',
        purpose: 'Career, Fame & Authority (East / Surya)',
        vastuZone: 'E',
        imageUrl: 'https://example.com/horses.jpg',
        rateInr: 5000,
        discountPercent: 20,
        dimensions: '24x36',
        description: 'East wall',
        uploadedBy: 'astroashu',
      },
      true,
    );
    expect(uploaded[0].finalPriceInr).toBe(4000);
    const afterDelete = deleteVastuPainting('p1', true);
    expect(afterDelete.some((p) => p.id === 'p1')).toBe(false);
    expect(afterDelete).toHaveLength(DEFAULT_VASTU_YANTRA_CATALOG.length);
  });
});
