import { searchCities, type CityEntry } from '../../data/cities';
import type { ContinentId, MediniCountry, MediniRegionNode, MediniRegionType } from '../types';

export const MEDINI_CONTINENTS: Array<{
  id: ContinentId;
  nameEn: string;
  nameHi: string;
  latitude: number;
  longitude: number;
}> = [
  { id: 'asia', nameEn: 'Asia', nameHi: 'एशिया', latitude: 34.0479, longitude: 100.6197 },
  { id: 'europe', nameEn: 'Europe', nameHi: 'यूरोप', latitude: 54.526, longitude: 15.2551 },
  { id: 'north_america', nameEn: 'North America', nameHi: 'उत्तरी अमेरिका', latitude: 54.526, longitude: -105.2551 },
  { id: 'south_america', nameEn: 'South America', nameHi: 'दक्षिणी अमेरिका', latitude: -8.7832, longitude: -55.4915 },
  { id: 'africa', nameEn: 'Africa', nameHi: 'अफ्रीका', latitude: -8.7832, longitude: 34.5085 },
  { id: 'oceania', nameEn: 'Oceania', nameHi: 'ओशिनिया', latitude: -25.2744, longitude: 133.7751 },
];

export function projectLonLatToSvg(lat: number, lon: number): { x: number; y: number } {
  const clampedLon = Math.max(-180, Math.min(180, lon));
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const x = ((clampedLon + 180) / 360) * 1000;
  const y = ((90 - clampedLat) / 180) * 500;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

function makeCountry(
  countryId: string,
  isoAlpha2: string,
  isoAlpha3: string,
  nameEn: string,
  nameHi: string,
  continent: ContinentId,
  capitalCity: string,
  latitude: number,
  longitude: number,
  primaryTimezone: string
): MediniCountry {
  const { x, y } = projectLonLatToSvg(latitude, longitude);
  return {
    countryId,
    isoAlpha2,
    isoAlpha3,
    nameEn,
    nameHi,
    continent,
    capitalCity,
    latitude,
    longitude,
    primaryTimezone,
    sourceName: 'UN M49 / IANA Timezone Database',
    svgX: x,
    svgY: y,
  };
}

export const MEDINI_COUNTRIES: MediniCountry[] = [
  makeCountry('IN', 'IN', 'IND', 'India', 'भारत', 'asia', 'New Delhi', 28.6139, 77.209, 'Asia/Kolkata'),
  makeCountry('US', 'US', 'USA', 'United States', 'संयुक्त राज्य अमेरिका', 'north_america', 'Washington, D.C.', 38.9072, -77.0369, 'America/New_York'),
  makeCountry('GB', 'GB', 'GBR', 'United Kingdom', 'यूनाइटेड किंगडम', 'europe', 'London', 51.5074, -0.1278, 'Europe/London'),
  makeCountry('CN', 'CN', 'CHN', 'China', 'चीन', 'asia', 'Beijing', 39.9042, 116.4074, 'Asia/Shanghai'),
  makeCountry('JP', 'JP', 'JPN', 'Japan', 'जापान', 'asia', 'Tokyo', 35.6762, 139.6503, 'Asia/Tokyo'),
  makeCountry('RU', 'RU', 'RUS', 'Russia', 'रूस', 'europe', 'Moscow', 55.7558, 37.6173, 'Europe/Moscow'),
  makeCountry('DE', 'DE', 'DEU', 'Germany', 'जर्मनी', 'europe', 'Berlin', 52.52, 13.405, 'Europe/Berlin'),
  makeCountry('FR', 'FR', 'FRA', 'France', 'फ़्रांस', 'europe', 'Paris', 48.8566, 2.3522, 'Europe/Paris'),
  makeCountry('BR', 'BR', 'BRA', 'Brazil', 'ब्राज़ील', 'south_america', 'Brasília', -15.7975, -47.8919, 'America/Sao_Paulo'),
  makeCountry('AU', 'AU', 'AUS', 'Australia', 'ऑस्ट्रेलिया', 'oceania', 'Canberra', -35.2809, 149.13, 'Australia/Sydney'),
  makeCountry('CA', 'CA', 'CAN', 'Canada', 'कनाडा', 'north_america', 'Ottawa', 45.4215, -75.6972, 'America/Toronto'),
  makeCountry('SA', 'SA', 'SAU', 'Saudi Arabia', 'सऊदी अरब', 'asia', 'Riyadh', 24.7136, 46.6753, 'Asia/Riyadh'),
  makeCountry('AE', 'AE', 'ARE', 'United Arab Emirates', 'संयुक्त अरब अमीरात', 'asia', 'Abu Dhabi', 24.4539, 54.3773, 'Asia/Dubai'),
  makeCountry('SG', 'SG', 'SGP', 'Singapore', 'सिंगापुर', 'asia', 'Singapore', 1.3521, 103.8198, 'Asia/Singapore'),
  makeCountry('ID', 'ID', 'IDN', 'Indonesia', 'इंडोनेशिया', 'asia', 'Jakarta', -6.2088, 106.8456, 'Asia/Jakarta'),
  makeCountry('ZA', 'ZA', 'ZAF', 'South Africa', 'दक्षिण अफ्रीका', 'africa', 'Pretoria', -25.7479, 28.2293, 'Africa/Johannesburg'),
  makeCountry('EG', 'EG', 'EGY', 'Egypt', 'मिस्र', 'africa', 'Cairo', 30.0444, 31.2357, 'Africa/Cairo'),
  makeCountry('TR', 'TR', 'TUR', 'Turkey', 'तुर्किये', 'asia', 'Ankara', 39.9334, 32.8597, 'Europe/Istanbul'),
  makeCountry('IL', 'IL', 'ISR', 'Israel', 'इज़राइल', 'asia', 'Tel Aviv / Jerusalem', 32.0853, 34.7818, 'Asia/Jerusalem'),
  makeCountry('IR', 'IR', 'IRN', 'Iran', 'ईरान', 'asia', 'Tehran', 35.6892, 51.389, 'Asia/Tehran'),
  makeCountry('PK', 'PK', 'PAK', 'Pakistan', 'पाकिस्तान', 'asia', 'Islamabad / Karachi', 24.8607, 67.0011, 'Asia/Karachi'),
  makeCountry('NP', 'NP', 'NPL', 'Nepal', 'नेपाल', 'asia', 'Kathmandu', 27.7172, 85.324, 'Asia/Kathmandu'),
  makeCountry('BD', 'BD', 'BGD', 'Bangladesh', 'बांग्लादेश', 'asia', 'Dhaka', 23.8103, 90.4125, 'Asia/Dhaka'),
  makeCountry('LK', 'LK', 'LKA', 'Sri Lanka', 'श्रीलंका', 'asia', 'Colombo', 6.9271, 79.8612, 'Asia/Colombo'),
  makeCountry('BT', 'BT', 'BTN', 'Bhutan', 'भूटान', 'asia', 'Thimphu / Punakha', 27.4728, 89.639, 'Asia/Thimphu'),
  makeCountry('TH', 'TH', 'THA', 'Thailand', 'थाईलैंड', 'asia', 'Bangkok', 13.7563, 100.5018, 'Asia/Bangkok'),
  makeCountry('UA', 'UA', 'UKR', 'Ukraine', 'यूक्रेन', 'europe', 'Kyiv', 50.4501, 30.5234, 'Europe/Kyiv'),
  makeCountry('IT', 'IT', 'ITA', 'Italy', 'इटली', 'europe', 'Rome', 41.9028, 12.4964, 'Europe/Rome'),
  makeCountry('ES', 'ES', 'ESP', 'Spain', 'स्पेन', 'europe', 'Madrid', 40.4168, -3.7038, 'Europe/Madrid'),
  makeCountry('NZ', 'NZ', 'NZL', 'New Zealand', 'न्यूज़ीलैंड', 'oceania', 'Wellington', -41.2865, 174.7762, 'Pacific/Auckland'),
  // Expanded Global Nations (31..114)
  makeCountry('AF', 'AF', 'AFG', 'Afghanistan', 'अफ़ग़ानिस्तान', 'asia', 'Kabul', 34.5553, 69.2075, 'Asia/Kabul'),
  makeCountry('AR', 'AR', 'ARG', 'Argentina', 'अर्जेंटीना', 'south_america', 'Buenos Aires', -34.6037, -58.3816, 'America/Argentina/Buenos_Aires'),
  makeCountry('AT', 'AT', 'AUT', 'Austria', 'ऑस्ट्रिया', 'europe', 'Vienna', 48.2082, 16.3738, 'Europe/Vienna'),
  makeCountry('AZ', 'AZ', 'AZE', 'Azerbaijan', 'अज़रबैजान', 'asia', 'Baku', 40.4093, 49.8671, 'Asia/Baku'),
  makeCountry('BE', 'BE', 'BEL', 'Belgium', 'बेल्जियम', 'europe', 'Brussels', 50.8503, 4.3517, 'Europe/Brussels'),
  makeCountry('BY', 'BY', 'BLR', 'Belarus', 'बेलारूस', 'europe', 'Minsk', 53.9006, 27.559, 'Europe/Minsk'),
  makeCountry('BO', 'BO', 'BOL', 'Bolivia', 'बोलीविया', 'south_america', 'La Paz', -16.4897, -68.1193, 'America/La_Paz'),
  makeCountry('BG', 'BG', 'BGR', 'Bulgaria', 'बुल्गारिया', 'europe', 'Sofia', 42.6977, 23.3219, 'Europe/Sofia'),
  makeCountry('KH', 'KH', 'KHM', 'Cambodia', 'कंबोडिया', 'asia', 'Phnom Penh', 11.5564, 104.9282, 'Asia/Phnom_Penh'),
  makeCountry('CL', 'CL', 'CHL', 'Chile', 'चिली', 'south_america', 'Santiago', -33.4489, -70.6693, 'America/Santiago'),
  makeCountry('CO', 'CO', 'COL', 'Colombia', 'कोलंबिया', 'south_america', 'Bogotá', 4.711, -74.0721, 'America/Bogota'),
  makeCountry('CD', 'CD', 'COD', 'DR Congo', 'कांगो लोकतांत्रिक गणराज्य', 'africa', 'Kinshasa', -4.4419, 15.2663, 'Africa/Kinshasa'),
  makeCountry('CR', 'CR', 'CRI', 'Costa Rica', 'कोस्टा रिका', 'north_america', 'San José', 9.9281, -84.0907, 'America/Costa_Rica'),
  makeCountry('HR', 'HR', 'HRV', 'Croatia', 'क्रोएशिया', 'europe', 'Zagreb', 45.815, 15.9819, 'Europe/Zagreb'),
  makeCountry('CU', 'CU', 'CUB', 'Cuba', 'क्यूबा', 'north_america', 'Havana', 23.1136, -82.3666, 'America/Havana'),
  makeCountry('CZ', 'CZ', 'CZE', 'Czechia', 'चेक गणराज्य', 'europe', 'Prague', 50.0755, 14.4378, 'Europe/Prague'),
  makeCountry('DK', 'DK', 'DNK', 'Denmark', 'डेनमार्क', 'europe', 'Copenhagen', 55.6761, 12.5683, 'Europe/Copenhagen'),
  makeCountry('EC', 'EC', 'ECU', 'Ecuador', 'इक्वाडोर', 'south_america', 'Quito', -0.1807, -78.4678, 'America/Guayaquil'),
  makeCountry('ET', 'ET', 'ETH', 'Ethiopia', 'इथियोपिया', 'africa', 'Addis Ababa', 9.032, 38.7469, 'Africa/Addis_Ababa'),
  makeCountry('FI', 'FI', 'FIN', 'Finland', 'फ़िनलैंड', 'europe', 'Helsinki', 60.1699, 24.9384, 'Europe/Helsinki'),
  makeCountry('GE', 'GE', 'GEO', 'Georgia', 'जॉर्जिया', 'asia', 'Tbilisi', 41.7151, 44.8271, 'Asia/Tbilisi'),
  makeCountry('GH', 'GH', 'GHA', 'Ghana', 'घाना', 'africa', 'Accra', 5.6037, -0.187, 'Africa/Accra'),
  makeCountry('GR', 'GR', 'GRC', 'Greece', 'ग्रीस', 'europe', 'Athens', 37.9838, 23.7275, 'Europe/Athens'),
  makeCountry('GT', 'GT', 'GTM', 'Guatemala', 'ग्वाटेमाला', 'north_america', 'Guatemala City', 14.6349, -90.5069, 'America/Guatemala'),
  makeCountry('HU', 'HU', 'HUN', 'Hungary', 'हंगरी', 'europe', 'Budapest', 47.4979, 19.0402, 'Europe/Budapest'),
  makeCountry('IS', 'IS', 'ISL', 'Iceland', 'आइसलैंड', 'europe', 'Reykjavík', 64.1466, -21.9426, 'Atlantic/Reykjavik'),
  makeCountry('IQ', 'IQ', 'IRQ', 'Iraq', 'इराक़', 'asia', 'Baghdad', 33.3152, 44.3661, 'Asia/Baghdad'),
  makeCountry('IE', 'IE', 'IRL', 'Ireland', 'आयरलैंड', 'europe', 'Dublin', 53.3498, -6.2603, 'Europe/Dublin'),
  makeCountry('JO', 'JO', 'JOR', 'Jordan', 'जॉर्डन', 'asia', 'Amman', 31.9454, 35.9284, 'Asia/Amman'),
  makeCountry('KZ', 'KZ', 'KAZ', 'Kazakhstan', 'कज़ाख़स्तान', 'asia', 'Astana', 51.1605, 71.4704, 'Asia/Almaty'),
  makeCountry('KE', 'KE', 'KEN', 'Kenya', 'केन्या', 'africa', 'Nairobi', -1.2921, 36.8219, 'Africa/Nairobi'),
  makeCountry('KW', 'KW', 'KWT', 'Kuwait', 'कुवैत', 'asia', 'Kuwait City', 29.3759, 47.9774, 'Asia/Kuwait'),
  makeCountry('LA', 'LA', 'LAO', 'Laos', 'लाओस', 'asia', 'Vientiane', 17.9757, 102.6331, 'Asia/Vientiane'),
  makeCountry('LB', 'LB', 'LBN', 'Lebanon', 'लेबनान', 'asia', 'Beirut', 33.8938, 35.5018, 'Asia/Beirut'),
  makeCountry('LY', 'LY', 'LBY', 'Libya', 'लीबिया', 'africa', 'Tripoli', 32.8872, 13.1913, 'Africa/Tripoli'),
  makeCountry('MY', 'MY', 'MYS', 'Malaysia', 'मलेशिया', 'asia', 'Kuala Lumpur', 3.139, 101.6869, 'Asia/Kuala_Lumpur'),
  makeCountry('MX', 'MX', 'MEX', 'Mexico', 'मेक्सिको', 'north_america', 'Mexico City', 19.4326, -99.1332, 'America/Mexico_City'),
  makeCountry('MN', 'MN', 'MNG', 'Mongolia', 'मंगोलिया', 'asia', 'Ulaanbaatar', 47.8864, 106.9057, 'Asia/Ulaanbaatar'),
  makeCountry('MA', 'MA', 'MAR', 'Morocco', 'मोरक्को', 'africa', 'Rabat', 34.0209, -6.8416, 'Africa/Casablanca'),
  makeCountry('MM', 'MM', 'MMR', 'Myanmar', 'म्यांमार', 'asia', 'Naypyidaw', 19.7633, 96.0785, 'Asia/Yangon'),
  makeCountry('NL', 'NL', 'NLD', 'Netherlands', 'नीदरलैंड्स', 'europe', 'Amsterdam', 52.3676, 4.9041, 'Europe/Amsterdam'),
  makeCountry('NG', 'NG', 'NGA', 'Nigeria', 'नाइजीरिया', 'africa', 'Abuja', 9.0765, 7.3986, 'Africa/Lagos'),
  makeCountry('KP', 'KP', 'PRK', 'North Korea', 'उत्तर कोरिया', 'asia', 'Pyongyang', 39.0392, 125.7625, 'Asia/Pyongyang'),
  makeCountry('NO', 'NO', 'NOR', 'Norway', 'नॉर्वे', 'europe', 'Oslo', 59.9139, 10.7522, 'Europe/Oslo'),
  makeCountry('OM', 'OM', 'OMN', 'Oman', 'ओमान', 'asia', 'Muscat', 23.588, 58.3829, 'Asia/Muscat'),
  makeCountry('PA', 'PA', 'PAN', 'Panama', 'पनामा', 'north_america', 'Panama City', 8.9824, -79.5199, 'America/Panama'),
  makeCountry('PE', 'PE', 'PER', 'Peru', 'पेरू', 'south_america', 'Lima', -12.0464, -77.0428, 'America/Lima'),
  makeCountry('PH', 'PH', 'PHL', 'Philippines', 'फ़िलीपींस', 'asia', 'Manila', 14.5995, 120.9842, 'Asia/Manila'),
  makeCountry('PL', 'PL', 'POL', 'Poland', 'पोलैंड', 'europe', 'Warsaw', 52.2297, 21.0122, 'Europe/Warsaw'),
  makeCountry('PT', 'PT', 'PRT', 'Portugal', 'पुर्तगाल', 'europe', 'Lisbon', 38.7223, -9.1393, 'Europe/Lisbon'),
  makeCountry('QA', 'QA', 'QAT', 'Qatar', 'क़तर', 'asia', 'Doha', 25.2854, 51.531, 'Asia/Qatar'),
  makeCountry('RO', 'RO', 'ROU', 'Romania', 'रोमानिया', 'europe', 'Bucharest', 44.4268, 26.1025, 'Europe/Bucharest'),
  makeCountry('RS', 'RS', 'SRB', 'Serbia', 'सर्बिया', 'europe', 'Belgrade', 44.7866, 20.4489, 'Europe/Belgrade'),
  makeCountry('SK', 'SK', 'SVK', 'Slovakia', 'स्लोवाकिया', 'europe', 'Bratislava', 48.1486, 17.1077, 'Europe/Bratislava'),
  makeCountry('KR', 'KR', 'KOR', 'South Korea', 'दक्षिण कोरिया', 'asia', 'Seoul', 37.5665, 126.978, 'Asia/Seoul'),
  makeCountry('SD', 'SD', 'SDN', 'Sudan', 'सूडान', 'africa', 'Khartoum', 15.5007, 32.5599, 'Africa/Khartoum'),
  makeCountry('SE', 'SE', 'SWE', 'Sweden', 'स्वीडन', 'europe', 'Stockholm', 59.3293, 18.0686, 'Europe/Stockholm'),
  makeCountry('CH', 'CH', 'CHE', 'Switzerland', 'स्विट्ज़रलैंड', 'europe', 'Bern', 46.948, 7.4474, 'Europe/Zurich'),
  makeCountry('SY', 'SY', 'SYR', 'Syria', 'सीरिया', 'asia', 'Damascus', 33.5138, 36.2765, 'Asia/Damascus'),
  makeCountry('TW', 'TW', 'TWN', 'Taiwan', 'ताइवान', 'asia', 'Taipei', 25.033, 121.5654, 'Asia/Taipei'),
  makeCountry('TZ', 'TZ', 'TZA', 'Tanzania', 'तंजानिया', 'africa', 'Dodoma', -6.163, 35.7516, 'Africa/Dar_es_Salaam'),
  makeCountry('TN', 'TN', 'TUN', 'Tunisia', 'ट्यूनीशिया', 'africa', 'Tunis', 36.8065, 10.1815, 'Africa/Tunis'),
  makeCountry('UZ', 'UZ', 'UZB', 'Uzbekistan', 'उज़्बेकिस्तान', 'asia', 'Tashkent', 41.2995, 69.2401, 'Asia/Tashkent'),
  makeCountry('VE', 'VE', 'VEN', 'Venezuela', 'वेनेज़ुएला', 'south_america', 'Caracas', 10.4806, -66.9036, 'America/Caracas'),
  makeCountry('VN', 'VN', 'VNM', 'Vietnam', 'वियतनाम', 'asia', 'Hanoi', 21.0278, 105.8342, 'Asia/Ho_Chi_Minh'),
  makeCountry('YE', 'YE', 'YEM', 'Yemen', 'यमन', 'asia', 'Sanaa', 15.3694, 44.191, 'Asia/Aden'),
  makeCountry('DZ', 'DZ', 'DZA', 'Algeria', 'अल्जीरिया', 'africa', 'Algiers', 36.7538, 3.0588, 'Africa/Algiers'),
  makeCountry('AO', 'AO', 'AGO', 'Angola', 'अंगोला', 'africa', 'Luanda', -8.839, 13.2894, 'Africa/Luanda'),
  makeCountry('AM', 'AM', 'ARM', 'Armenia', 'आर्मेनिया', 'asia', 'Yerevan', 40.1792, 44.4991, 'Asia/Yerevan'),
  makeCountry('CM', 'CM', 'CMR', 'Cameroon', 'कैमरून', 'africa', 'Yaoundé', 3.848, 11.5021, 'Africa/Douala'),
  makeCountry('CI', 'CI', 'CIV', 'Côte d’Ivoire', 'कोत द’ईव्वार', 'africa', 'Yamoussoukro', 6.8276, -5.2893, 'Africa/Abidjan'),
  makeCountry('DO', 'DO', 'DOM', 'Dominican Republic', 'डोमिनिकन गणराज्य', 'north_america', 'Santo Domingo', 18.4861, -69.9312, 'America/Santo_Domingo'),
  makeCountry('EE', 'EE', 'EST', 'Estonia', 'एस्टोनिया', 'europe', 'Tallinn', 59.437, 24.7536, 'Europe/Tallinn'),
  makeCountry('FJ', 'FJ', 'FJI', 'Fiji', 'फ़िजी', 'oceania', 'Suva', -18.1248, 178.4501, 'Pacific/Fiji'),
  makeCountry('HN', 'HN', 'HND', 'Honduras', 'होंडुरास', 'north_america', 'Tegucigalpa', 14.0723, -87.1921, 'America/Tegucigalpa'),
  makeCountry('JM', 'JM', 'JAM', 'Jamaica', 'जमैका', 'north_america', 'Kingston', 17.9712, -76.7936, 'America/Jamaica'),
  makeCountry('KG', 'KG', 'KGZ', 'Kyrgyzstan', 'किर्गिज़स्तान', 'asia', 'Bishkek', 42.8746, 74.5698, 'Asia/Bishkek'),
  makeCountry('LV', 'LV', 'LVA', 'Latvia', 'लातविया', 'europe', 'Riga', 56.9496, 24.1052, 'Europe/Riga'),
  makeCountry('LT', 'LT', 'LTU', 'Lithuania', 'लिथुआनिया', 'europe', 'Vilnius', 54.6872, 25.2797, 'Europe/Vilnius'),
  makeCountry('MG', 'MG', 'MDG', 'Madagascar', 'मेडागास्कर', 'africa', 'Antananarivo', -18.8792, 47.5079, 'Indian/Antananarivo'),
  makeCountry('ML', 'ML', 'MLI', 'Mali', 'माली', 'africa', 'Bamako', 12.6392, -8.0029, 'Africa/Bamako'),
  makeCountry('MD', 'MD', 'MDA', 'Moldova', 'मोल्दोवा', 'europe', 'Chișinău', 47.0105, 28.8638, 'Europe/Chisinau'),
  makeCountry('MZ', 'MZ', 'MOZ', 'Mozambique', 'मोज़ाम्बिक', 'africa', 'Maputo', -25.9692, 32.5732, 'Africa/Maputo'),
  makeCountry('NA', 'NA', 'NAM', 'Namibia', 'नामीबिया', 'africa', 'Windhoek', -22.5609, 17.0658, 'Africa/Windhoek'),
  makeCountry('NI', 'NI', 'NIC', 'Nicaragua', 'निकारागुआ', 'north_america', 'Managua', 12.1149, -86.2362, 'America/Managua'),
  makeCountry('NE', 'NE', 'NER', 'Niger', 'नाइजर', 'africa', 'Niamey', 13.5116, 2.1254, 'Africa/Niamey'),
  makeCountry('PY', 'PY', 'PRY', 'Paraguay', 'पराग्वे', 'south_america', 'Asunción', -25.2637, -57.5759, 'America/Asuncion'),
  makeCountry('SN', 'SN', 'SEN', 'Senegal', 'सेनेगल', 'africa', 'Dakar', 14.7167, -17.4677, 'Africa/Dakar'),
  makeCountry('SI', 'SI', 'SVN', 'Slovenia', 'स्लोवेनिया', 'europe', 'Ljubljana', 46.0569, 14.5058, 'Europe/Ljubljana'),
  makeCountry('SO', 'SO', 'SOM', 'Somalia', 'सोमालिया', 'africa', 'Mogadishu', 2.0469, 45.3182, 'Africa/Mogadishu'),
  makeCountry('TJ', 'TJ', 'TJK', 'Tajikistan', 'ताजिकिस्तान', 'asia', 'Dushanbe', 38.5598, 68.787, 'Asia/Dushanbe'),
  makeCountry('TM', 'TM', 'TKM', 'Turkmenistan', 'तुर्कमेनिस्तान', 'asia', 'Ashgabat', 37.9601, 58.3261, 'Asia/Ashgabat'),
  makeCountry('UG', 'UG', 'UGA', 'Uganda', 'युगांडा', 'africa', 'Kampala', 0.3476, 32.5825, 'Africa/Kampala'),
  makeCountry('UY', 'UY', 'URY', 'Uruguay', 'उरुग्वे', 'south_america', 'Montevideo', -34.9011, -56.1645, 'America/Montevideo'),
  makeCountry('ZM', 'ZM', 'ZMB', 'Zambia', 'ज़ाम्बिया', 'africa', 'Lusaka', -15.3875, 28.3228, 'Africa/Lusaka'),
  makeCountry('ZW', 'ZW', 'ZWE', 'Zimbabwe', 'ज़िम्बाब्वे', 'africa', 'Harare', -17.8252, 31.0335, 'Africa/Harare'),
  makeCountry('PG', 'PG', 'PNG', 'Papua New Guinea', 'पापुआ न्यू गिनी', 'oceania', 'Port Moresby', -9.4438, 147.1803, 'Pacific/Port_Moresby'),
  makeCountry('MV', 'MV', 'MDV', 'Maldives', 'मालदीव', 'asia', 'Malé', 4.1755, 73.5093, 'Indian/Maldives'),
  makeCountry('BH', 'BH', 'BHR', 'Bahrain', 'बहरीन', 'asia', 'Manama', 26.2285, 50.586, 'Asia/Bahrain'),
  makeCountry('CY', 'CY', 'CYP', 'Cyprus', 'साइप्रस', 'europe', 'Nicosia', 35.1856, 33.3823, 'Asia/Nicosia'),
  makeCountry('LU', 'LU', 'LUX', 'Luxembourg', 'लक्ज़मबर्ग', 'europe', 'Luxembourg', 49.6116, 6.1319, 'Europe/Luxembourg'),
];

export const MEDINI_REGIONS: MediniRegionNode[] = [
  // Global Root & Continents
  { regionId: 'world', countryId: null, parentRegionId: null, regionType: 'world', nameEn: 'World (Global Reference)', nameHi: 'विश्व (वैश्विक संदर्भ)', latitude: 0, longitude: 0, timezone: 'UTC', sourceName: 'Reference Datum' },
  ...MEDINI_CONTINENTS.map((c) => ({
    regionId: `cont_${c.id}`,
    countryId: null,
    parentRegionId: 'world',
    regionType: 'continent' as const,
    nameEn: c.nameEn,
    nameHi: c.nameHi,
    latitude: c.latitude,
    longitude: c.longitude,
    timezone: 'UTC',
    sourceName: 'UN M49 Regions',
  })),

  // India States, Districts, Cities, Agricultural, Coastal, Border Regions
  { regionId: 'in_dl', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Delhi NCT', nameHi: 'दिल्ली एनसीटी', latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata', validFrom: '1956-11-01', sourceName: 'Census of India' },
  { regionId: 'in_mh', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Maharashtra', nameHi: 'महाराष्ट्र', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata', validFrom: '1960-05-01', sourceName: 'States Reorganisation' },
  { regionId: 'in_up', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Uttar Pradesh', nameHi: 'उत्तर प्रदेश', latitude: 26.8467, longitude: 80.9462, timezone: 'Asia/Kolkata', validFrom: '2000-11-09', sourceName: 'States Reorganisation' },
  { regionId: 'in_gj', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Gujarat', nameHi: 'गुजरात', latitude: 23.0225, longitude: 72.5714, timezone: 'Asia/Kolkata', validFrom: '1960-05-01', sourceName: 'States Reorganisation' },
  { regionId: 'in_tn', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Tamil Nadu', nameHi: 'तमिलनाडु', latitude: 13.0827, longitude: 80.2707, timezone: 'Asia/Kolkata', sourceName: 'Census of India' },
  { regionId: 'in_wb', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'West Bengal', nameHi: 'पश्चिम बंगाल', latitude: 22.5726, longitude: 88.3639, timezone: 'Asia/Kolkata', sourceName: 'Census of India' },
  { regionId: 'in_ka', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Karnataka', nameHi: 'कर्नाटक', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata', sourceName: 'Census of India' },
  { regionId: 'in_rj', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Rajasthan', nameHi: 'राजस्थान', latitude: 26.9124, longitude: 75.7873, timezone: 'Asia/Kolkata', sourceName: 'Census of India' },
  { regionId: 'in_jk', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Jammu & Kashmir', nameHi: 'जम्मू और कश्मीर', latitude: 34.0837, longitude: 74.7973, timezone: 'Asia/Kolkata', sourceName: 'Survey of India / Census' },
  { regionId: 'in_la', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Ladakh', nameHi: 'लद्दाख', latitude: 34.1526, longitude: 77.5771, timezone: 'Asia/Kolkata', sourceName: 'Survey of India / Census' },
  { regionId: 'in_dist_varanasi', countryId: 'IN', parentRegionId: 'in_up', regionType: 'district', nameEn: 'Varanasi District', nameHi: 'वाराणसी जिला', latitude: 25.3176, longitude: 82.9739, timezone: 'Asia/Kolkata', sourceName: 'Indian Districts Atlas' },
  { regionId: 'in_dist_ujjain', countryId: 'IN', parentRegionId: 'cont_asia', regionType: 'district', nameEn: 'Ujjain (Avanti Prime Meridian Ref)', nameHi: 'उज्जैन (अवंतिका मध्याह्न संदर्भ)', latitude: 23.1765, longitude: 75.7885, timezone: 'Asia/Kolkata', sourceName: 'Indian Districts Atlas' },
  { regionId: 'in_agri_gangetic', countryId: 'IN', parentRegionId: 'in_up', regionType: 'agricultural_region', nameEn: 'Indo-Gangetic Grain Belt', nameHi: 'गंगा-सिंधु कृषि क्षेत्र', latitude: 27.1767, longitude: 78.0081, timezone: 'Asia/Kolkata', sourceName: 'IMD / ICAR Agro-Climatic Zones' },
  { regionId: 'in_agri_deccan', countryId: 'IN', parentRegionId: 'in_mh', regionType: 'agricultural_region', nameEn: 'Deccan Plateau Cotton & Pulse Zone', nameHi: 'दक्कन पठार कृषि क्षेत्र', latitude: 18.5204, longitude: 73.8567, timezone: 'Asia/Kolkata', sourceName: 'IMD / ICAR Agro-Climatic Zones' },
  { regionId: 'in_coast_konkan', countryId: 'IN', parentRegionId: 'in_mh', regionType: 'coastal_region', nameEn: 'Konkan & Gujarat West Coast', nameHi: 'कोंकण व गुजरात पश्चिमी तट', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata', sourceName: 'IMD Marine Weather Zones' },
  { regionId: 'in_coast_coromandel', countryId: 'IN', parentRegionId: 'in_tn', regionType: 'coastal_region', nameEn: 'Coromandel & Bay of Bengal Coast', nameHi: 'कोरोमंडल व बंगाल की खाड़ी तट', latitude: 13.0827, longitude: 80.2707, timezone: 'Asia/Kolkata', sourceName: 'IMD Cyclone Basins' },
  { regionId: 'in_border_himalaya', countryId: 'IN', parentRegionId: 'in_dl', regionType: 'border_region', nameEn: 'Himalayan Northern Corridor (Ladakh–Uttarakhand)', nameHi: 'हिमालयी उत्तरी सीमा क्षेत्र', latitude: 34.1526, longitude: 77.5771, timezone: 'Asia/Kolkata', sourceName: 'Survey Reference' },

  // Global Countries: States / Provinces / Agricultural / Coastal / Border Regions
  { regionId: 'us_ca', countryId: 'US', parentRegionId: 'cont_north_america', regionType: 'state', nameEn: 'California', nameHi: 'कैलिफ़ोर्निया', latitude: 34.0522, longitude: -118.2437, timezone: 'America/Los_Angeles', sourceName: 'US Census / IANA' },
  { regionId: 'us_ny', countryId: 'US', parentRegionId: 'cont_north_america', regionType: 'state', nameEn: 'New York', nameHi: 'न्यूयॉर्क', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York', sourceName: 'US Census / IANA' },
  { regionId: 'us_tx', countryId: 'US', parentRegionId: 'cont_north_america', regionType: 'state', nameEn: 'Texas', nameHi: 'टेक्सास', latitude: 30.2672, longitude: -97.7431, timezone: 'America/Chicago', sourceName: 'US Census / IANA' },
  { regionId: 'us_agri_midwest', countryId: 'US', parentRegionId: 'cont_north_america', regionType: 'agricultural_region', nameEn: 'US Midwest Corn & Grain Belt', nameHi: 'अमेरिकी मध्य-पश्चिम अनाज क्षेत्र', latitude: 41.5868, longitude: -93.625, timezone: 'America/Chicago', sourceName: 'USDA / NOAA Climate Regions' },
  { regionId: 'us_coast_gulf', countryId: 'US', parentRegionId: 'us_tx', regionType: 'coastal_region', nameEn: 'US Gulf Coast Basin', nameHi: 'मेक्सिको खाड़ी अमेरिकी तट', latitude: 29.7604, longitude: -95.3698, timezone: 'America/Chicago', sourceName: 'NOAA Hurricane Center' },
  { regionId: 'gb_ldn', countryId: 'GB', parentRegionId: 'cont_europe', regionType: 'state', nameEn: 'Greater London & South East England', nameHi: 'ग्रेटर लंदन व दक्षिण-पूर्व इंग्लैंड', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London', sourceName: 'UK ONS Geographies' },
  { regionId: 'cn_bjs', countryId: 'CN', parentRegionId: 'cont_asia', regionType: 'state', nameEn: 'Beijing & North China Plain', nameHi: 'बीजिंग व उत्तर चीन मैदान', latitude: 39.9042, longitude: 116.4074, timezone: 'Asia/Shanghai', sourceName: 'Administrative Atlas' },
  { regionId: 'cn_sh', countryId: 'CN', parentRegionId: 'cont_asia', regionType: 'coastal_region', nameEn: 'Yangtze Delta & East China Coast', nameHi: 'यांग्त्ज़ी डेल्टा व पूर्वी चीन तट', latitude: 31.2304, longitude: 121.4737, timezone: 'Asia/Shanghai', sourceName: 'Administrative Atlas' },
  { regionId: 'jp_tyo', countryId: 'JP', parentRegionId: 'cont_asia', regionType: 'coastal_region', nameEn: 'Kanto & Japanese Pacific Ring', nameHi: 'टोक्यो-कांटो प्रशांत तटीय क्षेत्र', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo', sourceName: 'JMA Reference Zones' },
  { regionId: 'de_by', countryId: 'DE', parentRegionId: 'cont_europe', regionType: 'state', nameEn: 'Bavaria & Upper Danube', nameHi: 'बवेरिया व ऊपरी डेन्यूब', latitude: 48.1351, longitude: 11.582, timezone: 'Europe/Berlin', sourceName: 'Eurostat NUTS' },
  { regionId: 'fr_idf', countryId: 'FR', parentRegionId: 'cont_europe', regionType: 'state', nameEn: 'Île-de-France', nameHi: 'इले-दे-फ़्रांस', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris', sourceName: 'Eurostat NUTS' },
  { regionId: 'ru_mow', countryId: 'RU', parentRegionId: 'cont_europe', regionType: 'state', nameEn: 'Central Federal District (Moscow)', nameHi: 'मास्को केंद्रीय क्षेत्र', latitude: 55.7558, longitude: 37.6173, timezone: 'Europe/Moscow', sourceName: 'Administrative Atlas' },
  { regionId: 'br_sp', countryId: 'BR', parentRegionId: 'cont_south_america', regionType: 'agricultural_region', nameEn: 'São Paulo & Paraná Coffee/Soy Belt', nameHi: 'साओ पाउलो व पराना कृषि क्षेत्र', latitude: -23.5505, longitude: -46.6333, timezone: 'America/Sao_Paulo', sourceName: 'IBGE Brazil' },
  { regionId: 'au_nsw', countryId: 'AU', parentRegionId: 'cont_oceania', regionType: 'state', nameEn: 'New South Wales & Murray-Darling Basin', nameHi: 'न्यू साउथ वेल्स व मरे-डार्लिंग बेसिन', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney', sourceName: 'ABS Australia' },
  { regionId: 'eg_nile', countryId: 'EG', parentRegionId: 'cont_africa', regionType: 'agricultural_region', nameEn: 'Nile Delta & Lower Egypt', nameHi: 'नील डेल्टा कृषि क्षेत्र', latitude: 30.8025, longitude: 30.995, timezone: 'Africa/Cairo', sourceName: 'FAO / UN Regions' },
  { regionId: 'eu_border_rhine', countryId: 'DE', parentRegionId: 'cont_europe', regionType: 'border_region', nameEn: 'Rhine-Danube European Transit Corridor', nameHi: 'राइन-डेन्यूब यूरोपीय सीमा गलियारा', latitude: 48.5734, longitude: 7.7521, timezone: 'Europe/Berlin', sourceName: 'EU Corridor Registry' },
];

export function getRegionsForCountry(countryId: string | null): MediniRegionNode[] {
  if (!countryId) {
    return MEDINI_REGIONS.filter((r) => r.regionType === 'world' || r.regionType === 'continent');
  }
  return MEDINI_REGIONS.filter((r) => r.countryId === countryId);
}

export function getRegionsByType(regionType: MediniRegionType): MediniRegionNode[] {
  return MEDINI_REGIONS.filter((r) => r.regionType === regionType);
}

export interface MediniGeoSearchHit {
  id: string;
  kind: 'country' | 'state' | 'city';
  labelEn: string;
  labelHi: string;
  subtitle: string;
  countryId: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
}

/**
 * Unified global geography search across Countries (English/Hindi/ISO), States/Regions,
 * and 140,000+ Cities & Indian Districts from offline city atlas.
 */
export function searchCountriesStatesAndCities(query: string, limit = 14): MediniGeoSearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: MediniGeoSearchHit[] = [];

  for (const c of MEDINI_COUNTRIES) {
    const hay = `${c.nameEn} ${c.nameHi} ${c.countryId} ${c.isoAlpha3} ${c.capitalCity}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        id: `country-${c.countryId}`,
        kind: 'country',
        labelEn: `${c.nameEn} (${c.countryId})`,
        labelHi: `${c.nameHi} (${c.countryId})`,
        subtitle: `Capital: ${c.capitalCity} · ${c.primaryTimezone}`,
        countryId: c.countryId,
        latitude: c.latitude,
        longitude: c.longitude,
        timezone: c.primaryTimezone,
      });
    }
  }

  for (const r of MEDINI_REGIONS) {
    if (r.regionType === 'world' || r.regionType === 'continent') continue;
    const hay = `${r.nameEn} ${r.nameHi} ${r.regionType}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({
        id: `region-${r.regionId}`,
        kind: 'state',
        labelEn: r.nameEn,
        labelHi: r.nameHi,
        subtitle: `${r.regionType.replace(/_/g, ' ')}${r.countryId ? ` · ${r.countryId}` : ''} · ${r.timezone}`,
        countryId: r.countryId,
        latitude: r.latitude,
        longitude: r.longitude,
        timezone: r.timezone,
      });
    }
  }

  const cityNodes = searchGlobalCitiesForMedini(query, undefined, Math.max(8, limit));
  for (const cn of cityNodes) {
    hits.push({
      id: cn.regionId,
      kind: 'city',
      labelEn: cn.nameEn,
      labelHi: cn.nameHi,
      subtitle: `${cn.latitude.toFixed(2)}°, ${cn.longitude.toFixed(2)}° · ${cn.timezone}`,
      countryId: cn.countryId,
      latitude: cn.latitude,
      longitude: cn.longitude,
      timezone: cn.timezone,
    });
  }

  return hits.slice(0, limit);
}

/**
 * Reuses the global atlas (city-timezones + indianDistricts + tz-lookup) cleanly
 * to resolve arbitrary city/district nodes into MediniRegionNode entries.
 */
export function searchGlobalCitiesForMedini(query: string, countryFilterName?: string, limit = 15): MediniRegionNode[] {
  const rawMatches: CityEntry[] = searchCities(query, limit * 2);
  const filtered = countryFilterName
    ? rawMatches.filter((c) => c.country.toLowerCase() === countryFilterName.toLowerCase())
    : rawMatches;

  return filtered.slice(0, limit).map((c) => {
    const matchedCountry = MEDINI_COUNTRIES.find(
      (mc) => mc.nameEn.toLowerCase() === c.country.toLowerCase()
    );
    return {
      regionId: `city_${c.cityAscii.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Math.round(c.lat * 10)}_${Math.round(c.lng * 10)}`,
      countryId: matchedCountry?.countryId ?? null,
      parentRegionId: matchedCountry ? `cont_${matchedCountry.continent}` : 'world',
      regionType: 'city',
      nameEn: `${c.city}${c.province ? `, ${c.province}` : ''} (${c.country})`,
      nameHi: `${c.city}${c.province ? `, ${c.province}` : ''} (${c.country})`,
      latitude: c.lat,
      longitude: c.lng,
      timezone: c.timezone || 'UTC',
      sourceName: c.source === 'atlas' ? 'Global City Atlas / Indian Districts' : 'Core City Registry',
    };
  });
}
