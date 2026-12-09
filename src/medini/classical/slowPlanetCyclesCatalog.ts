/**
 * Classical Medini Jyotisha Historical Slow-Planet & Nodal Cycles (Sidereal Lahiri)
 * Covers:
 * - Saturn in Pisces (1907–2057), 2025–2028 Stations, Saturn in Aries (2027–2030)
 * - Rahu–Ketu Mina–Kanya Axis (1940–2043), 2023–2025 Eclipses, Makara–Karka (2026–2028)
 * - Saturn–Neptune Conjunctions (1846–2096) & Cycle Phases to 2061
 * - India 1947 Independence Chart (Vrishabha Lagna 7°43′, Karka Moon 3°59′) Transit Contacts
 */

export interface HistoricalTransitRow {
  period: string;
  dates: string;
  contextEn: string;
  contextHi: string;
}

export interface StepTimelineRow {
  dateIst: string;
  eventEn: string;
  eventHi: string;
  position: string;
}

export interface EclipseAxisRow {
  dateIst: string;
  typeEn: string;
  typeHi: string;
  position: string;
}

export interface SaturnNeptuneRow {
  dates: string;
  siderealPos: string;
  tropicalPos: string;
  contextEn: string;
  contextHi: string;
}

export interface SaturnNeptunePhaseRow {
  phaseEn: string;
  phaseHi: string;
  dates: string;
  saturnPos: string;
  readingEn: string;
  readingHi: string;
}

export interface IndiaTransitContact {
  titleEn: string;
  titleHi: string;
  windowEn: string;
  windowHi: string;
  houseFromLagna: string;
  houseFromMoon: string;
  detailEn: string;
  detailHi: string;
  tone: 'Positive' | 'Mixed' | 'Caution';
}

export const SATURN_PISCES_HISTORY: HistoricalTransitRow[] = [
  {
    period: '1907–1910',
    dates: 'Apr 1907 – Mar 1910 (2 short exits)',
    contextEn: 'Split of the Indian National Congress at Surat (Dec 1907); Morley–Minto reforms (1909).',
    contextHi: 'सूरत में भारतीय राष्ट्रीय कांग्रेस का विभाजन (दिसंबर 1907); मॉर्ले-मिंटो सुधार (1909)।',
  },
  {
    period: '1937–1939',
    dates: '26 Feb 1937 – 27 Apr 1939',
    contextEn: 'Provincial elections under Government of India Act (1937) & Congress ministries; Munich Agreement (1938).',
    contextHi: 'भारत सरकार अधिनियम 1937 के अंतर्गत प्रांतीय चुनाव व मंत्रिमंडल; म्यूनिख समझौता (1938)।',
  },
  {
    period: '1966–1969',
    dates: 'Apr 1966 – Mar 1969 (2 short exits)',
    contextEn: 'Rupee devaluation (Jun 1966); Bihar drought & famine (1966–67); 4th General Election (1967); Green Revolution.',
    contextHi: 'रुपये का अवमूल्यन (जून 1966); बिहार सूखा (1966-67); चौथा आम चुनाव (1967); हरित क्रांति की शुरुआत।',
  },
  {
    period: '1995–1998',
    dates: 'Jun 1995 – 17 Apr 1998 (1 short exit)',
    contextEn: '1996 General Election & coalition era; Asian financial crisis (1997).',
    contextHi: '1996 का आम चुनाव व गठबंधन सरकारों का दौर; एशियाई वित्तीय संकट (1997)।',
  },
  {
    period: '2025–2028',
    dates: '29 Mar 2025 – 23 Feb 2028 (exit Jun–Oct 2027)',
    contextEn: 'Present transit: Saturn–Neptune conjunction (Feb 2026), labour/health/fiscal restructuring.',
    contextHi: 'वर्तमान गोचर: शनि-नेप्च्यून युति (फरवरी 2026), श्रम, स्वास्थ्य और राजकोषीय पुनर्गठन।',
  },
  {
    period: '2054–2057',
    dates: 'May 2054 – Apr 2057',
    contextEn: 'Next sidereal Saturn-in-Pisces return (~29.5 years after 2025).',
    contextHi: 'अगला निरयण मीन शनि गोचर (लगभग 29.5 वर्ष बाद)।',
  },
];

