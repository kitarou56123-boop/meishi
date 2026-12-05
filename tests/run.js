// 振り分けのテスト：node tests/run.js （名刺の読み取り結果の見本で parseCard と郵便番号の表を試す）
const {run}=require("./h.js");
(async()=>{ let all=0,bad=0; for(const f of ["cases1","cases2","cases3"]) for(const [d,rows,exp] of require("./"+f+".js")){ all++; const P=await run(rows);
  const e=Object.entries(exp).filter(([k,v])=>(P.card[k]||"")!==v).map(([k,v])=>`  ${k}: 「${P.card[k]}」 ← 期待「${v}」`); if(e.length){ bad++; console.log("✗ "+d+"\n"+e.join("\n")); } }
  console.log(`${all-bad}/${all} OK`); process.exit(bad?1:0); })();
