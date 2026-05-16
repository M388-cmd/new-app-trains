import fs from 'fs';
const data = JSON.parse(fs.readFileSync('out2.txt', 'utf8'));
const l1 = data.filter(d => d.linia === 'L1');
const l10n = data.filter(d => d.linia === 'L10N');
console.log("L10N:", l10n.map(s => s.codi).sort((a,b)=>a-b));
console.log("L1:", l1.map(s => s.codi).sort((a,b)=>a-b));
