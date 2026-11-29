function validateV1(p) {
  const exact=(o,keys)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
  const fail=()=>{throw new Error("Invalid or unsupported v1 profile / Nieprawidlowy lub nieobslugiwany profil v1");};
  if(!exact(p,["schemaVersion","device","meteo","aprs","network"])||p.schemaVersion!==1||!["lilygo-t-display-s3","m5paper-v1.1"].includes(p.device))fail();
  if(!exact(p.meteo,["latitude","longitude"])||!Number.isFinite(p.meteo.latitude)||Math.abs(p.meteo.latitude)>90||!Number.isFinite(p.meteo.longitude)||Math.abs(p.meteo.longitude)>180)fail();
  if(!exact(p.aprs,["callsign","radiusKm"])||typeof p.aprs.callsign!=="string"||!/^(?:[A-Z0-9]{1,6}(?:-(?:[0-9]|1[0-5]))?)?$/.test(p.aprs.callsign)||!Number.isInteger(p.aprs.radiusKm)||p.aprs.radiusKm<1||p.aprs.radiusKm>500)fail();
  if(!exact(p.network,["hosts"])||!Array.isArray(p.network.hosts)||p.network.hosts.length>32||p.network.hosts.some(h=>typeof h!=="string"||h.length>253||!h.length||!(/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(h)||/^[a-f0-9:]+$/i.test(h)&&h.includes(":"))))fail();
  return p;
}

export function validateProfile(p){
 const fail=()=>{throw Error("Invalid or unsupported profile / Nieprawidlowy profil");};
 const exact=(o,k)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
 const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 const host=x=>typeof x==="string"&&x.length<=253&&(!x||/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(x)||(/^[a-f0-9:]+$/i.test(x)&&x.includes(":")));
 const callsign=x=>typeof x==="string"&&/^[A-Z0-9]{1,6}(?:-(?:[0-9]|1[0-5]))?$/.test(x);
 if(p?.schemaVersion===1){validateV1(p);return {...p,schemaVersion:2,settings:{meteoMinutes:15,networkSeconds:300,aprsSeconds:300,watch:[],haHost:"",mqttHost:"",mqttPort:1883,radioHost:"",radioPort:4532}};}
 if(!exact(p,["schemaVersion","device","meteo","aprs","network","settings"])||p.schemaVersion!==2)fail();
 const {settings:s,...old}=p;validateV1({...old,schemaVersion:1});
 if(!exact(s,["meteoMinutes","networkSeconds","aprsSeconds","watch","haHost","mqttHost","mqttPort","radioHost","radioPort"])||!integer(s.meteoMinutes,5,1440)||!integer(s.networkSeconds,30,3600)||!integer(s.aprsSeconds,30,3600)||!Array.isArray(s.watch)||s.watch.length>3||!s.watch.every(callsign)||![s.haHost,s.mqttHost,s.radioHost].every(host)||!integer(s.mqttPort,1,65535)||!integer(s.radioPort,1,65535))fail();
 return p;
}
