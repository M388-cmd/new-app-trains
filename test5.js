import https from 'https';
https.get('https://api.tmb.cat/v1/transit/linies/metro/estacions?app_id=b91c85de&app_key=906ec94b84f81f7549d4cc11ee55216c', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { 
    const parsed = JSON.parse(data);
    const est = parsed.features.map(f => ({
      id: f.properties.CODI_ESTACIO,
      name: f.properties.NOM_ESTACIO,
      line: f.properties.NOM_LINIA
    }));
    console.log(JSON.stringify(est, null, 2));
  });
}).on('error', (err) => { console.log("Error: " + err.message); });