export const SATURN_PISCES_2025_2028_STEPS: StepTimelineRow[] = [
  { dateIst: '29 Mar 2025', eventEn: 'Enters Mina; partial solar eclipse same day', eventHi: 'मीन में प्रवेश; उसी दिन आंशिक सूर्य ग्रहण', position: '0°00′ Mina · Purva Bhadrapada 4' },
  { dateIst: '28 Apr 2025', eventEn: 'Enters Uttara Bhadrapada (own nakshatra)', eventHi: 'स्व-नक्षत्र उत्तरा भाद्रपद में प्रवेश', position: '3°20′ Mina' },
  { dateIst: '13 Jul 2025', eventEn: 'Turns retrograde (0°13′ short of Neptune)', eventHi: 'वक्री अवस्था (नेप्च्यून से 0°13′ पहले)', position: '7°43′ Mina' },
  { dateIst: '28 Nov 2025', eventEn: 'Turns direct in Purva Bhadrapada', eventHi: 'पूर्व भाद्रपद में मार्गी', position: '0°56′ Mina' },
  { dateIst: '20 Feb 2026', eventEn: 'Exact conjunction with Neptune', eventHi: 'नेप्च्यून के साथ सटीक युति', position: '6°31′ Mina · Uttara Bhadrapada 1' },
  { dateIst: '25 Mar 2026', eventEn: 'Conjunction with Surya (mid-combustion)', eventHi: 'सूर्य के साथ अस्त (मध्य) युति', position: '10°29′ Mina' },
  { dateIst: '17 May 2026', eventEn: 'Enters Revati', eventHi: 'रेवती नक्षत्र में प्रवेश', position: '16°40′ Mina' },
  { dateIst: '27 Jul 2026', eventEn: 'Turns retrograde in Revati', eventHi: 'रेवती में वक्री', position: '20°31′ Mina' },
  { dateIst: '11 Dec 2026', eventEn: 'Turns direct in Uttara Bhadrapada', eventHi: 'उत्तरा भाद्रपद में मार्गी', position: '13°41′ Mina' },
  { dateIst: '08 Feb 2027', eventEn: 'Re-enters Revati', eventHi: 'रेवती में पुनः प्रवेश', position: '16°40′ Mina' },
  { dateIst: '03 Jun 2027', eventEn: 'Enters Mesha (debilitation)', eventHi: 'मेष (नीच राशि) में प्रवेश', position: '0°00′ Mesha' },
  { dateIst: '20 Oct 2027', eventEn: 'Returns to Mina (retrograde)', eventHi: 'वक्री होकर पुनः मीन में वापसी', position: '29°59′ Mina' },
  { dateIst: '24 Dec 2027', eventEn: 'Turns direct in Revati Gandanta', eventHi: 'रेवती गण्डांत में मार्गी', position: '26°46′ Mina' },
  { dateIst: '23 Feb 2028', eventEn: 'Leaves Mina for good → Mesha (until Apr 2030)', eventHi: 'मीन से अंतिम प्रस्थान → मेष (अप्रैल 2030 तक)', position: '0°00′ Mesha' },
];

