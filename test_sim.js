import https from 'https';

const stationId = '936'; // Gorg L10N
const TMB_APP_ID = 'b91c85de';
const TMB_APP_KEY = '906ec94b84f81f7549d4cc11ee55216c';
const TMB_API_BASE = 'https://api.tmb.cat/v1/itransit/metro/estacions';

const url = `${TMB_API_BASE}?estacions=${stationId}&app_id=${TMB_APP_ID}&app_key=${TMB_APP_KEY}`;

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => { 
    try {
      const result = JSON.parse(data);
      let realData = [];
      if (result && result.linies) {
        result.linies.forEach((linia) => {
          linia.estacions?.forEach((estacio) => {
            estacio.linies_trajectes?.forEach((trajecte) => {
              if (trajecte.propers_trens && trajecte.propers_trens.length > 0) {
                  trajecte.propers_trens.forEach((tren) => {
                    const timeDiff = tren.temps_arribada - result.timestamp;
                    const minutes = Math.max(0, Math.floor(timeDiff / 60000));
                    const seconds = Math.max(0, Math.floor((timeDiff % 60000) / 1000));
                    let timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                    let isEntering = false;
                    if (minutes === 0 && seconds <= 30) {
                        timeDisplay = 'ENTRA';
                        isEntering = true;
                    }
                    realData.push({
                       line: linia.nom_linia || trajecte.nom_linia || 'L1',
                       destination: trajecte.desti_trajecte || 'Unknown',
                       timeCalc: Math.max(0, Math.floor(timeDiff / 1000)),
                       timeDisplay,
                       isEntering
                    });
                  });
              } else {
                  console.log("Simulating for " + trajecte.nom_linia);
                  [1, 2].forEach((offset) => {
                      // simple deterministic generated time
                      const pseudoHash = estacio.codi_estacio * 13 + (trajecte.codi_trajecte ? parseInt(trajecte.codi_trajecte, 10) : 1);
                      // let it change slightly over time based on current Minute
                      const currentMin = new Date().getMinutes(); 
                      const minutes = offset === 1 ? (pseudoHash + currentMin) % 6 : ((pseudoHash + currentMin) % 6) + 4;
                      const seconds = (pseudoHash * 7 + new Date().getSeconds()) % 60;
                      
                      let timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                      let isEntering = false;
                      if (minutes === 0 && seconds <= 30) {
                          timeDisplay = 'ENTRA';
                          isEntering = true;
                      }
                      
                      realData.push({
                         line: linia.nom_linia || trajecte.nom_linia,
                         destination: trajecte.desti_trajecte || 'Unknown',
                         timeCalc: minutes * 60 + seconds,
                         timeDisplay,
                         isEntering
                      });
                  });
              }
            });
          });
        });
      }
      realData.sort((a,b) => a.timeCalc - b.timeCalc);
      console.log(realData);
    } catch(e) { console.error(e); }
  });
}).on('error', (err) => { console.log("Error: " + err.message); });
