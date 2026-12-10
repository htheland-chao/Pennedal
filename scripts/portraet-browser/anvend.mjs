// node anvend.mjs navn type diff [ymin ymax]  -> public/portraetter/navn-type.png + /tmp/portraet-navn-type-se.png
import fs from 'node:fs'; import {execSync} from 'node:child_process';
import { PNG } from 'pngjs';
import { FARVER, ALF } from './kode.mjs';
const [navn,type,diff,ymin='0',ymax='63']=process.argv.slice(2);
const R=new URL('../../public/portraetter/', import.meta.url).pathname;
const fast=PNG.sync.read(fs.readFileSync(R+navn+'.png'));
const ret=PNG.sync.read(fs.readFileSync(R+navn+'.png'));
let n=0;
for(const d of diff.split(',').filter(Boolean)){const i=parseInt(d.slice(0,-1));const c=d.slice(-1);const y=Math.floor(i/64);if(y<+ymin||y>+ymax)continue;n++;
 if(c==='.'){ret.data[i*4+3]=0;continue;} const h=parseInt(FARVER[ALF.indexOf(c)].slice(1),16); ret.data.set([(h>>16)&255,(h>>8)&255,h&255,255],i*4);}
const rs=`/tmp/portraet-${navn}-${type}-rettet.png`; fs.writeFileSync(rs,PNG.sync.write(ret));
const ud=R+`${navn}-${type}.png`;
console.log(n+' pixel i udsnit; '+execSync(`node scripts/portraet-flet.mjs ${R+navn}.png ${rs} ${ud}`).toString().trim());
// sammenligning: neutral | resultat, x6 på pergament
const u=PNG.sync.read(fs.readFileSync(ud)); const S=6, W=64*S*2+S*4, H=64*S;
const se=new PNG({width:W,height:H});
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4;se.data.set([0xf3,0xea,0xd2,255],o);
 const k=x<64*S?0:(x>=64*S+S*4?1:-1); if(k<0)continue; const sx=Math.floor((x-k*(64*S+S*4))/S), sy=Math.floor(y/S); const src=k?u:fast; const i=(sy*64+sx)*4; if(src.data[i+3]) se.data.set(src.data.subarray(i,i+3),o);}
fs.writeFileSync(`/tmp/portraet-${navn}-${type}-se.png`,PNG.sync.write(se));
