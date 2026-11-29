"""Validate generated ESP32 application and partition table; never write flash."""
import argparse, hashlib, json, pathlib, struct
p=argparse.ArgumentParser()
p.add_argument("build",type=pathlib.Path)
p.add_argument("--device",required=True,choices=["lilygo-t-display-s3","m5paper-v1.1"])
p.add_argument("--commit",required=True)
p.add_argument("--output",type=pathlib.Path,required=True)
a=p.parse_args()
table=(a.build/"partitions.bin").read_bytes()
app=(a.build/"firmware.bin").read_bytes()
assert len(table)%32==0 and len(table)<=4096, "Invalid partition table length"
assert len(app)>=24 and app[0]==0xe9, "Invalid ESP image header"
chip=struct.unpack_from("<H",app,12)[0]
assert chip==({"lilygo-t-display-s3":9,"m5paper-v1.1":0}[a.device]), "Wrong ESP image chip"
parts=[]
for i in range(0,len(table),32):
    entry=table[i:i+32]
    magic,typ,sub,offset,size,label,flags=struct.unpack("<HBBII16sI",entry)
    if magic==0xffff: break
    if magic==0xebeb:
        assert hashlib.md5(table[:i]).digest()==entry[16:32], "Partition MD5 mismatch"
        break
    assert magic==0x50aa and size>0 and offset>=0x9000 and offset+size<=16*1024*1024, "Invalid partition"
    assert offset%4096==0 and size%4096==0, "Unaligned partition"
    if typ==0: assert offset%65536==0, "Unaligned application"
    parts.append(dict(type=typ,subtype=sub,offset=offset,size=size,label=label.rstrip(b"\0").decode("ascii"),flags=flags))
assert parts, "No partitions"
ordered=sorted(parts,key=lambda x:x["offset"])
assert all(x["offset"]+x["size"]<=y["offset"] for x,y in zip(ordered,ordered[1:])), "Overlapping partitions"
targets=[x for x in parts if x["type"]==0 and x["offset"]==0x10000]
assert len(targets)==1 and ((len(app)+4095)//4096)*4096<=targets[0]["size"], "App does not fit expected slot"
a.output.mkdir(parents=True,exist_ok=True)
for name in ("firmware.bin","partitions.bin","bootloader.bin"):
    data=(a.build/name).read_bytes()
    assert data, "Empty artifact"
    (a.output/name).write_bytes(data)
meta={"device":a.device,"sourceCommit":a.commit,"buildValidated":True,"hardwareValidated":False,"centralInstallEnabled":False,"appOffset":targets[0]["offset"],"partitions":parts,"sha256":{f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in a.output.glob("*.bin")}}
(a.output/"build-report.json").write_text(json.dumps(meta,indent=2)+"\n")
print(json.dumps(meta,indent=2))
