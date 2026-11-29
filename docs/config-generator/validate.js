export function validateProfile(p) {
  const exact=(o,keys)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
  const fail=()=>{throw new Error("Invalid or unsupported v1 profile / Nieprawidlowy lub nieobslugiwany profil v1");};
  if(!exact(p,["schemaVersion","device","meteo","aprs","network"])||p.schemaVersion!==1||!["lilygo-t-display-s3","m5paper-v1.1"].includes(p.device))fail();
  if(!exact(p.meteo,["latitude","longitude"])||!Number.isFinite(p.meteo.latitude)||Math.abs(p.meteo.latitude)>90||!Number.isFinite(p.meteo.longitude)||Math.abs(p.meteo.longitude)>180)fail();
  if(!exact(p.aprs,["callsign","radiusKm"])||typeof p.aprs.callsign!=="string"||!/^(?:[A-Z0-9]{1,6}(?:-(?:[0-9]|1[0-5]))?)?$/.test(p.aprs.callsign)||!Number.isInteger(p.aprs.radiusKm)||p.aprs.radiusKm<1||p.aprs.radiusKm>500)fail();
  if(!exact(p.network,["hosts"])||!Array.isArray(p.network.hosts)||p.network.hosts.length>32||p.network.hosts.some(h=>typeof h!=="string"||h.length>253||!h.length||!(/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(h)||/^[a-f0-9:]+$/i.test(h)&&h.includes(":"))))fail();
  return p;
}
