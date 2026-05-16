import fs from 'fs';
const dbOut = fs.readFileSync('db_out.txt', 'utf8');
let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(/const STATION_DB: Record<string, string> = {[\s\S]*?};\n/, dbOut);
fs.writeFileSync('src/App.tsx', app);
