import https from 'https';
https.get('https://api.tmb.cat/v1/itransit/metro/estacions?app_id=b91c85de&app_key=906ec94b84f81f7549d4cc11ee55216c', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { 
    const parsed = JSON.parse(data);
    const est = [];
    parsed.linies.forEach(l => {
      l.estacions?.forEach(e => {
        est.push({codi: e.codi_estacio, linia: l.nom_linia, desti: e.linies_trajectes?.[0]?.desti_trajecte});
      });
    });
    console.log(JSON.stringify(est, null, 2));
  });
}).on('error', (err) => { console.log("Error: " + err.message); });
