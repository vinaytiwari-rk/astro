const fs = require('fs');
const path = require('path');

console.log('=== STARTING COMPLETE PL7 EXTRACTION ===');

// --- DECODERS ---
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

  // Try additive shift mode: (b - shift)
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

function decodeTextFile(filePath) {
  if (!fs.existsSync(filePath)) return '';
  const raw = fs.readFileSync(filePath, 'latin1');
  const lines = raw.split(/\r?\n/);
  const out = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const dec = decodeLineSimple(line);
    if (dec && dec.length > 0) {
      out.push(dec);
    }
  }
  return out.join('\n');
}

// 1. EXTRACT 1001 YOGAS FROM Yogas_1.dat
console.log('Extracting 1001 Yogas from Yogas_1.dat...');
const yogasBuf = fs.readFileSync('C:\\GeoVision\\PL7\\Lang1\\Yogas_1.dat');
const totalRecords = Math.floor(yogasBuf.length / 1340);
const allYogas = [];

for (let r = 0; r < totalRecords; r++) {
  const rec = yogasBuf.slice(r * 1340, (r + 1) * 1340);
  
  let nameBuf = rec.slice(1119, 1119 + 60);
  let zeroIdx = nameBuf.indexOf(0);
  let name = (zeroIdx !== -1 ? nameBuf.slice(0, zeroIdx) : nameBuf).toString('latin1').trim();
  
  let ruleBuf = rec.slice(819, 819 + 80);
  let ruleZero = ruleBuf.indexOf(0);
  let ruleCode = (ruleZero !== -1 ? ruleBuf.slice(0, ruleZero) : ruleBuf).toString('latin1').trim();
  
  let condEnd = rec.indexOf(0);
  let fullDesc = rec.slice(0, condEnd).toString('latin1').trim();
  
  let parts = fullDesc.split(/\n\s*\n/);
  let condition = parts[0] ? parts[0].trim().replace(/\r?\n/g, ' ') : '';
  let result = parts.slice(1).join(' ').trim().replace(/\r?\n/g, ' ');
  if (!result && condition.length > 100) {
    let sentenceEnd = condition.indexOf('. ');
    if (sentenceEnd !== -1 && sentenceEnd < condition.length - 10) {
      result = condition.slice(sentenceEnd + 2).trim();
      condition = condition.slice(0, sentenceEnd + 1).trim();
    }
  }

  // Detect classical source citation
  let source = 'Brihat Parashara Hora Shastra';
  const match = condition.match(/\((Saravali|BPHS|Phaladeepika|Jataka Parijata|Hora Sara|Bhava Kutuhalam|Jataka Alankara|Garga Hora)[^)]*\)/i);
  if (match) {
    source = match[0].replace(/[()]/g, '');
  }

  // Category determination
  let category = 'Raja / Dhana Yoga';
  const lname = name.toLowerCase();
  const lcond = condition.toLowerCase();
  if (lname.includes('rajju') || lname.includes('musala') || lname.includes('nala') || lname.includes('ashraya')) category = 'Ashraya Yogas';
  else if (lname.includes('gada') || lname.includes('shakata') || lname.includes('pakshi') || lname.includes('vihaga') || lname.includes('shringataka') || lname.includes('hala') || lname.includes('vajra') || lname.includes('yava') || lname.includes('kamala') || lname.includes('vapi') || lname.includes('yupa') || lname.includes('shara') || lname.includes('shakti') || lname.includes('danda') || lname.includes('nauka') || lname.includes('kuta') || lname.includes('chhatra') || lname.includes('chapa') || lname.includes('ardha') || lname.includes('chakra') || lname.includes('samudra')) category = 'Akriti / Nabhasa Yogas';
  else if (lname.includes('sanyasa') || lname.includes('pravrajya')) category = 'Sanyasa / Pravrajya Yogas';
  else if (lname.includes('daridra') || lname.includes('kemadruma') || lname.includes('arista') || lname.includes('shakata')) category = 'Arishta & Daridra Yogas';
  else if (lname.includes('putra') || lname.includes('santaan') || lname.includes('sahoda') || lname.includes('kanina')) category = 'Putra / Progeny Yogas';
  else if (lname.includes('pancha') || lname.includes('ruchaka') || lname.includes('bhadra') || lname.includes('hamsa') || lname.includes('malavya') || lname.includes('sasa')) category = 'Pancha Mahapurusha Yogas';
  else if (lname.includes('chandra') || lname.includes('sun') || lname.includes('surya') || lname.includes('graha') || lname.includes('mangal') || lname.includes('budh') || lname.includes('guru') || lname.includes('shukr') || lname.includes('shani')) category = 'Planetary Conjunction Yogas';
  else if (lname.includes('bala') || lname.includes('ayur') || lname.includes('jatakacinha') || lname.includes('mark') || lname.includes('head') || lname.includes('ear') || lname.includes('arm')) category = 'Deha / Ayur / Lakshana Yogas';

  allYogas.push({
    id: r + 1,
    name: name || `Parashara Yoga ${r + 1}`,
    category,
    source,
    condition,
    result: result || condition,
    ruleCode
  });
}

