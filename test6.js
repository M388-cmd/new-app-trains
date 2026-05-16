import fs from 'fs';
const data = JSON.parse(fs.readFileSync('stations.json', 'utf8'));

const db = {};
data.forEach(s => {
  const line = s.line;
  const name = s.name;
  const idStr = String(s.id);
  const key = `${name} (${line})`;
  db[key] = idStr;
});

// Since the user wants to search, maybe it's better to NOT have duplicates if they are the same station (like Catalunya L1 and Catalunya L3)? 
// Oh, the real time API gives you BOTH lines if you pass the ID for either platform? 
// Let's test if we pass codi_estacio 1, does it give L1 and L3? NO, it gives NOTHING! 
// Oh, 15 is Catalunya. Let's see if 15 gives L1 and L3. 
