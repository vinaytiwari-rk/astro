import type { computeMediniSnapshot } from '../astronomy/mediniCalculationEngine';
import type { LiveSkyRadarReport } from '../classical/liveSkyRadarEngine';
import type { SarvatobhadraReport } from '../classical/sarvatobhadraEngine';
import type { PredictionPolarity } from './countryOutlookEngine';

type MediniSnapshot = ReturnType<typeof computeMediniSnapshot>;

export interface DetailedPredictionItem {
  labelEn: string;
  labelHi: string;
  textEn: string;
  textHi: string;
  polarity?: PredictionPolarity;
}

export interface SectorForecastBundle {
  polarity: PredictionPolarity;
  items: DetailedPredictionItem[];
  summaryEn: string;
  summaryHi: string;
}

function houseOf(snapshot: MediniSnapshot, planetId: string): number {
  const p = snapshot.planets.find((x) => x.id === planetId);
  return p ? ((p.signIndex - snapshot.ascendantSignIndex + 12) % 12) + 1 : 1;
}

function signOf(snapshot: MediniSnapshot, planetId: string): string {
  return snapshot.planets.find((x) => x.id === planetId)?.signName ?? '—';
}

function isFireSign(signIdx?: number): boolean {
  return signIdx === 0 || signIdx === 4 || signIdx === 8;
}

function isWaterSign(signIdx?: number): boolean {
  return signIdx === 3 || signIdx === 7 || signIdx === 11;
}

/**
 * 1. Dynamic Indian & Global Seasonal Weather (Winter, Summer, Monsoon, Fog, Snowfall, Heatwave, Drought, Rainfall).
 */