export const SATURN_ARIES_2027_2030_STEPS: StepTimelineRow[] = [
  { dateIst: '03 Jun – 20 Oct 2027', eventEn: 'First entry into Mesha; turns retrograde 9 Aug at 3°38′', eventHi: 'मेष में प्रथम प्रवेश; 9 अगस्त को 3°38′ पर वक्री', position: '0°–3°38′ Mesha' },
  { dateIst: '20 Oct 2027 – 23 Feb 2028', eventEn: 'Retrograde return to Mina; direct in Revati Gandanta', eventHi: 'मीन में वक्री वापसी; रेवती गण्डांत में मार्गी', position: '29°59′–26°46′ Mina' },
  { dateIst: '23 Feb 2028 – 08 Aug 2029', eventEn: 'Main stay in debilitation (Mesha)', eventHi: 'मेष नीच राशि में मुख्य गोचर', position: '0°–30° Mesha' },
  { dateIst: '08 Aug – 05 Oct 2029', eventEn: 'Brief first entry into Vrishabha', eventHi: 'वृषभ में संक्षिप्त प्रथम प्रवेश', position: '0° Vrishabha' },
  { dateIst: '05 Oct 2029 – 17 Apr 2030', eventEn: 'Final stretch in Mesha before moving to Vrishabha', eventHi: 'वृषभ जाने से पूर्व मेष का अंतिम चरण', position: 'Mesha' },
];

export const RAHU_KETU_MINA_KANYA_HISTORY: HistoricalTransitRow[] = [
  { period: 'Rahu Kanya · Ketu Mina', dates: 'Feb 1940 – Sep 1941', contextEn: 'World War II escalation; Lahore Resolution (Mar 1940).', contextHi: 'द्वितीय विश्व युद्ध तीव्र; लाहौर प्रस्ताव (मार्च 1940)।' },
  { period: 'Rahu Mina · Ketu Kanya', dates: 'Jun 1949 – Dec 1950', contextEn: 'Constitution of India adopted (Nov 1949) & in force (26 Jan 1950).', contextHi: 'भारतीय संविधान अंगीकृत (नवंबर 1949) व लागू (26 जनवरी 1950)।' },
  { period: 'Rahu Mina · Ketu Kanya', dates: 'Jan 1968 – Jul 1969', contextEn: 'Green Revolution harvests; bank nationalisation (Jul 1969).', contextHi: 'हरित क्रांति की बड़ी फसलें; बैंकों का राष्ट्रीयकरण (जुलाई 1969)।' },
  { period: 'Rahu Kanya · Ketu Mina', dates: 'May 1977 – Nov 1978', contextEn: 'India’s first non-Congress central government.', contextHi: 'भारत की पहली गैर-कांग्रेसी केंद्र सरकार।', },
  { period: 'Rahu Kanya · Ketu Mina', dates: 'Dec 1995 – Jun 1997', contextEn: '1996 General Election and coalition governments.', contextHi: '1996 आम चुनाव व गठबंधन सरकारें।', },
  { period: 'Rahu Mina · Ketu Kanya', dates: 'Mar 2005 – Oct 2006', contextEn: 'Right to Information Act (2005) & MGNREGA (2005–06).', contextHi: 'सूचना का अधिकार (2005) व ग्रामीण रोजगार गारंटी (2005-06)।', },
  { period: 'Rahu Kanya · Ketu Mina', dates: 'Jul 2014 – Jan 2016', contextEn: 'Swachh Bharat Mission launched (Oct 2014).', contextHi: 'स्वच्छ भारत मिशन प्रारंभ (अक्टूबर 2014)।', },
  { period: 'Rahu Mina · Ketu Kanya', dates: '30 Oct 2023 – 18 May 2025', contextEn: 'Recent Mina–Kanya axis with 8 eclipses.', contextHi: 'हालिया मीन-कन्या अक्ष व 8 ग्रहण।', },
  { period: 'Rahu Makara · Ketu Karka (Active)', dates: '5 Dec 2026 – 24 Jun 2028', contextEn: 'Current nodal axis (mean node): Ketu over India’s Karka Moon & stellium.', contextHi: 'वर्तमान राहु-केतु अक्ष (माध्य): भारत के कर्क चंद्र व 5-ग्रह योग पर केतु।', },
  { period: 'Rahu Kanya · Ketu Mina (Next)', dates: '16 Feb 2033 – 5 Sep 2034', contextEn: 'Next reverse return to Kanya–Mina axis.', contextHi: 'कन्या-मीन अक्ष पर अगली विपरीत वापसी।', },
  { period: 'Rahu Mina · Ketu Kanya (Future)', dates: '6 Jun 2042 – 24 Dec 2043', contextEn: 'Next direct return to Mina–Kanya axis.', contextHi: 'मीन-कन्या अक्ष पर अगली सीधी वापसी।', },
];

