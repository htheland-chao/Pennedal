// Køres i Gemini-fanen (indsæt hele filen med javascript_tool). P.vedhaeft(tekst, navn) sætter portrættet x8 på magenta som fil,
// P.laesS(S) læser svaret, P.konv gør Geminis svar til 64 x 64 i paletten (samme resultat som portraet-til-palet.mjs, tjekket), P.diff giver kun de ændrede pixel.
(()=>{const ALF='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/!?$%&*';const HEX=["#070912","#1b1b24","#222222","#3a2a20","#4f4a57","#5d5243","#5b5663","#716b60","#7a7468","#8a8a8a","#a7aab8","#b9bfcf","#d9d2bd","#f3ead2","#f4efe0","#7a2e1f","#8e3428","#a83b33","#c0392b","#c0503e","#e595a9","#4a2b1b","#4a3426","#6b3f27","#6b4a2b","#7a4e33","#8a5536","#8a5a3a","#8a7656","#a96e48","#a99068","#c98d63","#e67e22","#e0a982","#eec1a0","#f6d7c3","#c4ab7c","#d9b56f","#e5c03a","#f0c45a","#e0c995","#ffe9a8","#24503a","#2a5a40","#2f6448","#356c4d","#3d7a57","#2e8b57","#468a60","#4f9467","#5aa572","#1a1e36","#2a2f48","#203a6b","#28467c","#245c99","#2c6fbb","#4f6fa8","#698fc1","#c9dcf2","#3a3560","#603979","#7b4bb3","#6a6487"];const NP=64;
const lin=v=>{const c=v/255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4};
const lab=(r,g,b)=>{const R=lin(r),G=lin(g),B=lin(b);const l=Math.cbrt(0.4122214708*R+0.5363325363*G+0.0514459929*B),m=Math.cbrt(0.2119034982*R+0.6806995451*G+0.1073969566*B),s=Math.cbrt(0.0883024619*R+0.2817188376*G+0.6299787005*B);return[0.2104542553*l+0.793617785*m-0.0040720468*s,1.9779984951*l-2.428592205*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.808675766*s]};
const F=HEX.map((h,k)=>{const n=parseInt(h.slice(1),16);const rgb=[(n>>16)&255,(n>>8)&255,n&255];return{k,rgb,lab:lab(...rgb)}});const FP=F.slice(0,NP);
const af=(a,b,f)=>(a[0]-b[0])**2+f*((a[1]-b[1])**2+(a[2]-b[2])**2);
const naer=(lb,f)=>{let a=FP[0],b=FP[1];for(const p of FP){if(af(p.lab,lb,f)<af(a.lab,lb,f))[a,b]=[p,a];else if(af(p.lab,lb,f)<af(b.lab,lb,f))b=p;}return a};
const erBag=(r,g,b)=>r>150&&b>150&&g<120&&Math.abs(r-b)<90&&r-g>90;
const pak=s=>s.replace(/(.)\1{2,}/g,(m,c)=>c+'~'+m.length+'~');
const udpak=t=>t.replace(/(.)~(\d+)~/g,(m,c,n)=>c.repeat(+n));
function konv(data,W,H,S=64){const side=Math.min(W,H),kx=Math.floor((W-side)/2),ky=Math.floor((H-side)/2);const cache=new Map();const ud=new Array(S*S).fill(-1);
for(let y=0;y<S;y++)for(let x=0;x<S;x++){const x0=kx+Math.floor(x*side/S),x1=Math.max(x0+1,kx+Math.floor((x+1)*side/S)),y0=ky+Math.floor(y*side/S),y1=Math.max(y0+1,ky+Math.floor((y+1)*side/S));
const st=new Map();let n=0,bag=0;for(let sy=y0;sy<y1;sy++)for(let sx=x0;sx<x1;sx++){const i=(sy*W+sx)*4;const r=data[i],g=data[i+1],b=data[i+2];if(erBag(r,g,b)){bag++;continue}
const nk=(r>>2)*4096+(g>>2)*64+(b>>2);let f=cache.get(nk);if(!f){f=naer(lab(r,g,b),3);cache.set(nk,f)}st.set(f,(st.get(f)??0)+(f.lab[0]<0.36?2.2:1));n++}
if(n===0||bag>n)continue;ud[y*S+x]=[...st].sort((a,b)=>b[1]-a[1])[0][0].k}
const OM=HEX.indexOf('#2a2f48');const al=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&ud[y*S+x]>=0;const ly=(x,y)=>F[ud[y*S+x]].lab[0]>0.4;const om=[];
for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(!al(x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>al(x+dx,y+dy)&&ly(x+dx,y+dy)))om.push(y*S+x);for(const o of om)ud[o]=OM;
return pak(ud.map(k=>k<0?'.':ALF[k]).join(''))}
function stor(t,K=8){const s=udpak(t),S=Math.sqrt(s.length),c=document.createElement('canvas');c.width=c.height=S*K;const g=c.getContext('2d');g.fillStyle='#FF00FF';g.fillRect(0,0,S*K,S*K);for(let i=0;i<S*S;i++){if(s[i]==='.')continue;g.fillStyle=HEX[ALF.indexOf(s[i])];g.fillRect((i%S)*K,Math.floor(i/S)*K,K,K)}return c}
// Sætter et portræt (kort tekst) på som fil i billedfeltet. Gemini skal have vist filfeltet først (Upload og værktøjer).
async function vedhaeft(t,navn,K=8){const b=await new Promise(r=>stor(t,K).toBlob(r,'image/png'));const i=document.querySelector('input[type=file]');if(!i)return 'intet filfelt';const d=new DataTransfer();d.items.add(new File([b],navn+'.png',{type:'image/png'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));return 'ok'}
// Læser det nyeste svarbillede i chatten og gør det til S x S i paletten. S under 64 giver en mindre figur.
async function laesS(S=64,nr=-1){const alle=[...document.querySelectorAll('img')].filter(i=>i.src.startsWith('blob:')&&i.naturalWidth>400);const b=alle.at(nr);if(!b)return 'intet billede';const c=document.createElement('canvas');c.width=b.naturalWidth;c.height=b.naturalHeight;const g=c.getContext('2d');g.drawImage(b,0,0);return S+':'+konv(g.getImageData(0,0,c.width,c.height).data,c.width,c.height,S)}
const P={konv,stor,udpak,vedhaeft,laesS};if(typeof window!=='undefined')window.P=P;if(typeof module!=='undefined')module.exports=P;})();
