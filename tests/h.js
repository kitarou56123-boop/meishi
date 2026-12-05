const fs=require("fs");
const s=fs.readFileSync(__dirname+"/../index.html","utf8");
const cut=(a,b)=>{const i=s.indexOf(a), j=s.indexOf(b,i); if(i<0||j<0) throw new Error("cut "+a); return s.slice(i,j);};
const zipSrc=cut("/* ---------- ver.1.16：郵便番号から住所","/* ver.1.17：保存した名刺から覚える");
const parseSrc=cut("const PHONE_RE=","</script>");
const getData=async f=>fs.readFileSync(__dirname+"/../"+f);
eval(parseSrc.replace(/^const /gm,"var ").replace(/^let /gm,"var ")+"\n"+zipSrc.replace(/^let /gm,"var ").replace(/^const /gm,"var "));
module.exports={run:async rows=>{ const R=rows.map(r=>typeof r==="string"?{t:r,sz:20,p:0.95}:{t:r[0],sz:r[1],p:r[2]??0.95}); const P=parseCard(R); await fixAddrByZip(P.card,P.warn); return P; }};
