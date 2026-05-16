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

let out = 'const STATION_DB: Record<string, string> = {\n';
for (const [key, val] of Object.entries(db)) {
   out += `  '${key.replace(/'/g, "\\'")}': '${val}',\n`;
}
out += '};\n';
fs.writeFileSync('db_out.txt', out);