export const MINA_KANYA_ECLIPSES_2023_2025: EclipseAxisRow[] = [
  { dateIst: '14 Oct 2023', typeEn: 'Annular Solar', typeHi: 'कंकण सूर्य ग्रहण', position: 'Sun 26°56′ Kanya · Chitra' },
  { dateIst: '25 Mar 2024', typeEn: 'Penumbral Lunar', typeHi: 'उपच्छाया चंद्र ग्रहण', position: 'Moon 11°01′ Kanya · Hasta' },
  { dateIst: '08 Apr 2024', typeEn: 'Total Solar', typeHi: 'पूर्ण सूर्य ग्रहण', position: 'Sun 25°12′ Mina · Revati' },
  { dateIst: '18 Sep 2024', typeEn: 'Partial Lunar', typeHi: 'आंशिक चंद्र ग्रहण', position: 'Moon 1°34′ Mina · Purva Bhadrapada' },
  { dateIst: '03 Oct 2024', typeEn: 'Annular Solar', typeHi: 'कंकण सूर्य ग्रहण', position: 'Sun 15°51′ Kanya · Hasta' },
  { dateIst: '14 Mar 2025', typeEn: 'Total Lunar', typeHi: 'पूर्ण चंद्र ग्रहण', position: 'Moon 29°46′ Simha (Kanya cusp)' },
  { dateIst: '29 Mar 2025', typeEn: 'Partial Solar (Saturn Mina Ingress Day)', typeHi: 'आंशिक सूर्य ग्रहण (शनि मीन प्रवेश दिवस)', position: 'Sun 14°47′ Mina · Uttara Bhadrapada' },
];

export const SATURN_NEPTUNE_CONJUNCTIONS: SaturnNeptuneRow[] = [
  { dates: 'Apr, Sep & Dec 1846', siderealPos: '4°–6° Kumbha · Dhanishtha', tropicalPos: '26°–27° Aquarius', contextEn: 'Irish famine; eve of the 1848 European revolutions.', contextHi: 'आयरिश अकाल; 1848 की यूरोपीय क्रांतियों की पूर्व संध्या।' },
  { dates: '12 May 1882', siderealPos: '24°15′ Mesha · Bharani', tropicalPos: '16°28′ Taurus', contextEn: 'Triple Alliance of Germany, Austria-Hungary & Italy signed.', contextHi: 'जर्मनी, ऑस्ट्रिया-हंगरी व इटली का त्रिपक्षीय समझौता।' },
  { dates: '01 Aug 1917', siderealPos: '12°02′ Karka · Pushya', tropicalPos: '4°45′ Leo', contextEn: 'Russian Revolution; Champaran Satyagraha in India.', contextHi: 'रूसी क्रांति; भारत में चंपारण सत्याग्रह।' },
  { dates: 'Nov 1952; May & Jul 1953', siderealPos: '28°–29° Kanya · Chitra', tropicalPos: '21°–23° Libra', contextEn: 'Death of Stalin (Mar 1953); Korean War armistice (Jul 1953).', contextHi: 'स्टालिन का निधन (मार्च 1953); कोरियाई युद्ध विराम (जुलाई 1953)।' },
  { dates: 'Mar, Jun & Nov 1989', siderealPos: '16°–18° Dhanu · Purva Ashadha', tropicalPos: '10°–12° Capricorn', contextEn: 'Fall of the Berlin Wall (Nov 1989); end of Cold War order.', contextHi: 'बर्लिन की दीवार का पतन (नवंबर 1989); शीत युद्ध व्यवस्था का अंत।' },
  { dates: '20 Feb 2026 (22:22 IST)', siderealPos: '6°31′ Mina · Uttara Bhadrapada 1', tropicalPos: '0°45′ Aries', contextEn: 'Present conjunction: regulation, welfare/debt accounting, structural reset.', contextHi: 'वर्तमान युति: नियामक सुधार, कल्याण/ऋण संतुलन व संरचनात्मक परिवर्तन।' },
  { dates: '07 Jun 2061', siderealPos: '25°40′ Vrishabha · Mrigashira', tropicalPos: '20°23′ Gemini', contextEn: 'Next Saturn–Neptune conjunction (~35.9-year cycle).', contextHi: 'अगली शनि-नेप्च्यून युति (~35.9 वर्षीय चक्र)।' },
  { dates: '27 Aug 2096', siderealPos: '12°56′ Simha · Magha', tropicalPos: '8°08′ Virgo', contextEn: 'Subsequent conjunction at end of 21st century.', contextHi: '21वीं सदी के अंत की आगामी युति।' },
];

