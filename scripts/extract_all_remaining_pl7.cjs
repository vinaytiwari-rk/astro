const fs = require('fs');
const path = require('path');

console.log('=== EXTRACTING ALL REMAINING PL7 DATA FILES ===');

// --- DECODER ---
function decodeLineSimple(line) {
  if (!line || line.length <= 1) return '';
  let str = line.startsWith('##') ? line.slice(2) : line;
  if (!str || str.length <= 1) return '';
  
  let bestScore = -999999;
  let bestText = '';
  
  // Try reflection mode: (255 + shift + parity - b)
  for (let shift = 0; shift < 223; shift += 2) {
    for (let parity = 0; parity < 2; parity++) {
      let res = '';
      let valid = 0;
      let spaces = 0;
      let invalid = 0;
      for (let i = 0; i < str.length; i++) {
        const b = str.charCodeAt(i);
        if (b < 32 || b > 255) {
          res += String.fromCharCode(b);
          continue;
        }
        let p = (i % 2 === parity) ? 1 : 0;
        let c = (255 + shift + p - b);
        while (c < 32) c += 223;
        while (c > 255) c -= 223;
        if (c === 0x92) c = 0x27; // '
        if (c === 32) spaces++;
        else if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57)) valid += 2;
        else if (c === 60 || c === 62 || c === 47 || c === 34 || c === 61 || c === 44 || c === 46 || c === 39) valid += 2;
        else if (c < 32 || c > 126) invalid += 5;
        res += String.fromCharCode(c);
      }
      const score = spaces * 3 + valid - invalid;
      if (score > bestScore) {
        bestScore = score;
        bestText = res;
      }
    }
  }

  // Try additive shift mode
  for (let k = 1; k <= 25; k++) {
    let res = '';
    let valid = 0;
    let spaces = 0;
    let invalid = 0;
    for (let i = 1; i < line.length; i++) {
      const shift = (i % 2 === 1) ? k : (k - 1);
      const code = line.charCodeAt(i) - shift;
      if (code === 32) spaces++;
      else if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122) || (code >= 48 && code <= 57)) valid += 2;
      else if (code === 44 || code === 46 || code === 39 || code === 34 || code === 45 || code === 58 || code === 59 || code === 40 || code === 41 || code === 63 || code === 33) valid++;
      else if (code < 32 || code > 126) invalid += 5;
      res += String.fromCharCode(code);
    }
    const score = spaces * 3 + valid - invalid;
    if (score > bestScore) {
      bestScore = score;
      bestText = res;
    }
  }

  return bestText.trim();
}

function decodePl7File(filePath) {
  const content = fs.readFileSync(filePath, 'latin1');
  const lines = content.split(/\r?\n/);
  const decoded = [];
  for (const line of lines) {
    if (!line.trim()) {
      decoded.push('');
      continue;
    }
    decoded.push(decodeLineSimple(line));
  }
  return decoded.join('\n');
}

// 1. Extract USER01.TXT to USER16.TXT (User Yogas & Classical Interpretations)
console.log('Extracting USER01 to USER16 from C:\\GeoVision\\PL7\\Useryoga ...');
const userYogaDir = 'C:\\GeoVision\\PL7\\Useryoga';
const userYogaChapters = [];
let totalUserRules = 0;

for (let ch = 1; ch <= 16; ch++) {
  const fileName = `USER${ch < 10 ? '0' + ch : ch}.TXT`;
  const filePath = path.join(userYogaDir, fileName);
  if (!fs.existsSync(filePath)) continue;

  const content = fs.readFileSync(filePath, 'latin1');
  const lines = content.split(/\r?\n/);
  const rules = [];
  let currentRule = null;

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;

    // Check if line contains a rule code enclosed in ~code~
    const match = line.match(/^~([^~]+)~/);
    if (match) {
      if (currentRule) {
        rules.push(currentRule);
      }
      currentRule = {
        code: match[1],
        title: line.replace(/^~[^~]+~\s*/, '').trim(),
        text: ''
      };
    } else if (currentRule) {
      currentRule.text += (currentRule.text ? ' ' : '') + line;
    }
  }
  if (currentRule) {
    rules.push(currentRule);
  }

  totalUserRules += rules.length;
  userYogaChapters.push({
    chapter: ch,
    fileName,
    ruleCount: rules.length,
    rules
  });
}

