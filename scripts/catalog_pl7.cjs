const fs = require('fs');
const path = require('path');

function sampleFile(filePath, desc) {
  if (!fs.existsSync(filePath)) {
    console.log(`Not found: ${filePath}`);
    return;
  }
  const raw = fs.readFileSync(filePath, 'latin1');
  console.log(`\n=== Sample: ${desc} (${raw.length} bytes) ===`);
  console.log(raw.slice(0, 300));
}

sampleFile('C:\\GeoVision\\PL7\\Extras1\\pib1000.txt', 'Extras1/pib1000.txt');
sampleFile('C:\\GeoVision\\PL7\\CHAP\\CHAP01.TXT', 'CHAP/CHAP01.TXT');
sampleFile('C:\\GeoVision\\PL7\\Useryoga\\USER01.TXT', 'Useryoga/USER01.TXT');

const dashaeff = fs.readdirSync('C:\\GeoVision\\PL7\\Lang1\\Dashaeff');
console.log('\nDashaeff count:', dashaeff.length, 'sample:', dashaeff.slice(0, 5));
if (dashaeff.length > 0) {
  sampleFile(path.join('C:\\GeoVision\\PL7\\Lang1\\Dashaeff', dashaeff[0]), 'Dashaeff/' + dashaeff[0]);
}

const life = fs.readdirSync('C:\\GeoVision\\PL7\\Lang1\\Life');
console.log('\nLife count:', life.length, 'sample:', life.slice(0, 5));
if (life.length > 0) {
  sampleFile(path.join('C:\\GeoVision\\PL7\\Lang1\\Life', life[0]), 'Life/' + life[0]);
}

const transit = fs.readdirSync('C:\\GeoVision\\PL7\\Lang1\\Transit');
console.log('\nTransit count:', transit.length, 'sample:', transit.slice(0, 5));
if (transit.length > 0) {
  sampleFile(path.join('C:\\GeoVision\\PL7\\Lang1\\Transit', transit[0]), 'Transit/' + transit[0]);
}
