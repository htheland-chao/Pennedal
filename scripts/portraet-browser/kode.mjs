// Fortsættelse af portraet-til-palet.mjs til browseren (10. december 2026). kod: portræt som kort tekst, afkod: tilbage til PNG.
// Koder et 64x64 palet-portræt som tekst: '.' gennemsigtig, ellers tegn for paletindeks. RLE: tegn+antal hvis >2.
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { PALET } from '../palet-farver.mjs';
export const ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/!?$%&*';
export const FARVER = [...PALET];
if (!FARVER.includes('#2a2f48')) FARVER.push('#2a2f48');
const hex = (r,g,b)=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
export function kod(sti){
  const p = PNG.sync.read(fs.readFileSync(sti)); let s='';
  for(let i=0;i<p.data.length;i+=4){
    if(p.data[i+3]===0){s+='.';continue;}
    const k=FARVER.indexOf(hex(p.data[i],p.data[i+1],p.data[i+2])); if(k<0) throw new Error('farve uden for palet '+hex(p.data[i],p.data[i+1],p.data[i+2])+' i '+sti);
    s+=ALF[k];
  }
  return s.replace(/(.)\1{2,}/g,(m,c)=>c+'~'+m.length+'~');
}
export function afkod(t, ud){
  const s=t.replace(/(.)~(\d+)~/g,(m,c,n)=>c.repeat(+n));
  if(s.length!==4096) throw new Error('længde '+s.length);
  const p=new PNG({width:64,height:64});
  for(let i=0;i<4096;i++){ if(s[i]==='.') continue; const n=parseInt(FARVER[ALF.indexOf(s[i])].slice(1),16); p.data.set([(n>>16)&255,(n>>8)&255,n&255,255],i*4);}
  fs.writeFileSync(ud,PNG.sync.write(p));
}
const [cmd,a,b]=process.argv.slice(2);
if(cmd==='kod') console.log(kod(a));
if(cmd==='afkod') afkod(fs.readFileSync(a,'utf8').trim(), b);
if(cmd==='farver') console.log(JSON.stringify(FARVER));