export function evaluateSeasonalWeatherAndHazards(
  countryId: string,
  utcMs: number,
  snapshot: MediniSnapshot,
  radar: LiveSkyRadarReport,
  horizon: 'Daily' | 'Weekly' | 'Monthly' | 'Annual',
): SectorForecastBundle {
  const month = new Date(utcMs).getUTCMonth(); // 0..11
  const sun = snapshot.planets.find((p) => p.id === 'Sun');
  const moon = snapshot.planets.find((p) => p.id === 'Moon');
  const mars = snapshot.planets.find((p) => p.id === 'Mars');
  const saturn = snapshot.planets.find((p) => p.id === 'Saturn');
  const venus = snapshot.planets.find((p) => p.id === 'Venus');
  const rahu = snapshot.planets.find((p) => p.id === 'Rahu');

  const isWinter = month === 11 || month === 0 || month === 1; // Dec-Feb (Hemanta / Shishira)
  const isSpring = month === 2 || month === 3; // Mar-Apr (Vasanta)
  const isSummer = month === 4 || month === 5; // May-Jun (Grishma)
  const isMonsoon = month === 6 || month === 7 || month === 8; // Jul-Sep (Varsha)
  // Oct-Nov = Sharad (Post-monsoon / Cyclone / Early winter)

  const seasonNameEn = isWinter
    ? 'Winter (Hemanta / Shishira Ritu)'
    : isSpring
      ? 'Spring / Pre-Summer (Vasanta Ritu)'
      : isSummer
        ? 'Peak Summer (Grishma Ritu)'
        : isMonsoon
          ? 'SW Monsoon (Varsha Ritu)'
          : 'Post-Monsoon / Autumn (Sharad Ritu)';

  const seasonNameHi = isWinter
    ? 'शीत ऋतु (हेमन्त / शिशिर)'
    : isSpring
      ? 'वसंत ऋतु (पूर्व-ग्रीष्म)'
      : isSummer
        ? 'ग्रीष्म ऋतु (प्रचंड गर्मी)'
        : isMonsoon
          ? 'वर्षा ऋतु (दक्षिण-पश्चिम मानसून)'
          : 'शरद ऋतु (मानसून विदाई व चक्रवात काल)';

  const wetTrigger = isWaterSign(moon?.signIndex) || isWaterSign(venus?.signIndex) || radar.sunMoonElongationDeg <= 22;
  const heatTrigger = isFireSign(sun?.signIndex) || isFireSign(mars?.signIndex) || (mars && [1, 4, 10].includes(houseOf(snapshot, 'Mars')));
  const coldTrigger = saturn && (houseOf(snapshot, 'Saturn') === 4 || houseOf(snapshot, 'Saturn') === 1 || isWaterSign(saturn.signIndex) || moon?.signIndex === 9 || moon?.signIndex === 10);

  // Classical Sapta-Nadi Chakra from Moon's Nakshatra (0..26 -> 7 Nadis)
  const SAPTA_NADIS = [
    { en: 'Prachanda Nadi (Gale / High Wind)', hi: 'प्रचंड नाड़ी (तीव्र पवन/आँधी)', pol: 'negative' as const },
    { en: 'Pavana Nadi (Breezy / Dry Wind)', hi: 'पवन नाड़ी (तेज हवा व शुष्कता)', pol: 'mixed' as const },
    { en: 'Dahana Nadi (Heat / Fire / Dryness)', hi: 'दहन नाड़ी (ऊष्मा व शुष्कता)', pol: 'negative' as const },
    { en: 'Saumya Nadi (Mild / Balanced Sky)', hi: 'सौम्य नाड़ी (संतुलित व अनुकूल मौसम)', pol: 'positive' as const },
    { en: 'Neera Nadi (Light / Scattered Showers)', hi: 'नीर नाड़ी (हल्की/छिटपुट वर्षा)', pol: 'positive' as const },
    { en: 'Jala Nadi (Steady Rain / Moisture)', hi: 'जल नाड़ी (अच्छी वर्षा व नमी)', pol: 'positive' as const },
    { en: 'Amrita Nadi (Abundant Rain & Crop Fertility)', hi: 'अमृत नाड़ी (उत्तम वृष्टि व कृषि समृद्धि)', pol: 'positive' as const },
  ];
  const nadi = SAPTA_NADIS[(moon?.nakshatraIndex ?? 0) % 7];

  const items: DetailedPredictionItem[] = [
    {
      labelEn: `Sapta-Nadi Chakra (${moon?.nakshatraName || 'Moon'})`,
      labelHi: `सप्त-नाड़ी चक्र (${moon?.nakshatraName || 'चंद्र नक्षत्र'})`,
      polarity: nadi.pol,
      textEn: `${nadi.en}: Moon in ${moon?.nakshatraName || '—'} (${moon?.signName || '—'}) sets the classical Brihat Samhita rainfall/wind tone for this ${horizon.toLowerCase()} window.`,
      textHi: `${nadi.hi}: ${moon?.nakshatraName || '—'} (${moon?.signName || '—'}) में चंद्र स्थिति इस अवधि के वर्षा व वायु प्रवाह का शास्त्रीय संकेत दे रही है।`,
    },
  ];

  if (countryId === 'IN') {
    if (isWinter) {
      items.push({
        labelEn: 'Winter, Cold Wave & Dense Fog (Where & When)',
        labelHi: 'शीत लहर व घना कोहरा (कहाँ और कब)',
        polarity: coldTrigger || wetTrigger ? 'negative' : 'mixed',
        textEn: `${seasonNameEn} (${horizon}): Saturn in ${saturn?.signName || '—'} & Moon in ${moon?.signName || '—'} trigger dense morning fog and cold-wave pockets across Punjab, Haryana, Delhi (NCT), Uttar Pradesh, Bihar, and North Rajasthan, especially during early mornings and around New/Full Moon (${radar.sunMoonElongationDeg}° elongation).`,
        textHi: `${seasonNameHi}: शनि (${saturn?.signName || '—'}) व चंद्र (${moon?.signName || '—'}) के प्रभाव से पंजाब, हरियाणा, दिल्ली, उत्तर प्रदेश, बिहार व उत्तरी राजस्थान में सुबह घने कोहरे व शीत लहर का प्रकोप (विशेषकर प्रातःकाल व अमावस्या/पूर्णिमा के आसपास) संभावित है।`,
      });
      items.push({
        labelEn: 'Snowfall & Western Disturbance Rainfall',
        labelHi: 'हिमपात (Snowfall) व पश्चिमी विक्षोभ वर्षा',
        polarity: wetTrigger ? 'negative' : 'mixed',
        textEn: `Western Disturbance activity (Mars ${mars?.signName || '—'}, Venus ${venus?.signName || '—'}) brings fresh snowfall over Jammu & Kashmir (Srinagar, Gulmarg), Ladakh (Leh, Kargil), Himachal Pradesh (Shimla, Manali), and Uttarakhand, with light winter rain in NW plains.`,
        textHi: `पश्चिमी विक्षोभ (मंगल ${mars?.signName || '—'}, शुक्र ${venus?.signName || '—'}) से जम्मू-कश्मीर, लद्दाख (लेह-कारगिल), हिमाचल व उत्तराखंड के ऊँचे इलाकों में हिमपात तथा उत्तर-पश्चिम मैदानी भागों में हल्की शीतकालीन वर्षा के योग हैं।`,
      });
      items.push({
        labelEn: 'South & Coastal India Weather',
        labelHi: 'दक्षिण व तटीय भारत का मौसम',
        polarity: wetTrigger ? 'mixed' : 'positive',
        textEn: `Tamil Nadu, Puducherry, Kerala, Coastal Andhra & Andaman Islands see ${wetTrigger ? 'northeast moisture showers and breezy coastal winds' : 'pleasant mild winter warmth and steady sea conditions'}.`,
        textHi: `तमिलनाडु, पुडुचेरी, केरल, तटीय आंध्र व अंडमान में ${wetTrigger ? 'नमी भरी हल्की बारिश व तटीय हवाएँ' : 'सुखद हल्की ठंड व शांत समुद्री मौसम'} रहने के संकेत हैं।`,
      });
    } else if (isSummer || isSpring) {
      items.push({
        labelEn: 'Heat Wave, Hot Winds (Loo) & Drought Stress (Where & When)',
        labelHi: 'लू (Heat Wave), प्रचंड गर्मी व सूखा दबाव (कहाँ और कब)',
        polarity: heatTrigger ? 'negative' : 'mixed',
        textEn: `${seasonNameEn} (${horizon}): Sun in ${sun?.signName || '—'} & Mars in ${mars?.signName || '—'} intensify afternoon heat waves and dry hot winds across West Rajasthan (Jodhpur, Kota), Gujarat, Vidarbha (Maharashtra), Madhya Pradesh, Telangana, Rayalaseema (AP), Odisha, and Delhi-NCR, raising reservoir/drought stress where Mars-Saturn strain is active.`,
        textHi: `${seasonNameHi}: सूर्य (${sun?.signName || '—'}) व मंगल (${mars?.signName || '—'}) के अग्नि/उष्ण प्रभाव से पश्चिमी राजस्थान, गुजरात, विदर्भ (महाराष्ट्र), मध्य प्रदेश, तेलंगाना, आंध्र प्रदेश, ओडिशा व दिल्ली-एनसीआर में लू (Heat Wave), अत्यधिक तापमान व जल-स्रोत/सूखे का दबाव बढ़ सकता है।`,
      });
      items.push({
        labelEn: 'Pre-Monsoon Thunderstorms & Local Rainfall',
        labelHi: 'प्री-मानसून आंधी व छिटपुट वर्षा',
        polarity: wetTrigger ? 'mixed' : 'positive',
        textEn: `Afternoon convective thunder-squalls or hailstorms are likely in Kerala, Karnataka, West Bengal, Assam/Meghalaya, and Himalayan foothills whenever Moon crosses water/air Nakshatras.`,
        textHi: `चंद्र के जल/वायु नक्षत्रों में संचरण के समय केरल, कर्नाटक, पश्चिम बंगाल, असम/मेघालय व हिमालयी तराई में शाम को आंधी-तूफान व प्री-मानसून वर्षा संभव है।`,
      });
    } else if (isMonsoon) {
      items.push({
        labelEn: 'Heavy Rainfall & Flood Watch (Where & When)',
        labelHi: 'भारी वर्षा व बाढ़ सतर्कता (कहाँ और कब)',
        polarity: wetTrigger || rahu ? 'negative' : 'mixed',
        textEn: `${seasonNameEn} (${horizon}): Moon (${moon?.signName || '—'}) and Venus (${venus?.signName || '—'}) activate heavy rainfall belts across Konkan & Goa (Mumbai), Coastal Karnataka, Kerala, Assam, Meghalaya, Sikkim, Odisha, and Bihar/UP river basins—peaking around New/Full Moon (${radar.sunMoonElongationDeg}°).`,
        textHi: `${seasonNameHi}: चंद्र (${moon?.signName || '—'}) व शुक्र (${venus?.signName || '—'}) से कोंकण/मुंबई, गोवा, केरल, तटीय कर्नाटक, असम, मेघालय, सिक्किम, ओडिशा तथा बिहार/यूपी की नदी पट्टियों में भारी वर्षा व जलभराव (विशेषकर अमावस्या/पूर्णिमा पर) संभावित है।`,
      });
      items.push({
        labelEn: 'Rain-Deficit / Dry-Spell Pockets',
        labelHi: 'कम वर्षा / शुष्क क्षेत्र संकेत',
        polarity: heatTrigger ? 'negative' : 'mixed',
        textEn: `Saturn (${saturn?.signName || '—'}) & Mars (${mars?.signName || '—'}) create uneven rain gaps in parts of Marathwada, North Interior Karnataka, and West Rajasthan, requiring water conservation.`,
        textHi: `शनि (${saturn?.signName || '—'}) व मंगल (${mars?.signName || '—'}) के कारण मराठवाड़ा, उत्तरी कर्नाटक व पश्चिमी राजस्थान के कुछ हिस्सों में वर्षा अंतराल (Dry Spell) रह सकता है।`,
      });
    } else {
      items.push({
        labelEn: 'Retreating Monsoon, Cyclones & Early Fog (Where & When)',
        labelHi: 'मानसून विदाई, चक्रवात व शुरुआती कोहरा (कहाँ और कब)',
        polarity: wetTrigger ? 'negative' : 'mixed',
        textEn: `${seasonNameEn} (${horizon}): Bay of Bengal & Arabian Sea moisture triggers cyclonic/rain alerts along Odisha, Andhra Pradesh, Tamil Nadu, Puducherry, and West Bengal coasts, while North India (Delhi, Punjab, Haryana, UP) sees cooler nights and early morning mist/smog.`,
        textHi: `${seasonNameHi}: बंगाल की खाड़ी व अरब सागर में नमी से ओडिशा, आंध्र प्रदेश, तमिलनाडु, पुडुचेरी व बंगाल तट पर चक्रवाती वर्षा की संभावना तथा उत्तर भारत (दिल्ली, पंजाब, यूपी) में रातें ठंडी व सुबह धुंध/कोहरा शुरू होगा।`,
      });
    }
  } else {
    items.push({
      labelEn: `Seasonal Weather & Precipitation (${seasonNameEn})`,
      labelHi: `मौसमी व वर्षा स्थिति (${seasonNameHi})`,
      polarity: wetTrigger || heatTrigger ? 'mixed' : 'positive',
      textEn: `Sun in ${sun?.signName || '—'}, Moon in ${moon?.signName || '—'} (elongation ${radar.sunMoonElongationDeg}°): ${wetTrigger ? 'elevated storm, snow, or coastal rainfall probability' : heatTrigger ? 'warmer dry spells and wind vigilance' : 'generally settled seasonal weather'}.`,
      textHi: `सूर्य (${sun?.signName || '—'}) व चंद्र (${moon?.signName || '—'}, अंतर ${radar.sunMoonElongationDeg}°): ${wetTrigger ? 'तूफान, वर्षा या हिमपात की बढ़ी संभावना' : heatTrigger ? 'गर्मी व शुष्क हवाओं का दबाव' : 'सामान्यतः संतुलित मौसमी स्थिति'}।`,
    });
  }

  const hasNeg = items.some((i) => i.polarity === 'negative');
  const polarity: PredictionPolarity = hasNeg ? 'negative' : items.every((i) => i.polarity === 'positive') ? 'positive' : 'mixed';

  return {
    polarity,
    items,
    summaryEn: items.map((i) => `${i.labelEn}: ${i.textEn}`).join(' '),
    summaryHi: items.map((i) => `${i.labelHi}: ${i.textHi}`).join(' '),
  };
}

