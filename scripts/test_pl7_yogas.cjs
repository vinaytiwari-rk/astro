const fs = require('fs');

function decodePL7LineExact(line) {
  if (!line || line.length <= 1) return '';
  let str = line.startsWith('##') ? line.slice(2) : line;
  if (!str) return '';
  
  let bestScore = -999999;
  let bestText = '';
  
  // Try shifts from 0 to 223
  // And try both parity alignments (i % 2 === 0 vs i % 2 === 1)
  for (let shift = 0; shift < 223; shift++) {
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
  return bestText;
}

const f = 'C:\\GeoVision\\PL7\\Lang1\\Description\\Bhava\\House 10_Names.html';
const raw = fs.readFileSync(f, 'latin1');
const hLines = raw.split(/\r?\n/).filter(l => l.length > 3);
console.log('Decoded House 10_Names.html:');
hLines.forEach(l => console.log(decodePL7LineExact(l)));
