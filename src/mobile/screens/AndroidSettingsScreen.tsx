import React from 'react';
import { ArrowLeft, Check, Moon, Settings2, Sun } from 'lucide-react';
import { AYANAMSA_META } from '../../astro/constants';
import type { AyanamsaId, CalcSettings, ChartStyle, DashaYearType, HouseSystem, NodeMode } from '../../astro/types';
import { LANGUAGE_LABELS, type AppLanguage } from '../../i18n/translations';
import { useLanguage } from '../../i18n/LanguageContext';

interface AndroidSettingsScreenProps {
  settings: CalcSettings;
  onChange: (next: CalcSettings) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
}

export const AndroidSettingsScreen: React.FC<AndroidSettingsScreenProps> = ({ settings, onChange, theme, onToggleTheme, onBack }) => {
  const { lang, setLang } = useLanguage();
  const hi = lang === 'hi';
  const update = <K extends keyof CalcSettings>(key: K, value: CalcSettings[K]) => onChange({ ...settings, [key]: value });
  const selectClass = 'av-android-settings-select';
  return (
    <main className="av-android-settings">
      <header className="av-android-settings-header">
        <button type="button" onClick={onBack} aria-label={hi ? 'वापस' : 'Back'}><ArrowLeft size={19} /></button>
        <div><span>{hi ? 'ऐप प्राथमिकताएँ' : 'APP PREFERENCES'}</span><h1>{hi ? 'सेटिंग्स' : 'Settings'}</h1></div>
        <span className="av-android-settings-header-icon"><Settings2 size={21} /></span>
      </header>
      <section className="av-android-settings-section">
        <h2>{hi ? 'ऐप अनुभव' : 'App Experience'}</h2>
        <div className="av-android-settings-row"><div><strong>{hi ? 'रंग थीम' : 'Appearance'}</strong><small>{hi ? 'ऐप का रंग रूप चुनें' : 'Choose your app appearance'}</small></div><button type="button" className="av-android-settings-theme" onClick={onToggleTheme}>{theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'light' ? (hi ? 'लाइट' : 'Light') : (hi ? 'डार्क' : 'Dark')}</button></div>
        <label className="av-android-settings-field"><span>{hi ? 'भाषा' : 'Language'}</span><select className={selectClass} value={lang} onChange={(e) => setLang(e.target.value as AppLanguage)}>{Object.entries(LANGUAGE_LABELS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select></label>
      </section>
      <section className="av-android-settings-section">
        <h2>{hi ? 'ज्योतिष गणना प्राथमिकताएँ' : 'Astrology Calculation Preferences'}</h2>
        <label className="av-android-settings-field"><span>{hi ? 'अयनांश प्रणाली' : 'Ayanamsa System'}</span><select className={selectClass} value={settings.ayanamsa} onChange={(e) => update('ayanamsa', e.target.value as AyanamsaId)}>{(Object.keys(AYANAMSA_META) as AyanamsaId[]).map((id) => <option key={id} value={id}>{AYANAMSA_META[id].label}</option>)}</select><small>{AYANAMSA_META[settings.ayanamsa].description}</small></label>
        <label className="av-android-settings-field"><span>{hi ? 'कुंडली शैली' : 'Chart Style'}</span><select className={selectClass} value={settings.chartStyle} onChange={(e) => update('chartStyle', e.target.value as ChartStyle)}><option value="north">{hi ? 'उत्तर भारतीय' : 'North Indian'}</option><option value="south">{hi ? 'दक्षिण भारतीय' : 'South Indian'}</option><option value="east">{hi ? 'पूर्व भारतीय' : 'East Indian'}</option></select></label>
        <label className="av-android-settings-field"><span>{hi ? 'भाव प्रणाली' : 'House System'}</span><select className={selectClass} value={settings.houseSystem} onChange={(e) => update('houseSystem', e.target.value as HouseSystem)}><option value="whole_sign">{hi ? 'पूर्ण राशि' : 'Whole Sign'}</option><option value="sripati">Sripati</option><option value="equal">{hi ? 'समान भाव' : 'Equal House'}</option></select></label>
        <label className="av-android-settings-field"><span>{hi ? 'राहु-केतु स्थिति' : 'Lunar Nodes'}</span><select className={selectClass} value={settings.nodeMode} onChange={(e) => update('nodeMode', e.target.value as NodeMode)}><option value="mean">{hi ? 'माध्य राहु-केतु' : 'Mean Node'}</option><option value="true">{hi ? 'स्पष्ट राहु-केतु' : 'True Node'}</option></select></label>
        <label className="av-android-settings-field"><span>{hi ? 'दशा वर्ष मान' : 'Dasha Year Length'}</span><select className={selectClass} value={settings.dashaYearType} onChange={(e) => update('dashaYearType', e.target.value as DashaYearType)}><option value="tropical">365.2425 {hi ? 'दिन (सौर)' : 'days (Solar)'}</option><option value="sidereal">365.2564 {hi ? 'दिन (नाक्षत्र)' : 'days (Sidereal)'}</option><option value="savana">360.0000 {hi ? 'दिन (सावन)' : 'days (Savana)'}</option></select></label>
        <label className="av-android-settings-field"><span>{hi ? 'चर कारक' : 'Chara Karakas'}</span><select className={selectClass} value={settings.karakaCount} onChange={(e) => update('karakaCount', Number(e.target.value) as 7 | 8)}><option value={7}>7 {hi ? 'कारक' : 'Karakas'}</option><option value={8}>8 {hi ? 'कारक (राहु सहित)' : 'Karakas (including Rahu)'}</option></select></label>
        <label className="av-android-settings-field"><span>{hi ? 'होरा (D2) विधि' : 'Hora (D2) Method'}</span><select className={selectClass} value={settings.horaMode} onChange={(e) => update('horaMode', e.target.value as CalcSettings['horaMode'])}><option value="parashara">{hi ? 'पाराशरी' : 'Parashara'}</option><option value="samasaptama">Samasaptama</option></select></label>
      </section>
      <section className="av-android-settings-section">
        <h2>{hi ? 'अतिरिक्त गणना विकल्प' : 'Additional Calculation Options'}</h2>
        <label className="av-android-settings-toggle"><span><strong>{hi ? 'बाहरी ग्रह शामिल करें' : 'Include Outer Planets'}</strong><small>{hi ? 'अरुण, वरुण और यम' : 'Uranus, Neptune and Pluto'}</small></span><input type="checkbox" checked={settings.includeOuterPlanets} onChange={(e) => update('includeOuterPlanets', e.target.checked)} /></label>
        <label className="av-android-settings-toggle"><span><strong>{hi ? 'टॉपोसेंट्रिक चंद्र स्थिति' : 'Topocentric Lunar Coordinates'}</strong><small>{hi ? 'चंद्रमा की स्थिति में लंबन परिशोधन' : 'Apply lunar parallax correction'}</small></span><input type="checkbox" checked={!!settings.topocentric} onChange={(e) => onChange({ ...settings, topocentric: e.target.checked, coordinateSystem: e.target.checked ? 'topocentric' : 'geocentric' })} /></label>
      </section>
      <p className="av-android-settings-note"><Check size={14} />{hi ? 'बदलाव स्वतः लागू और सुरक्षित होते हैं।' : 'Changes are applied and saved automatically.'}</p>
    </main>
  );
};