/**
 * 2. Dynamic Disease, Public Health & Medical Sector.
 */
export function evaluateDiseaseAndHealthSector(
  utcMs: number,
  snapshot: MediniSnapshot,
  radar: LiveSkyRadarReport,
): SectorForecastBundle {
  const month = new Date(utcMs).getUTCMonth();
  const h6Mars = houseOf(snapshot, 'Mars') === 6 || houseOf(snapshot, 'Mars') === 8;
  const h6Sat = houseOf(snapshot, 'Saturn') === 6 || houseOf(snapshot, 'Saturn') === 8 || houseOf(snapshot, 'Saturn') === 12;
  const h6Rahu = houseOf(snapshot, 'Rahu') === 6 || houseOf(snapshot, 'Rahu') === 8;
  const mercRetro = Boolean(snapshot.planets.find((p) => p.id === 'Mercury')?.isRetrograde);

  const seasonalDiseaseEn =
    month === 11 || month === 0 || month === 1
      ? 'respiratory infections, seasonal influenza, cold-stress cardiovascular spikes, and fog-related asthma alerts'
      : month >= 3 && month <= 5
        ? 'heatstroke, dehydration, food/water contamination, and sun-exposure emergencies'
        : 'vector-borne fevers (dengue/malaria), water-borne infections, and viral outbreaks';

  const seasonalDiseaseHi =
    month === 11 || month === 0 || month === 1
      ? 'श्वसन संक्रमण, मौसमी फ्लू, ठंड से हृदय-रक्तचाप दबाव व कोहरे से अस्थमा की बढ़ोतरी'
      : month >= 3 && month <= 5
        ? 'लू लगना (Heatstroke), निर्जलीकरण व दूषित जल/भोजन जनित रोग'
        : 'मच्छर-जनित रोग (डेंगू/मलेरिया), जल-जनित संक्रमण व वायरल बुखार';

  const stressCount = (h6Mars ? 1 : 0) + (h6Sat ? 1 : 0) + (h6Rahu ? 1 : 0) + (radar.strainScore >= 45 ? 1 : 0);
  const polarity: PredictionPolarity = stressCount >= 2 ? 'negative' : stressCount === 1 ? 'mixed' : 'positive';

  const items: DetailedPredictionItem[] = [
    {
      labelEn: 'Epidemic & Seasonal Disease Watch (6th/8th House)',
      labelHi: 'रोग व मौसमी बीमारी संकेत (षष्ठ/अष्टम भाव)',
      polarity,
      textEn: `Saturn (${signOf(snapshot, 'Saturn')}), Mars (${signOf(snapshot, 'Mars')}) & Rahu (${signOf(snapshot, 'Rahu')}) point to ${seasonalDiseaseEn}. ${h6Rahu ? 'Rahu in 6th/8th increases misdiagnosed or fast-spreading viral clusters.' : 'Standard preventive public health advisories remain effective.'}`,
      textHi: `शनि (${signOf(snapshot, 'Saturn')}), मंगल (${signOf(snapshot, 'Mars')}) व राहु (${signOf(snapshot, 'Rahu')}) से ${seasonalDiseaseHi} पर ध्यान देना होगा। ${h6Rahu ? 'राहु के प्रभाव से वायरल संक्रमण में तेजी संभव है।' : 'नियमित स्वास्थ्य सतर्कता से स्थिति नियंत्रित रहेगी।'}`,
    },
    {
      labelEn: 'Hospitals, Pharma & Medical Policy',
      labelHi: 'अस्पताल, दवा व स्वास्थ्य प्रशासन',
      polarity: mercRetro || h6Sat ? 'mixed' : 'positive',
      textEn: `${mercRetro ? 'Mercury retrograde calls for extra checks on medicine supply chains, diagnostic data, and hospital logistics.' : 'Pharmaceutical manufacturing, vaccination drives, and emergency medical capacity operate steadily.'}`,
      textHi: `${mercRetro ? 'बुध वक्री होने से दवा आपूर्ति श्रृंखला, जांच रिपोर्ट व अस्पताल लॉजिस्टिक्स की निगरानी जरूरी है।' : 'फार्मा उत्पादन, टीकाकरण व चिकित्सा सेवाओं की क्षमता सुदृढ़ बनी रहेगी।'}`,
    },
  ];

  return {
    polarity,
    items,
    summaryEn: items.map((i) => `${i.labelEn}: ${i.textEn}`).join(' '),
    summaryHi: items.map((i) => `${i.labelHi}: ${i.textHi}`).join(' '),
  };
}