const userYogaOutPath = path.join(__dirname, '..', 'src', 'data', 'parashara_user_yogas.json');
fs.writeFileSync(userYogaOutPath, JSON.stringify(userYogaChapters, null, 2), 'utf8');
console.log(`Saved ${userYogaChapters.length} chapters (${totalUserRules} rules) to ${userYogaOutPath}`);

// 2. Extract health1.txt (Medical Astrology Interpretations)
const healthPath = 'C:\\GeoVision\\PL7\\Lang1\\health1.txt';
if (fs.existsSync(healthPath)) {
  console.log('Decoding health1.txt ...');
  const decodedHealth = decodePl7File(healthPath);
  const healthOut = path.join(__dirname, '..', 'src', 'data', 'parashara_health.json');
  fs.writeFileSync(healthOut, JSON.stringify({ rawText: decodedHealth }, null, 2), 'utf8');
  console.log(`Saved health interpretations to ${healthOut}`);
}

// 3. Extract Descrip1.txt (Classical Descriptions & Significations)
const descPath = 'C:\\GeoVision\\PL7\\Lang1\\Descrip1.txt';
if (fs.existsSync(descPath)) {
  console.log('Decoding Descrip1.txt ...');
  const decodedDesc = decodePl7File(descPath);
  const descOut = path.join(__dirname, '..', 'src', 'data', 'parashara_descrip1.json');
  fs.writeFileSync(descOut, JSON.stringify({ rawText: decodedDesc }, null, 2), 'utf8');
  console.log(`Saved Descrip1 to ${descOut}`);
}

// 4. Extract newdes1.txt
const newdesPath = 'C:\\GeoVision\\PL7\\Lang1\\newdes1.txt';
if (fs.existsSync(newdesPath)) {
  console.log('Decoding newdes1.txt ...');
  const decodedNewdes = decodePl7File(newdesPath);
  const newdesOut = path.join(__dirname, '..', 'src', 'data', 'parashara_newdes1.json');
  fs.writeFileSync(newdesOut, JSON.stringify({ rawText: decodedNewdes }, null, 2), 'utf8');
  console.log(`Saved newdes1 to ${newdesOut}`);
}

// 5. Extract Ws_lst1.l2 (Worksheet templates list)
const wsListPath = 'C:\\GeoVision\\PL7\\Lang1\\Ws_lst1.l2';
if (fs.existsSync(wsListPath)) {
  console.log('Reading Ws_lst1.l2 ...');
  const raw = fs.readFileSync(wsListPath, 'latin1');
  const worksheets = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map((line, idx) => ({
    id: idx + 1,
    name: line.replace(/^\*/, ''),
    isDefaultStarred: line.startsWith('*')
  }));
  const wsOut = path.join(__dirname, '..', 'src', 'data', 'parashara_worksheets_list.json');
  fs.writeFileSync(wsOut, JSON.stringify(worksheets, null, 2), 'utf8');
  console.log(`Saved ${worksheets.length} worksheet templates to ${wsOut}`);
}

// 6. Extract Model1.txt (Model printing templates)
const modelPath = 'C:\\GeoVision\\PL7\\Lang1\\Model1.txt';
if (fs.existsSync(modelPath)) {
  console.log('Reading Model1.txt ...');
  const raw = fs.readFileSync(modelPath, 'latin1');
  const models = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(line => {
    const parts = line.split('!');
    return {
      category: parts[0] === '1' ? 'Horoscope' : parts[0] === '2' ? 'Compatibility' : 'Varshaphala',
      code: parts[1],
      pages: parseInt(parts[2] || '0', 10)
    };
  });
  const modelOut = path.join(__dirname, '..', 'src', 'data', 'parashara_models.json');
  fs.writeFileSync(modelOut, JSON.stringify(models, null, 2), 'utf8');
  console.log(`Saved ${models.length} model printing configurations to ${modelOut}`);
}

console.log('=== COMPLETE REMAINING PL7 EXTRACTION SUCCESSFUL ===');