export const SATURN_NEPTUNE_CYCLE_PHASES: SaturnNeptunePhaseRow[] = [
  { phaseEn: 'Conjunction', phaseHi: 'युति (Conjunction)', dates: '20 Feb 2026', saturnPos: '6°31′ Mina', readingEn: 'Seed of the 36-year cycle (Tula Lagna 6th house in New Delhi).', readingHi: '36-वर्षीय चक्र का बीज (नई दिल्ली में तुला लग्न का 6ठा भाव)।' },
  { phaseEn: 'Waxing Square', phaseHi: 'शुक्ल केंद्र / वर्ग (Waxing Square)', dates: 'Sep 2033 – Jun 2034', saturnPos: '23°–28′ Mithuna', readingEn: 'First structural test of initiatives begun in 2026.', readingHi: '2026 में शुरू हुई नीतियों व संरचनाओं की पहली परीक्षा।' },
  { phaseEn: 'Opposition', phaseHi: 'प्रतियुति (Opposition)', dates: 'Jan 2042 – Jun 2043', saturnPos: '11°–18′ Tula', readingEn: 'Peak of the cycle; long-term outcomes become fully visible.', readingHi: 'चक्र का शिखर; दीर्घकालिक परिणाम पूर्ण रूप से स्पष्ट।' },
  { phaseEn: 'Waning Square', phaseHi: 'कृष्ण केंद्र / वर्ग (Waning Square)', dates: 'Apr 2052 – Jan 2053', saturnPos: '4°–7° Kumbha', readingEn: 'Crisis and restructuring of the aging cycle form.', readingHi: 'चक्र की पुरानी व्यवस्था का संकट व पुनर्संरचना।' },
  { phaseEn: 'Next Conjunction', phaseHi: 'अगली युति', dates: '07 Jun 2061', saturnPos: '25°40′ Vrishabha', readingEn: 'Opening of the next 36-year cycle.', readingHi: 'अगले 36-वर्षीय चक्र का आरंभ।' },
];