/**
 * 3. Dynamic Farmers, Agriculture, Forests & Animals/Livestock.
 */
export function evaluateFarmersForestsAndAnimals(
  utcMs: number,
  snapshot: MediniSnapshot,
): SectorForecastBundle {
  const month = new Date(utcMs).getUTCMonth();
  const moon = snapshot.planets.find((p) => p.id === 'Moon');
  const mars = snapshot.planets.find((p) => p.id === 'Mars');
  const jupiter = snapshot.planets.find((p) => p.id === 'Jupiter');
  const saturn = snapshot.planets.find((p) => p.id === 'Saturn');

  const isDryFire = isFireSign(mars?.signIndex) || (month >= 2 && month <= 5);
  const farmerPol: PredictionPolarity =
    houseOf(snapshot, 'Saturn') === 4 || houseOf(snapshot, 'Mars') === 4
      ? 'negative'
      : jupiter && [1, 4, 5, 9, 11].includes(houseOf(snapshot, 'Jupiter'))
        ? 'positive'
        : 'mixed';

  const items: DetailedPredictionItem[] = [
    {
      labelEn: 'Farmers, Crops & Irrigation (4th House)',
      labelHi: 'किसान, फसल व सिंचाई (चतुर्थ भाव)',
      polarity: farmerPol,
      textEn: `Jupiter in ${jupiter?.signName || '—'} and Moon in ${moon?.signName || '—'} govern mandi prices, fertilizer/MSP policy, and ${month >= 5 && month <= 9 ? 'Kharif sowing & moisture' : 'Rabi crop health & harvest storage'}. ${farmerPol === 'negative' ? 'Saturn/Mars pressure on the 4th house may trigger farmer protests or input-cost stress.' : 'Supportive agricultural credit and steady crop progress.'}`,
      textHi: `गुरु (${jupiter?.signName || '—'}) व चंद्र (${moon?.signName || '—'}) के प्रभाव से मंडी भाव, खाद/MSP नीति और ${month >= 5 && month <= 9 ? 'खरीफ बुवाई व नमी' : 'रबी फसल व भंडारण'} तय होंगे। ${farmerPol === 'negative' ? 'चतुर्थ भाव पर शनि/मंगल दबाव से किसान असंतोष या लागत चिंता संभव है।' : 'कृषि ऋण व फसल प्रगति अनुकूल रहेगी।'}`,
    },
    {
      labelEn: 'Forests & Wildfire / Ecological Alerts',
      labelHi: 'वन क्षेत्र, वनाग्नि व पर्यावरण सुरक्षा',
      polarity: isDryFire ? 'negative' : 'positive',
      textEn: `${isDryFire ? `Mars in ${mars?.signName || '—'} elevates forest fire risk in dry deciduous belts (Uttarakhand, Himachal, MP, Chhattisgarh, Odisha, NE hills).` : `Forest canopies and watershed reserves remain stable (${saturn?.signName || '—'} Saturn), though hilly slopes need landslide checks during heavy rain.`}`,
      textHi: `${isDryFire ? `मंगल (${mars?.signName || '—'}) से उत्तराखंड, हिमाचल, मध्य प्रदेश, छत्तीसगढ़ व ओडिशा के वनों में वनाग्नि (Forest Fire) का खतरा बढ़ सकता है।` : `वन क्षेत्र व जल-संरक्षण संतुलित रहेंगे; भारी वर्षा वाले पहाड़ी क्षेत्रों में भूस्खलन सतर्कता रखें।`}`,
    },
    {
      labelEn: 'Animals, Cattle & Wildlife (6th House)',
      labelHi: 'पशुपालन, गौ-धन व वन्यजीव (षष्ठ भाव)',
      polarity: houseOf(snapshot, 'Mars') === 6 || houseOf(snapshot, 'Rahu') === 6 ? 'mixed' : 'positive',
      textEn: `Dairy output, fodder supply, and livestock health look ${houseOf(snapshot, 'Rahu') === 6 ? 'sensitive to seasonal veterinary infections—timely vaccination advised' : 'healthy and productive'}. Human-wildlife corridor movement near forest fringes rises during seasonal water/food shifts.`,
      textHi: `डेयरी उत्पादन, चारा उपलब्धता व पशु स्वास्थ्य ${houseOf(snapshot, 'Rahu') === 6 ? 'मौसमी पशु संक्रमण के प्रति संवेदनशील—समय पर टीकाकरण आवश्यक' : 'सामान्य व लाभप्रद'} रहेगा। मौसम बदलने पर वन सीमाओं के पास वन्यजीव आवाजाही बढ़ सकती है।`,
    },
  ];

  const polarity: PredictionPolarity = items.some((i) => i.polarity === 'negative') ? 'mixed' : 'positive';
  return {
    polarity,
    items,
    summaryEn: items.map((i) => `${i.labelEn}: ${i.textEn}`).join(' '),
    summaryHi: items.map((i) => `${i.labelHi}: ${i.textHi}`).join(' '),
  };
}

