import React, { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Check, Clock3, Globe2, MapPin, Save, UserRound } from 'lucide-react';
import type { BirthInput } from '../../astro/types';
import { getBirthTimeConfirmation, validateBirthInput, type BirthInputIssue } from '../../astro/birthValidation';
import { formatOffsetString, getIanaOffsetMinutes, parseOffsetString } from '../../astro/time';
import { lookupTimezoneFromCoords, type CityEntry } from '../../data/cities';
import { useLanguage } from '../../i18n/LanguageContext';
import { DateDmyInput } from '../../components/DateDmyInput';
import { InlineCityAutocomplete } from '../../components/InlineCityAutocomplete';

interface AndroidBirthEditorScreenProps {
  initial: BirthInput;
  onSave: (input: BirthInput, saveAsNew: boolean) => void;
  onBack: () => void;
}

export const AndroidBirthEditorScreen: React.FC<AndroidBirthEditorScreenProps> = ({ initial, onSave, onBack }) => {
  const { lang } = useLanguage();
  const hi = lang === 'hi';
  const [form, setForm] = useState<BirthInput>(initial);
  const [manualTz, setManualTz] = useState(initial.timezone === 'MANUAL');
  const [offset, setOffset] = useState(initial.timezone === 'MANUAL' ? formatOffsetString(initial.utcOffsetMinutes ?? 330) : formatOffsetString(getIanaOffsetMinutes(initial.date, initial.time, initial.timezone)));
  const [issue, setIssue] = useState<BirthInputIssue | 'offset' | null>(null);
  useEffect(() => {
    setForm(initial);
    const manual = initial.timezone === 'MANUAL';
    setManualTz(manual);
    setOffset(manual ? formatOffsetString(initial.utcOffsetMinutes ?? 330) : formatOffsetString(getIanaOffsetMinutes(initial.date, initial.time, initial.timezone)));
    setIssue(null);
  }, [initial]);
  const update = (next: BirthInput) => { setForm(next); setIssue(null); };
  const chooseCity = (city: CityEntry) => {
    const next = { ...form, city: city.city, country: city.country, latitude: Math.round(city.lat * 10000) / 10000, longitude: Math.round(city.lng * 10000) / 10000, timezone: city.timezone, utcOffsetMinutes: undefined };
    update(next);
    setManualTz(false);
    setOffset(formatOffsetString(getIanaOffsetMinutes(next.date, next.time, next.timezone)));
  };
  const autoTimezone = () => {
    const timezone = lookupTimezoneFromCoords(form.latitude, form.longitude);
    update({ ...form, timezone, utcOffsetMinutes: undefined });
    setManualTz(false);
    setOffset(formatOffsetString(getIanaOffsetMinutes(form.date, form.time, timezone)));
  };
  const submit = (saveAsNew: boolean) => {
    let next = { ...form };
    if (manualTz) {
      const minutes = parseOffsetString(offset);
      if (minutes === null) { setIssue('offset'); return; }
      next.timezone = 'MANUAL';
      next.utcOffsetMinutes = minutes;
    } else {
      next.utcOffsetMinutes = undefined;
    }
    const validation = validateBirthInput(next, next.utcOffsetMinutes);
    if (validation) { setIssue(validation); return; }
    if (saveAsNew) next.id = `chart-${Date.now()}`;
    onSave(next, saveAsNew);
  };
  const effectiveOffset = manualTz ? parseOffsetString(offset) ?? undefined : undefined;
  const confirmation = getBirthTimeConfirmation(manualTz ? { ...form, timezone: 'MANUAL' } : form, effectiveOffset);
  const errors: Record<string, string> = {
    date: hi ? 'कृपया मान्य जन्म तिथि दर्ज करें।' : 'Enter a valid birth date.',
    time: hi ? 'कृपया मान्य जन्म समय दर्ज करें।' : 'Enter a valid birth time.',
    location: hi ? 'कृपया जन्म स्थान चुनें या दर्ज करें।' : 'Choose or enter a place of birth.',
    coordinates: hi ? 'अक्षांश या देशांतर की सीमा अमान्य है।' : 'Latitude or longitude is outside the valid range.',
    timezone: hi ? 'समय क्षेत्र अमान्य है।' : 'The timezone or local time is invalid.',
    offset: hi ? 'मान्य UTC अंतर दर्ज करें, जैसे +05:30।' : 'Enter a valid UTC offset, e.g. +05:30.',
  };
  return (
    <main className="av-android-birth-editor">
      <header className="av-android-birth-header">
        <button type="button" onClick={onBack} aria-label={hi ? 'वापस' : 'Back'}><ArrowLeft size={19} /></button>
        <div><span>{hi ? 'जातक विवरण' : 'NATIVE DETAILS'}</span><h1>{hi ? 'जन्म विवरण' : 'Birth Details'}</h1></div>
        <span><UserRound size={21} /></span>
      </header>
      <section className="av-android-birth-card">
        <h2><UserRound size={15}/>{hi ? 'व्यक्तिगत जानकारी' : 'Personal Information'}</h2>
        <label className="av-android-birth-field"><span>{hi ? 'जातक का नाम' : 'Native Name'}</span><input value={form.name} onChange={(e) => update({ ...form, name: e.target.value })} placeholder={hi ? 'नाम दर्ज करें' : 'Enter name'} /></label>
        <label className="av-android-birth-field"><span>{hi ? 'लिंग' : 'Gender'}</span><select value={form.gender || 'other'} onChange={(e) => update({ ...form, gender: e.target.value as BirthInput['gender'] })}><option value="male">{hi ? 'पुरुष' : 'Male'}</option><option value="female">{hi ? 'महिला' : 'Female'}</option><option value="other">{hi ? 'अन्य / सामान्य' : 'Other / Neutral'}</option></select></label>
      </section>
      <section className="av-android-birth-card">
        <h2><CalendarDays size={15}/>{hi ? 'जन्म तिथि एवं समय' : 'Birth Date & Time'}</h2>
        <label className="av-android-birth-field"><span>{hi ? 'जन्म तिथि (DD-MM-YYYY)' : 'Birth Date (DD-MM-YYYY)'}</span><DateDmyInput value={form.date} ariaLabel={hi ? 'जन्म तिथि' : 'Birth date'} onChange={(date) => update({ ...form, date })} /></label>
        <label className="av-android-birth-field"><span>{hi ? 'जन्म समय (24 घंटे)' : 'Birth Time (24-hour)'}</span><input type="time" step="1" value={form.time} onChange={(e) => update({ ...form, time: e.target.value.length === 5 ? e.target.value + ':00' : e.target.value })} /></label>
      </section>
      <section className="av-android-birth-card">
        <h2><MapPin size={15}/>{hi ? 'जन्म स्थान एवं निर्देशांक' : 'Birth Place & Coordinates'}</h2>
        <label className="av-android-birth-field"><span>{hi ? 'शहर / स्थान' : 'City / Place'}</span><InlineCityAutocomplete value={form.city} country={form.country} lang={lang} placeholder={hi ? 'शहर का नाम लिखें...' : 'Type a city name...'} onChangeText={(city) => update({ ...form, city })} onSelectCity={chooseCity} /></label>
        <div className="av-android-birth-grid">
          <label className="av-android-birth-field"><span>{hi ? 'अक्षांश' : 'Latitude'}</span><input type="number" step="0.0001" min="-90" max="90" value={Number.isFinite(form.latitude) ? form.latitude : ''} onChange={(e) => update({ ...form, latitude: e.target.value === '' ? Number.NaN : Number(e.target.value) })} /></label>
          <label className="av-android-birth-field"><span>{hi ? 'देशांतर' : 'Longitude'}</span><input type="number" step="0.0001" min="-180" max="180" value={Number.isFinite(form.longitude) ? form.longitude : ''} onChange={(e) => update({ ...form, longitude: e.target.value === '' ? Number.NaN : Number(e.target.value) })} /></label>
        </div>
        <div className="av-android-birth-timezone"><div><Globe2 size={15}/><span>{form.timezone}</span></div><button type="button" onClick={autoTimezone}>{hi ? 'निर्देशांक से TZ खोजें' : 'Detect timezone'}</button></div>
        <label className="av-android-birth-toggle"><input type="checkbox" checked={manualTz} onChange={(e) => { const checked = e.target.checked; setManualTz(checked); setIssue(null); if (checked) setOffset(formatOffsetString(getIanaOffsetMinutes(form.date, form.time, form.timezone))); else if (form.timezone === 'MANUAL') autoTimezone(); }} /><span>{hi ? 'UTC अंतर मैन्युअल दर्ज करें' : 'Set UTC offset manually'}</span></label>
        {manualTz && <label className="av-android-birth-field"><span>UTC Offset</span><input value={offset} onChange={(e) => { setOffset(e.target.value); setIssue(null); }} placeholder="+05:30" /></label>}
        {confirmation && <p className="av-android-birth-hint">{hi ? 'समतुल्य UTC: ' : 'Equivalent UTC: '}{confirmation.utcDateTime} ({formatOffsetString(confirmation.offsetMinutes)})</p>}
      </section>
      <section className="av-android-birth-card">
        <h2>{hi ? 'टिप्पणी' : 'Notes'}</h2>
        <label className="av-android-birth-field"><span>{hi ? 'वैकल्पिक टिप्पणी' : 'Optional notes'}</span><textarea value={form.notes || ''} onChange={(e) => update({ ...form, notes: e.target.value })} rows={3} /></label>
      </section>
      {issue && <p className="av-android-birth-error" role="alert">{errors[issue]}</p>}
      <footer className="av-android-birth-actions"><button type="button" onClick={onBack}>{hi ? 'रद्द करें' : 'Cancel'}</button><button type="button" onClick={() => submit(true)}><Plus size={15}/>{hi ? 'नई प्रोफ़ाइल के रूप में' : 'Save as new'}</button><button type="button" onClick={() => submit(false)}><Save size={15}/>{hi ? 'सहेजें' : 'Save'}</button></footer>
    </main>
  );
};