console.log(`Extracted ${allYogas.length} Parashara Yogas.`);
fs.writeFileSync('src/data/parashara1001Yogas.json', JSON.stringify(allYogas, null, 2));

// 2. EXTRACT BPHS CHAPTERS
console.log('Extracting BPHS chapters...');
const bphsChapters = [];
const bphsDir = 'C:\\GeoVision\\PL7\\Bphs';
if (fs.existsSync(bphsDir)) {
  const files = fs.readdirSync(bphsDir).filter(f => f.toLowerCase().endsWith('.txt')).sort((a,b) => {
    const numA = parseInt(a.replace(/\D/g, ''), 10) || 0;
    const numB = parseInt(b.replace(/\D/g, ''), 10) || 0;
    return numA - numB;
  });
  
  for (const f of files) {
    const num = parseInt(f.replace(/\D/g, ''), 10) || 0;
    const content = decodeTextFile(path.join(bphsDir, f));
    const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    let title = lines[0] || `Chapter ${num}`;
    if (lines[1] && lines[1].toLowerCase().startsWith('chapter')) {
      title = lines[1];
    }
    bphsChapters.push({
      chapterNumber: num,
      fileName: f,
      title: title.replace(/^[#\s]+/, ''),
      text: content
    });
  }
}
console.log(`Extracted ${bphsChapters.length} BPHS chapters.`);
fs.writeFileSync('src/data/classical_bphs.json', JSON.stringify(bphsChapters, null, 2));

// 3. EXTRACT SARAVALI CHAPTERS
console.log('Extracting Saravali chapters...');
const saraChapters = [];
const saraDir = 'C:\\GeoVision\\PL7\\Sara';
if (fs.existsSync(saraDir)) {
  const files = fs.readdirSync(saraDir).filter(f => f.toLowerCase().endsWith('.txt')).sort((a,b) => {
    const numA = parseInt(a.replace(/\D/g, ''), 10) || 0;
    const numB = parseInt(b.replace(/\D/g, ''), 10) || 0;
    return numA - numB;
  });
  for (const f of files) {
    const num = parseInt(f.replace(/\D/g, ''), 10) || 0;
    const content = decodeTextFile(path.join(saraDir, f));
    const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const title = lines[0] || `Chapter ${num}`;
    saraChapters.push({
      chapterNumber: num,
      fileName: f,
      title: title.replace(/^[#\s]+/, ''),
      text: content
    });
  }
}
console.log(`Extracted ${saraChapters.length} Saravali chapters.`);
fs.writeFileSync('src/data/classical_saravali.json', JSON.stringify(saraChapters, null, 2));

// 4. EXTRACT HORA SARA CHAPTERS
console.log('Extracting Hora Sara chapters...');
const horaChapters = [];
const horaDir = 'C:\\GeoVision\\PL7\\Hora';
if (fs.existsSync(horaDir)) {
  const files = fs.readdirSync(horaDir).filter(f => f.toLowerCase().endsWith('.txt')).sort((a,b) => {
    const numA = parseInt(a.replace(/\D/g, ''), 10) || 0;
    const numB = parseInt(b.replace(/\D/g, ''), 10) || 0;
    return numA - numB;
  });
  for (const f of files) {
    const num = parseInt(f.replace(/\D/g, ''), 10) || 0;
    const content = decodeTextFile(path.join(horaDir, f));
    const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const title = lines.slice(0, 3).join(' - ') || `Chapter ${num}`;
    horaChapters.push({
      chapterNumber: num,
      fileName: f,
      title: title.replace(/^[#\s]+/, ''),
      text: content
    });
  }
}
console.log(`Extracted ${horaChapters.length} Hora Sara chapters.`);
fs.writeFileSync('src/data/classical_horasara.json', JSON.stringify(horaChapters, null, 2));

// 5. EXTRACT GARGA HORA CHAPTERS
console.log('Extracting Garga Hora chapters...');
const gargaChapters = [];
const gargaDir = 'C:\\GeoVision\\PL7\\Garga';
if (fs.existsSync(gargaDir)) {
  const files = fs.readdirSync(gargaDir).filter(f => f.toLowerCase().endsWith('.txt')).sort();
  for (const f of files) {
    const num = parseInt(f.replace(/\D/g, ''), 10) || 0;
    const content = decodeTextFile(path.join(gargaDir, f));
    gargaChapters.push({
      chapterNumber: num,
      fileName: f,
      title: `Garga Hora Chapter ${num || 1}`,
      text: content
    });
  }
}
console.log(`Extracted ${gargaChapters.length} Garga Hora chapters.`);
fs.writeFileSync('src/data/classical_gargahora.json', JSON.stringify(gargaChapters, null, 2));

// 6. EXTRACT CLASSICAL SIGNIFICATIONS (Bhava, Drekkana, Graha, Lagna, Nakshatra, Rashi, etc.)
console.log('Extracting classical significations from Lang1/Description...');
const significations = {};
const descDir = 'C:\\GeoVision\\PL7\\Lang1\\Description';
if (fs.existsSync(descDir)) {
  const categories = fs.readdirSync(descDir).filter(c => fs.statSync(path.join(descDir, c)).isDirectory());
  for (const cat of categories) {
    significations[cat] = {};
    const catPath = path.join(descDir, cat);
    const files = fs.readdirSync(catPath);
    for (const f of files) {
      const filePath = path.join(catPath, f);
      try {
        if (fs.statSync(filePath).isDirectory()) continue;
        const key = f.replace(/\.(html|txt)$/i, '');
        const content = decodeTextFile(filePath);
        significations[cat][key] = content;
      } catch (err) {}
    }
  }
}
console.log(`Extracted significations for ${Object.keys(significations).length} categories.`);
fs.writeFileSync('src/data/classical_significations.json', JSON.stringify(significations, null, 2));

// 7. EXTRACT VARSHAPHALA, COMPATIBILITY, & HELP TEXTS
console.log('Extracting Varshaphala & Compatibility...');
const varshFile = 'C:\\GeoVision\\PL7\\Lang1\\Varsh1.txt';
if (fs.existsSync(varshFile)) {
  const varshDec = decodeTextFile(varshFile);
  fs.writeFileSync('src/data/parashara_varshaphala.json', JSON.stringify({ text: varshDec }, null, 2));
}

const compatFile = 'C:\\GeoVision\\PL7\\Lang1\\COMPAT1.TXT';
if (fs.existsSync(compatFile)) {
  const compatDec = decodeTextFile(compatFile);
  fs.writeFileSync('src/data/parashara_compatibility.json', JSON.stringify({ text: compatDec }, null, 2));
}

console.log('=== COMPLETE PL7 EXTRACTION FINISHED SUCCESSFULLY ===');
