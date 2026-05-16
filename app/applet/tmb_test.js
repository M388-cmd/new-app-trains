const https = require('https');
https.get('https://api.tmb.cat/v1/itransit/metro/estacions?estacions=122,13,411&app_id=b91c85de&app_key=906ec94b84f81f7549d4cc11ee55216c', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { console.log(data); });
}).on('error', (err) => { console.log("Error: " + err.message); });
