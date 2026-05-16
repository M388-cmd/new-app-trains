import https from 'https';
https.get('https://api.tmb.cat/v1/itransit/metro/estacions?app_id=b91c85de&app_key=906ec94b84f81f7549d4cc11ee55216c', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { 
    try {
      const p = JSON.parse(data);
      let count = 0;
      p.linies.forEach(l => {
        l.estacions?.forEach(e => {
          e.linies_trajectes?.forEach(t => {
             if (t.propers_trens && t.propers_trens.length > 0) {
               if (t.nom_linia.includes('L9') || t.nom_linia.includes('L10') || e.codi_estacio === 112 || e.codi_estacio === 111) {
                 console.log(`Line ${t.nom_linia} stat ${e.codi_estacio} has ${t.propers_trens.length}`);
               }
             }
          })
        })
      });
    } catch(e) { console.error(e); }
  });
}).on('error', (err) => { console.log("Error: " + err.message); });
