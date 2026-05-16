import fs from 'fs';
const data = JSON.parse(fs.readFileSync('out2.txt', 'utf8'));
const linies = new Set();
data.forEach(d => linies.add(d.linia));
console.log(Array.from(linies));