export const INDIA_1947_TRANSIT_CONTACTS: IndiaTransitContact[] = [
  {
    titleEn: 'Śani in Mīna (Yoga-Kāraka in 11th House)',
    titleHi: 'मीन में शनि (वृषभ लग्न के 11वें भाव में योगकारक)',
    windowEn: '29 Mar 2025 – 03 Jun 2027 (strongest window before Aries entry)',
    windowHi: '29 मार्च 2025 – 03 जून 2027 (मेष प्रवेश से पूर्व सबसे मजबूत अवधि)',
    houseFromLagna: '11th (Gains, Revenue & Parliament)',
    houseFromMoon: '9th from Karka Moon',
    detailEn: 'Śani (9th/10th lord for Vrishabha Lagna 7°43′) transits the 11th house in trine to natal Śani, Candra (3°59′ Karka) & Budha — supporting fiscal continuity, trade & institutional alliances.',
    detailHi: 'वृषभ लग्न (7°43′) के लिए 9वें/10वें भाव के स्वामी शनि 11वें लाभ भाव में गोचर कर जन्म शनि, चंद्र (3°59′ कर्क) व बुध से त्रिकोण बना रहे हैं — राजस्व, व्यापार व प्रशासनिक निरंतरता में सहायक।',
    tone: 'Positive',
  },
  {
    titleEn: 'Saturn–Neptune Conjunction (6°31′ Mīna)',
    titleHi: 'शनि–नेप्च्यून युति (6°31′ मीन)',
    windowEn: 'Exact 20 Feb 2026 · Active through 23 Feb 2028',
    windowHi: 'सटीक युति 20 फरवरी 2026 · 23 फरवरी 2028 तक प्रभावी',
    houseFromLagna: '11th (Sextile Lagna 7°43′)',
    houseFromMoon: '9th (Trine Moon 3°59′ Karka)',
    detailEn: 'Exact sextile (~1°12′) to India’s Lagna degree and trine to natal Moon; at New Delhi event chart (Tula Lagna), the conjunction falls in the 6th house of public health, debt, labour & courts.',
    detailHi: 'भारत के लग्न अंश (7°43′ वृषभ) से सटीक षडाष्टक/सेक्सटाइल व जन्म चंद्र (3°59′ कर्क) से त्रिकोण; नई दिल्ली घटना कुंडली (तुला लग्न) में 6ठे भाव (स्वास्थ्य, ऋण, श्रम व न्यायालय) पर प्रभाव।',
    tone: 'Mixed',
  },
  {
    titleEn: 'Śani in Meṣa (Debilitation in 12th House)',
    titleHi: 'मेष में नीच शनि (12वें व्यय भाव में)',
    windowEn: '03 Jun – 20 Oct 2027 & 23 Feb 2028 – 17 Apr 2030',
    windowHi: '03 जून – 20 अक्टूबर 2027 एवं 23 फरवरी 2028 – 17 अप्रैल 2030',
    houseFromLagna: '12th (Expenditure & Foreign Matters)',
    houseFromMoon: '10th from Karka Moon',
    detailEn: 'Debilitated Śani in the 12th house shifts focus to capital expenditure, foreign obligations, border/defence vigilance and labour friction.',
    detailHi: '12वें भाव में नीच शनि राजकोषीय व्यय, विदेशी दायित्वों, रक्षा/सीमा सतर्कता व श्रम दबाव पर ध्यान केंद्रित करते हैं।',
    tone: 'Caution',
  },
  {
    titleEn: 'Rāhu in Makara · Ketu in Karka (Active Nodal Axis)',
    titleHi: 'मकर में राहु · कर्क में केतु (सक्रिय राहु-केतु अक्ष)',
    windowEn: '05 Dec 2026 – 24 Jun 2028 (Mean Node)',
    windowHi: '05 दिसंबर 2026 – 24 जून 2028 (माध्य राहु-केतु)',
    houseFromLagna: '9th (Rahu) / 3rd (Ketu)',
    houseFromMoon: '7th (Rahu) / 1st (Ketu over Karka Stellium)',
    detailEn: 'Ketu transits directly over India’s natal Moon and 5-graha Karka stellium while Rahu occupies the 9th (Makara) — testing public sentiment, alliances and ideological direction after the easier Mina–Kanya axis (2023–25).',
    detailHi: 'केतु भारत के जन्म चंद्र व 5-ग्रह कर्क युति के ऊपर से गोचर कर रहे हैं जबकि राहु 9वें भाव (मकर) में हैं — जनभावना, कूटनीति व वैचारिक दिशा की परीक्षा।',
    tone: 'Caution',
  },
];
