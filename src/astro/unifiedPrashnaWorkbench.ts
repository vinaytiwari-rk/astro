import { calculateChart } from './calculator';
import { SIGNS } from './constants';
import { generateKp249Table } from './kpHorary';
import type { ChartData } from './types';

export interface PrashnaSystemVerdict {
  system: string;
  anchor: string;
  verdict: 'Favorable' | 'Mixed' | 'Caution';
  score: number;
  noteEn: string;
  noteHi: string;
}

export interface UnifiedPrashnaReport {
  questionUtcIso: string;
  kpNumber: number;
  systems: PrashnaSystemVerdict[];
  consensusScore: number;
  consensusVerdict: 'Favorable' | 'Mixed' | 'Caution';
}

export function computeUnifiedPrashnaWorkbench(
  baseChart: ChartData,
  questionUtcMs: number = Date.now(),
  kpNumber: number = 108,
): UnifiedPrashnaReport {
  const loc = new Date(questionUtcMs + baseChart.offsetMinutesUsed * 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const qDate = `${loc.getUTCFullYear()}-${pad(loc.getUTCMonth() + 1)}-${pad(loc.getUTCDate())}`;
  const qTime = `${pad(loc.getUTCHours())}:${pad(loc.getUTCMinutes())}:${pad(loc.getUTCSeconds())}`;

  const qChart = calculateChart(
    {
      ...baseChart.input,
      id: `prashna-${questionUtcMs}`,
      name: 'Prashna Moment',
      date: qDate,
      time: qTime,
    },
    baseChart.settings,
  );

  // 1. Vedic Lagna Prashna
  const lagnaLordId = SIGNS[qChart.ascendant.signIndex].lord;
  const lagnaLord = qChart.planets.find((p) => p.id === lagnaLordId)!;
  const lagnaGood = [1, 4, 5, 7, 9, 10, 11].includes(lagnaLord.rasiHouseNumber);
  const lagnaScore = lagnaGood ? 78 : 48;

  // 2. Arudha Prashna (Lagna Arudha / Moon)
  const moon = qChart.planets.find((p) => p.id === 'Moon')!;
  const moonGood = ['Exalted', 'Own Sign', 'Moolatrikona', 'Great Friend', 'Friend'].includes(moon.dignity);
  const arudhaScore = moonGood ? 76 : 52;

  // 3. Kerala Tambula Prashna (Prashna Lagna + Moon Nakshatra index mod 7 planetary ruler)
  const tambulaIdx = (qChart.ascendant.signIndex + moon.nakshatraIndex + kpNumber) % 7;
  const tambulaBenefic = [1, 3, 4, 5].includes(tambulaIdx); // Moon, Mercury, Jupiter, Venus
  const tambulaScore = tambulaBenefic ? 80 : 46;

  // 4. KP 1-249 Horary
  const table249 = generateKp249Table();
  const safeNum = Math.min(249, Math.max(1, Math.round(kpNumber)));
  const kpEntry = table249[safeNum - 1] ?? table249[0];
  const kpSubLordGood = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(kpEntry.subLord);
  const kpScore = kpSubLordGood ? 82 : 54;

  const toVerdict = (s: number): PrashnaSystemVerdict['verdict'] =>
    s >= 70 ? 'Favorable' : s >= 52 ? 'Mixed' : 'Caution';

  const systems: PrashnaSystemVerdict[] = [
    {
      system: 'Vedic Lagna Prashna',
      anchor: `${qChart.ascendant.signName} (Lord ${lagnaLordId} in H${lagnaLord.rasiHouseNumber})`,
      verdict: toVerdict(lagnaScore),
      score: lagnaScore,
      noteEn: lagnaGood ? 'Prashna Lagna lord in Kendra/Trikona/Upachaya supports positive fulfillment.' : 'Prashna Lagna lord in Dusthana/weak house advises patience.',
      noteHi: lagnaGood ? 'प्रश्न लग्नेश केंद्र/त्रिकोण/उपचय में होने से कार्य सिद्धि का शुभ संकेत।' : 'प्रश्न लग्नेश त्रिक भाव में होने से धैर्य व प्रयास अपेक्षित।',
    },
    {
      system: 'Chandra / Arudha Prashna',
      anchor: `Moon in ${moon.signName} (${moon.dignity})`,
      verdict: toVerdict(arudhaScore),
      score: arudhaScore,
      noteEn: moonGood ? 'Moon dignity confirms mental clarity and supportive circumstances.' : 'Moon faces friction; verify facts before committing.',
      noteHi: moonGood ? 'चंद्र बलवान होने से मन में स्पष्टता व अनुकूल परिस्थिति।' : 'चंद्र मध्यम होने से निर्णय से पूर्व पुनर्विचार करें।',
    },
    {
      system: 'Kerala Tambula Prashna',
      anchor: `Tambula Planetary Index #${tambulaIdx + 1}`,
      verdict: toVerdict(tambulaScore),
      score: tambulaScore,
      noteEn: tambulaBenefic ? 'Benefic Tambula omen confirms auspicious timing.' : 'Malefic Tambula index indicates delays or obstacles.',
      noteHi: tambulaBenefic ? 'ताम्बूल प्रश्न में शुभ ग्रह प्रभाव कार्य की सफलता दर्शाता है।' : 'ताम्बूल सूचकांक में विलंब या अवरोध का संकेत।',
    },
    {
      system: `KP Horary (#${safeNum})`,
      anchor: `Sub-Lord: ${kpEntry.subLord} (${kpEntry.signName} · ${kpEntry.nakshatraName})`,
      verdict: toVerdict(kpScore),
      score: kpScore,
      noteEn: kpSubLordGood ? 'Horary Ascendant Sub-Lord is a natural benefic.' : 'Horary Sub-Lord requires careful house signification check.',
      noteHi: kpSubLordGood ? 'केपी होरारी लग्न उप-स्वामी शुभ ग्रह है।' : 'केपी उप-स्वामी मध्यम है; भाव कारकत्व जांचें।',
    },
  ];

  const consensusScore = Math.round(systems.reduce((s, x) => s + x.score, 0) / systems.length);

  return {
    questionUtcIso: new Date(questionUtcMs).toISOString(),
    kpNumber,
    systems,
    consensusScore,
    consensusVerdict: toVerdict(consensusScore),
  };
}