/**
 * 4. Dynamic Crime, Cyber Fraud, Law & Order.
 */
export function evaluateCrimeAndLawOrder(
  snapshot: MediniSnapshot,
  radar: LiveSkyRadarReport,
): SectorForecastBundle {
  const merc = snapshot.planets.find((p) => p.id === 'Mercury');
  const marsH = houseOf(snapshot, 'Mars');
  const rahuH = houseOf(snapshot, 'Rahu');
  const satH = houseOf(snapshot, 'Saturn');

  const highCrimeRisk = marsH === 8 || marsH === 12 || rahuH === 3 || rahuH === 8 || radar.marsSaturnSeparationDeg <= 15;
  const polarity: PredictionPolarity = highCrimeRisk ? 'negative' : merc?.isRetrograde ? 'mixed' : 'positive';

  const items: DetailedPredictionItem[] = [
    {
      labelEn: 'Cyber Crime, Digital Fraud & Financial Scams',
      labelHi: 'साइबर अपराध, डिजिटल ठगी व वित्तीय घोटाले',
      polarity: merc?.isRetrograde || rahuH === 2 || rahuH === 8 ? 'negative' : 'mixed',
      textEn: `Mercury (${merc?.signName || '—'}${merc?.isRetrograde ? ' Retrograde' : ''}) and Rahu (H${rahuH}) signal heightened vigilance against phishing, UPI/banking scams, deepfakes, and data breaches.`,
      textHi: `बुध (${merc?.signName || '—'}${merc?.isRetrograde ? ' वक्री' : ''}) व राहु (${rahuH}वां भाव) के प्रभाव से ऑनलाइन बैंकिंग ठगी, फिशिंग, डीपफेक व डेटा सुरक्षा पर विशेष सतर्कता आवश्यक है।`,
    },
    {
      labelEn: 'Street Crime, Smuggling & Law Enforcement',
      labelHi: 'कानून-व्यवस्था, तस्करी व पुलिस कार्रवाई',
      polarity: highCrimeRisk ? 'negative' : 'positive',
      textEn: `Mars (H${marsH}) & Saturn (H${satH}) govern policing, narcotics/border smuggling crackdowns, and urban safety. ${highCrimeRisk ? 'Tight night-patrolling and highway/border vigilance advised against sudden violent or organized incidents.' : 'Law-enforcement agencies and courts maintain firm deterrence.'}`,
      textHi: `मंगल (${marsH}वां भाव) व शनि (${satH}वां भाव) से पुलिस कार्रवाई, तस्करी-रोधी अभियान व शहरी सुरक्षा तय होती है। ${highCrimeRisk ? 'रात्रि गश्त, राजमार्ग व सीमा चौकसी बढ़ाना आवश्यक रहेगा।' : 'प्रशासन व न्यायपालिका का नियंत्रण सुदृढ़ रहेगा।'}`,
    },
  ];

  return {
    polarity,
    items,
    summaryEn: items.map((i) => `${i.labelEn}: ${i.textEn}`).join(' '),
    summaryHi: items.map((i) => `${i.labelHi}: ${i.textHi}`).join(' '),
  };
}

