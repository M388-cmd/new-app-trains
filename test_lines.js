import https from 'https';
https.get('https://api.tmb.cat/v1/itransit/metro/estacions?app_id=b91c85de&app_key=906ec94b84f81f7549d4cc11ee55216c', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { 
    try {
      const p = JSON.parse(data);
      p.linies.forEach(l => {
         let emptyCount = 0; let filledCount = 0;
         l.estacions.forEach(e => {
            e.linies_trajectes?.forEach(t => {
               if (t.propers_trens && t.propers_trens.length > 0) filledCount++;
               else emptyCount++;
            })
         })
         console.log(`Line ${l.nom_linia} has ${filledCount} trackings, ${emptyCount} empty`);
      })
    } catch(e) { console.error(e); }
  });
}).on('error', (err) => { console.log("Error: " + err.message); });
