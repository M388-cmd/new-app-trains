async function test() {
  const url = `https://api.tmb.cat/v1/itransit/metro/estacions?estacions=122,13,411&app_id=b91c85de&app_key=906ec94b84f81f7549d4cc11ee55216c`;
  const res = await fetch(url);
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
}
test();