/**
 * 5. Dynamic Politics, Governance & Future Possibilities.
 */
export function evaluatePoliticsAndFuturePossibilities(
  countryNameEn: string,
  countryNameHi: string,
  snapshot: MediniSnapshot,
  sbc: SarvatobhadraReport,
  radar: LiveSkyRadarReport,
  rajaLord: string,
  mantriLord: string,
  horizon: 'Daily' | 'Weekly' | 'Monthly' | 'Annual',
): SectorForecastBundle {
  const sunH = houseOf(snapshot, 'Sun');
  const satH = houseOf(snapshot, 'Saturn');
  const marsH = houseOf(snapshot, 'Mars');
  const rahuH = houseOf(snapshot, 'Rahu');
  const jupH = houseOf(snapshot, 'Jupiter');

  const tension = (marsH === 1 || marsH === 7 || marsH === 10 ? 1 : 0) + (rahuH === 1 || rahuH === 10 ? 1 : 0) + (radar.strainScore >= 45 ? 1 : 0);
  const stability = (sunH === 1 || sunH === 10 || sunH === 11 ? 1 : 0) + (jupH === 1 || jupH === 9 || jupH === 10 ? 1 : 0);
  const polarity: PredictionPolarity = tension >= 2 ? 'negative' : stability >= 1 && tension === 0 ? 'positive' : 'mixed';

  const totalVedhas = sbc.countryScores.reduce((acc, s) => acc + s.stressCount + s.supportCount, 0);
  const items: DetailedPredictionItem[] = [
    {
      labelEn: `Ruling Leadership, Cabinet & Policy (${horizon})`,
      labelHi: `सत्ता, मंत्रिमंडल व नीतिगत निर्णय (${horizon})`,
      polarity,
      textEn: `In ${countryNameEn}, Sun (H${sunH}), Jupiter (H${jupH}), and Samvatsara Raja ${rajaLord} / Mantri ${mantriLord} shape executive announcements, cabinet coordination, and welfare/infrastructure bills.`,
      textHi: `${countryNameHi} में सूर्य (${sunH}वां भाव), गुरु (${jupH}वां भाव) व संवत्सर राजा ${rajaLord} / मंत्री ${mantriLord} के प्रभाव से शासकीय घोषणाएँ, मंत्रिमंडल समन्वय व जनकल्याण नीतियाँ आगे बढ़ेंगी।`,
    },
    {
      labelEn: 'Opposition, Alliances & Parliamentary/State Friction',
      labelHi: 'विपक्ष, गठबंधन व संसदीय/राजनीतिक टकराव',
      polarity: marsH === 7 || satH === 7 || rahuH === 7 ? 'negative' : 'mixed',
      textEn: `7th-house & Mars (H${marsH}) / Rahu (H${rahuH}) triggers indicate ${tension >= 1 ? 'sharp political debate, coalition bargaining, protest marches, or judicial scrutiny' : 'structured legislative debate and manageable opposition dynamics'}.`,
      textHi: `सप्तम भाव व मंगल (${marsH}वां)/राहु (${rahuH}वां) के प्रभाव से ${tension >= 1 ? 'तीखी राजनीतिक बहस, गठबंधन सौदेबाज़ी, विरोध प्रदर्शन या न्यायिक समीक्षा' : 'संतुलित संसदीय बहस व नियंत्रित राजनीतिक स्थिति'} संभावित है।`,
    },
    {
      labelEn: 'Future Possibilities & Upcoming Planetary Triggers',
      labelHi: 'भावी संभावनाएँ व आगामी ग्रहीय संकेत',
      polarity: radar.strainScore >= 50 ? 'negative' : 'mixed',
      textEn: `Upcoming shifts to watch: Sun–Moon elongation (${radar.sunMoonElongationDeg}°), Mars–Saturn separation (${radar.marsSaturnSeparationDeg}°), and ${totalVedhas} active SBC Vedhas signal potential sudden policy pivots, high-profile diplomatic summits, or cabinet/state-level realignments in the next cycle.`,
      textHi: `आगामी बदलाव: सूर्य-चंद्र अंतर (${radar.sunMoonElongationDeg}°), मंगल-शनि अंतर (${radar.marsSaturnSeparationDeg}°) व ${totalVedhas} सक्रिय SBC वेध आने वाले दिनों में अचानक नीतिगत मोड़, उच्च-स्तरीय कूटनीतिक बैठक या राज्य-स्तरीय राजनीतिक फेरबदल के संकेत दे रहे हैं।`,
    },
  ];

  return {
    polarity,
    items,
    summaryEn: items.map((i) => `${i.labelEn}: ${i.textEn}`).join(' '),
    summaryHi: items.map((i) => `${i.labelHi}: ${i.textHi}`).join(' '),
  };
}
