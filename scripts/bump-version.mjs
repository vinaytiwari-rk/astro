#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const [, , nextVersion, nextBuildRaw, ...noteParts] = process.argv;
if (!nextVersion || !nextBuildRaw || Number.isNaN(Number(nextBuildRaw))) {
  console.error('Usage: node scripts/bump-version.mjs <version> <buildCode> [releaseNote]');
  process.exit(1);
}

const buildCode = Number(nextBuildRaw);
const releaseNote = noteParts.join(' ').trim() || `AV Astro Vibe v${nextVersion} improvements & fixes`;
const root = process.cwd();

// 1. Update package.json
const pkgPath = path.join(root, 'package.json');
const pkgJson = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkgJson.version = nextVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkgJson, null, 2) + '\n', 'utf8');

// 2. Update src/version.ts
const versionTsPath = path.join(root, 'src', 'version.ts');
fs.writeFileSync(
  versionTsPath,
  `export const APP_VERSION = '${nextVersion}';\nexport const APP_BUILD_CODE = ${buildCode};\nexport const APP_MANIFEST_URL = 'https://astrovibeav.vercel.app/app-version.json';\n`,
  'utf8'
);

// 3. Update public/app-version.json
const manifestPath = path.join(root, 'public', 'app-version.json');
const existingManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
existingManifest.version = nextVersion;
existingManifest.buildCode = buildCode;
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
existingManifest.releasedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
existingManifest.title = `AV Astro Vibe v${nextVersion}`;
existingManifest.notes = [releaseNote, ...(existingManifest.notes || []).slice(0, 3)];
existingManifest.apkUrl = `https://github.com/vinaytiwari-rk/astro/releases/download/v${nextVersion}/av-astro-vibe.apk`;
existingManifest.releasePageUrl = `https://github.com/vinaytiwari-rk/astro/releases/tag/v${nextVersion}`;
fs.writeFileSync(manifestPath, JSON.stringify(existingManifest, null, 2) + '\n', 'utf8');

// 4. Update android/gradle.properties version properties
const gradlePropsPath = path.join(root, 'android', 'gradle.properties');
let gradleProps = fs.readFileSync(gradlePropsPath, 'utf8');
if (/^AV_VERSION_CODE=/m.test(gradleProps)) {
  gradleProps = gradleProps.replace(/^AV_VERSION_CODE=.*$/m, `AV_VERSION_CODE=${buildCode}`);
} else {
  gradleProps += `\nAV_VERSION_CODE=${buildCode}\n`;
}
if (/^AV_VERSION_NAME=/m.test(gradleProps)) {
  gradleProps = gradleProps.replace(/^AV_VERSION_NAME=.*$/m, `AV_VERSION_NAME=${nextVersion}`);
} else {
  gradleProps += `AV_VERSION_NAME=${nextVersion}\n`;
}
fs.writeFileSync(gradlePropsPath, gradleProps, 'utf8');

console.log(`Bumped version to v${nextVersion} (buildCode=${buildCode}) across package.json, src/version.ts, public/app-version.json, and android/gradle.properties.`);
