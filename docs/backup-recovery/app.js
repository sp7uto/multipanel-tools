const $=id=>document.getElementById(id);
const SIZE=16*1024*1024, CHUNK=256*1024;
const devices={"m5paper-v1.1":/^ESP32-D0WDQ6-V3\b/,"lilygo-t-display-s3":/^ESP32-S3\b/};
const base="https://raw.githubusercontent.com/sp7uto/multipanel-tools/web-installer-assets/firmware/m5paper-v1.1/";
const expectedCommit="2d5d365d45ee532c9c35b0f453b72fd5fc94aa6b";
const check=(x,msg)=>{if(!x)throw Error(msg)};
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");
const status=s=>$("status").textContent=s;
const progress=n=>$("progress").value=n;
let busy=false,backup=null,image=null;
function controls(){
 const usb=!!navigator.serial;
 for(const id of ["device","baud","file1","file2","confirm"])$(id).disabled=busy;
 $("backup").disabled=busy||!usb;
 for(const id of ["save1","save2","report"])$(id).disabled=busy||!backup;
 $("install").disabled=true; // Block first-install until repeated-read failure is resolved.
}
function download(data,name,type="application/octet-stream"){const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}
async function fetchOk(url){const r=await fetch(url,{cache:"no-store"});check(r.ok,"HTTP "+r.status);return r;}
async function loadImage(){
 try{
 const m=await(await fetchOk(base+"build-report.json")).json();
 check(m.device==="m5paper-v1.1"&&m.sourceCommit===expectedCommit&&m.buildValidated===true&&m.fullInstallOffset===0,"Full install report pending");
 const b=new Uint8Array(await(await fetchOk(base+"full-install.bin")).arrayBuffer());
 check(b.length===m.fullInstallBytes&&b.length>0x10000&&b.length<=SIZE&&b[0x1000]===0xe9&&b[0x10000]===0xe9,"Invalid image layout");
 check(await sha(b)===m.sha256["full-install.bin"],"Image SHA-256 mismatch");
 image={data:b,hash:m.sha256["full-install.bin"]};$("imageStatus").textContent="Full install image verified: "+image.hash;
 }catch(e){$("imageStatus").textContent="Installation blocked: "+e.message;}finally{controls();}
}
async function readRange(loader,start,length,label){
 const bytes=new Uint8Array(length);
 for(let off=0;off<length;off+=CHUNK){
 const n=Math.min(CHUNK,length-off);
 status(label+" "+Math.floor(off*100/length)+"%");progress(off*100/length);
 const part=await loader.readFlash(start+off,n);
 check(part instanceof Uint8Array&&part.length===n,"Incomplete flash read at "+(start+off));
 bytes.set(part,off);
 }
 progress(100);return bytes;
}
async function withDevice(action){
 if(busy)return;busy=true;controls();progress(0);let transport,port,loader;
 const device=$("device").value,baud=115200;
 let connectTimer;
 try{
 port=await navigator.serial.requestPort();
 const {ESPLoader,Transport}=await import("https://unpkg.com/esptool-js@0.7.0/bundle.js");
 transport=new Transport(port,true);const log=$("log");
 loader=new ESPLoader({transport,baudrate:baud,terminal:{clean:()=>log.textContent="",writeLine:s=>log.textContent+=s+"\n",write:s=>log.textContent+=s}});
 status("CONNECT: 115200 — synchronizacja i stub RAM");
 connectTimer=setTimeout(()=>{status("CONNECT: brak odpowiedzi po 45 s. Zamknij kartę, odłącz USB i spróbuj ponownie. Zapis flash nie został rozpoczęty.");},45000);
 const chip=String(await loader.main());
 clearTimeout(connectTimer);
 check(devices[device].test(chip),"Wrong chip: "+chip);
 log.textContent+="\nCHIP_OK="+chip+"\n";
 status("FLASH_ID: odczyt pojemności");
 const id=await loader.readFlashId();
 check(Number.isInteger(id)&&((id>>>16)&255)===0x18,"Expected 16 MiB JEDEC capacity, got 0x"+Number(id).toString(16));
 log.textContent+="FLASH_ID=0x"+id.toString(16)+"\nFLASH_SIZE=16777216\n";
 status("READ_TEST: 4096 bytes at 0x8000");
 const test=await loader.readFlash(0x8000,4096);
 check(test instanceof Uint8Array&&test.length===4096,"Partition read test failed");
 log.textContent+="READ_TEST_OK=1\n";
 await action(loader,device,chip);
 }catch(e){status("STOP / Przerwano: "+e.message);$("log").textContent+="\nSTOP: "+e.message+"\n";}
 finally{clearTimeout(connectTimer);if(transport)try{await transport.disconnect()}catch(e){}else if(port?.readable)try{await port.close()}catch(e){}busy=false;controls();}
}
$("backup").onclick=()=>withDevice(async(loader,device,chip)=>{
 backup=null;const b1=await readRange(loader,0,SIZE,"Backup 1/2"),b2=await readRange(loader,0,SIZE,"Backup 2/2");
 const h1=await sha(b1),h2=await sha(b2);check(h1===h2,"Two reads differ; no verified backup");
 backup={b1,b2,meta:{device,chip,bytes:SIZE,sha256:h1,reads:2,date:new Date().toISOString()}};
 $("log").textContent+="\nBACKUP_OK=1\nBYTES="+SIZE+"\nSHA256="+h1+"\n";
 status("BACKUP_OK — save both BIN files before installation");progress(100);
 await loader.after("hard_reset");
});
for(const n of [1,2])$("save"+n).onclick=()=>{if(backup)download(backup["b"+n],backup.meta.device+"-factory-"+n+".bin")};
$("report").onclick=()=>{if(backup)download(JSON.stringify(backup.meta,null,2)+"\n",backup.meta.device+"-backup-report.json","application/json")};
$("install").onclick=()=>{status("First install temporarily blocked — validate native backups first.");};
async function suspendedInstall(loader,device){
 check(device==="m5paper-v1.1"&&image&&$("confirm").checked,"Installation not permitted");
 const a=$("file1").files[0],b=$("file2").files[0];check(a?.size===SIZE&&b?.size===SIZE,"Two saved 16 MiB BIN files required");
 const h1=await sha(await a.arrayBuffer()),h2=await sha(await b.arrayBuffer());check(h1===h2,"Backup hashes differ");
 const word0=await loader.readReg(0x3ff5a000),word6=await loader.readReg(0x3ff5a018);
 check(Number.isInteger(word0)&&Number.isInteger(word6),"Cannot read security eFuses");
 check(((word0>>>20)&0x7f)===0&&(word6&0x30)===0,"Flash encryption counter or secure boot set; blocked");
 const current=await readRange(loader,0,SIZE,"Verifying live flash against saved backups");
 check(await sha(current)===h1,"Live flash differs from backups; make new backups");
 check(current[0x1000]===0xe9,"Factory bootloader header not recognized");
 check(confirm("M5Paper v1.1: two saved backups match LIVE flash. Full erase will remove factory firmware and configuration. Install experimental MultiPanel now?"),"Cancelled before write");
 status("WRITING — DO NOT DISCONNECT USB");progress(0);
 await loader.writeFlash({fileArray:[{data:image.data,address:0}],flashMode:"keep",flashFreq:"keep",flashSize:"16MB",eraseAll:true,compress:true,reportProgress:(_,w,t)=>{status("Writing "+Math.round(w*100/t)+"%");progress(w*100/t);}});
 const rb=await readRange(loader,0,image.data.length,"Verifying installed image");
 check(await sha(rb)===image.hash,"Installed image readback mismatch; use recovery procedure");
 status("INSTALL_OK — image readback SHA-256 verified");$("log").textContent+="\nINSTALL_OK=1\nSHA256="+image.hash+"\n";
 await loader.after("hard_reset");
}
$("device").onchange=()=>{backup=null;controls()};for(const id of ["file1","file2","confirm"])$(id).onchange=controls;
controls();loadImage();
