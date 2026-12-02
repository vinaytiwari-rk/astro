import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BackupRestoreModal } from '../../components/BackupRestoreModal';
import { DEFAULT_SETTINGS } from '../../data/cities';
import { LanguageProvider } from '../../i18n/LanguageContext';
import {
  applyBackupRestore,
  BACKUP_SCHEMA_VERSION,
  collectLocalBackup,
  validateAndPreviewBackup,
} from '../backupRestore';
import type { BirthInput } from '../../astro/types';

const SAMPLE_PROFILE_A: BirthInput = {
  id: 'profile-a',
  name: 'Profile Alpha',
  gender: 'male',
  date: '1991-08-18',
  time: '09:15:00',
  city: 'New Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

const SAMPLE_PROFILE_B: BirthInput = {
  ...SAMPLE_PROFILE_A,
  id: 'profile-b',
  name: 'Profile Beta',
  date: '1994-03-10',
  time: '08:15:00',
};

describe('Backup & Restore Center (Part H)', () => {
  it('exports valid versioned payload and rejects malformed or invalid backups', () => {
    const payload = collectLocalBackup({
      profiles: [SAMPLE_PROFILE_A, SAMPLE_PROFILE_B],
      activeProfileId: SAMPLE_PROFILE_B.id,
      settings: DEFAULT_SETTINGS,
      theme: 'light',
      language: 'hi',
    });
    expect(payload.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(payload.profiles.length).toBe(2);

    const badJson = validateAndPreviewBackup('{not-json', [SAMPLE_PROFILE_A]);
    expect(badJson.valid).toBe(false);

    const wrongSchema = validateAndPreviewBackup(JSON.stringify({ schemaVersion: '99', profiles: [] }), []);
    expect(wrongSchema.valid).toBe(false);

    const validPreview = validateAndPreviewBackup(JSON.stringify(payload), [SAMPLE_PROFILE_A]);
    expect(validPreview.valid).toBe(true);
    expect(validPreview.profileCount).toBe(2);
    expect(validPreview.existingDuplicateCount).toBe(1);
  });

  it('applies conflict strategies cleanly (skip, rename duplicates, and replace)', () => {
    const payload = collectLocalBackup({
      profiles: [SAMPLE_PROFILE_A, SAMPLE_PROFILE_B],
      activeProfileId: SAMPLE_PROFILE_B.id,
      settings: DEFAULT_SETTINGS,
      theme: 'dark',
      language: 'en',
    });

    const skipped = applyBackupRestore(payload, [SAMPLE_PROFILE_A], 'merge_skip_existing');
    expect(skipped.importedCount).toBe(1);
    expect(skipped.nextProfiles.map((p) => p.id)).toContain('profile-b');
    expect(skipped.nextProfiles.length).toBe(2);

    const renamed = applyBackupRestore(payload, [SAMPLE_PROFILE_A], 'merge_rename_duplicates');
    expect(renamed.nextProfiles.length).toBe(3);
    expect(renamed.nextProfiles.some((p) => p.name.includes('(Restored)'))).toBe(true);

    const replaced = applyBackupRestore(payload, [SAMPLE_PROFILE_A, { ...SAMPLE_PROFILE_B, id: 'extra' }], 'replace_all');
    expect(replaced.nextProfiles.length).toBe(2);
    expect(replaced.nextTheme).toBe('dark');
  });

  it('renders BackupRestoreModal in English and Hindi cleanly', () => {
    const noop = () => {};
    const enHtml = renderToStaticMarkup(
      <LanguageProvider lang="en" setLang={noop}>
        <BackupRestoreModal
          open
          onClose={noop}
          profiles={[SAMPLE_PROFILE_A]}
          activeProfileId={SAMPLE_PROFILE_A.id}
          settings={DEFAULT_SETTINGS}
          theme="light"
          onRestoreComplete={noop}
        />
      </LanguageProvider>
    );
    expect(enHtml).toContain('Backup &amp; Restore Center');
    expect(enHtml).toContain('Local Device Storage Only');

    const hiHtml = renderToStaticMarkup(
      <LanguageProvider lang="hi" setLang={noop}>
        <BackupRestoreModal
          open
          onClose={noop}
          profiles={[SAMPLE_PROFILE_A]}
          activeProfileId={SAMPLE_PROFILE_A.id}
          settings={DEFAULT_SETTINGS}
          theme="light"
          onRestoreComplete={noop}
        />
      </LanguageProvider>
    );
    expect(hiHtml).toContain('बैकअप एवं रिस्टोर केंद्र');
  });
});
