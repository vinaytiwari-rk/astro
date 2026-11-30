import React from 'react';
import { ArrowLeft, Check, Edit3, Plus, UserRound, Users } from 'lucide-react';
import type { BirthInput } from '../../astro/types';
import { useLanguage } from '../../i18n/LanguageContext';

interface AndroidProfilesScreenProps {
  profiles: BirthInput[];
  activeInput: BirthInput;
  onSelectProfile: (id: string) => void;
  onOpenEditor: () => void;
  onNewProfile: () => void;
  onBack: () => void;
}

export const AndroidProfilesScreen: React.FC<AndroidProfilesScreenProps> = ({ profiles, activeInput, onSelectProfile, onOpenEditor, onNewProfile, onBack }) => {
  const { lang } = useLanguage();
  const hi = lang === 'hi';
  return (
    <main className="av-android-profiles">
      <header className="av-android-profiles-header">
        <button type="button" onClick={onBack} aria-label={hi ? 'वापस' : 'Back'}><ArrowLeft size={19} /></button>
        <div><span>{hi ? 'जातक प्रबंधन' : 'NATIVE MANAGEMENT'}</span><h1>{hi ? 'जन्म प्रोफ़ाइल' : 'Birth Profiles'}</h1></div>
        <span className="av-android-profiles-icon"><Users size={21} /></span>
      </header>
      <section className="av-android-profiles-summary">
        <UserRound size={18} />
        <div><strong>{profiles.length} {hi ? 'प्रोफ़ाइल' : profiles.length === 1 ? 'profile' : 'profiles'}</strong><small>{hi ? 'इस डिवाइस पर सुरक्षित जन्म विवरण' : 'Birth details saved on this device'}</small></div>
        <button type="button" onClick={onNewProfile}><Plus size={16} />{hi ? 'नया' : 'New'}</button>
      </section>
      <section className="av-android-profiles-list">
        {profiles.map((profile) => {
          const active = profile.id === activeInput.id;
          return <article key={profile.id} className={`av-android-profile-card ${active ? 'is-active' : ''}`}>
            <div className="av-android-profile-avatar"><UserRound size={18} /></div>
            <div className="av-android-profile-details"><strong>{profile.name || (hi ? 'जातक' : 'Native')}</strong><span>{profile.date} · {profile.time}</span><span>{profile.city}{profile.country ? ', ' + profile.country : ''}</span></div>
            <div className="av-android-profile-actions">
              {active ? <span className="av-android-profile-active"><Check size={13} />{hi ? 'सक्रिय' : 'Active'}</span> : <button type="button" onClick={() => { onSelectProfile(profile.id); onBack(); }}>{hi ? 'चुनें' : 'Select'}</button>}
              {active && <button type="button" aria-label={hi ? 'संपादित करें' : 'Edit'} onClick={onOpenEditor}><Edit3 size={15} /></button>}
            </div>
          </article>;
        })}
      </section>
      <p className="av-android-profiles-note">{hi ? 'किसी प्रोफ़ाइल को चुनने से उसी जातक की कुंडली और फलादेश खुलेंगे।' : 'Selecting a profile loads that native’s chart and predictions.'}</p>
    </main>
  );
};
