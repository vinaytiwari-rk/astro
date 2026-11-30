const fs = require('fs');
const path = require('path');

// Decode text file helper from extract_all_pl7.cjs
function decodeLineSimple(line) {
  if (!line || line.length <= 1) return '';
  let str = line.startsWith('##') ? line.slice(2) : line;
  if (!str || str.length <= 1) return '';
  let bestScore = -999999;
  let bestText = '';
  for (let shift = 0; shift < 223; shift += 2) {
    for (let parity = 0; parity < 2; parity++) {
      let res = '';
      let valid = 0, spaces = 0, invalid = 0;
      for (let i = 0; i < str.length; i++) {
        const b = str.charCodeAt(i);
        if (b < 32 || b > 255) { res += String.fromCharCode(b); continue; }
        let p = (i % 2 === parity) ? 1 : 0;
        let c = (255 + shift + p - b);
        while (c < 32) c += 223;
        while (c > 255) c -= 223;
        if (c === 0x92) c = 0x27;
        if (c === 32) spaces++;
        else if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57)) valid += 2;
        else if (c === 60 || c === 62 || c === 47 || c === 34 || c === 61 || c === 44 || c === 46 || c === 39) valid += 2;
        else if (c < 32 || c > 126) invalid += 5;
        res += String.fromCharCode(c);
      }
      const score = spaces * 3 + valid - invalid;
      if (score > bestScore) { bestScore = score; bestText = res; }
    }
  }
  return bestText.trim();
}

function decodeTextFile(filePath) {
  if (!fs.existsSync(filePath)) return '';
  const raw = fs.readFileSync(filePath, 'latin1');
  return raw.split(/\r?\n/).map(decodeLineSimple).filter(l => l.length > 0).join('\n');
}

// Extract Dashaeff
console.log('Extracting Dasha effects...');
const dashaeffDir = 'C:\\GeoVision\\PL7\\Lang1\\Dashaeff';
const dashaEffects = {};
if (fs.existsSync(dashaeffDir)) {
  const files = fs.readdirSync(dashaeffDir);
  for (const f of files) {
    const key = f.replace(/\.[^.]+$/, '');
    dashaEffects[key] = decodeTextFile(path.join(dashaeffDir, f));
  }
}
fs.writeFileSync('src/data/parashara_dashaeff.json', JSON.stringify(dashaEffects, null, 2));

// Extract Transit
console.log('Extracting Transits...');
const transitFile = 'C:\\GeoVision\\PL7\\Lang1\\Transit\\Transit01.xml1';
if (fs.existsSync(transitFile)) {
  const transDec = decodeTextFile(transitFile);
  fs.writeFileSync('src/data/parashara_transits.json', JSON.stringify({ text: transDec }, null, 2));
}

console.log('Done extracting Dashaeff & Transits!');
