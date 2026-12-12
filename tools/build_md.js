/* Rebuild Make_sense_GPT.md from index.html.   Run: node tools/build_md.js
   1. copies index.html to a temp folder with one line that exposes the rule tables,
   2. dumps them (data.json) and the PURPLISH example's English templates (ex.json),
   3. runs tools/make_md.py to write Make_sense_GPT.md. */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'..'),TMP=fs.mkdtempSync(path.join(os.tmpdir(),'msmd-'));
const EXPORT='try{window.__D={OPT,FIXK,QUALITY,COLOR,CASTS,SHOT,LENS,LENS_G:LENS_G.map(g=>[g[0],LENS.filter(g[1]).map(l=>l[0])]),BODY,APER,ANGLE,ANG_HINT,SUBJ,VCAM,VCAM_G,SHUT,VSHUT,NEG,EDIT_LOCK,NONE_IN,NOPROD_IMG,CHK_IMG,CHK_VID,RAT,IE:IE.map(e=>[e[0],e[1],e[5]]),VE:VE.map(e=>[e[0],e[1],e[2],e[3],e[7]]),REFK,P,KEEP:keepText()}}catch(e){window.__DE=String(e)}\n';
(async()=>{
  const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),at=src.indexOf('const FOLDABLE=');
  if(at<0)throw new Error('anchor "const FOLDABLE=" not found in index.html');
  fs.writeFileSync(path.join(TMP,'index.html'),src.slice(0,at)+EXPORT+src.slice(at));
  const b=await chromium.launch();
  let p=await b.newPage();await p.goto('file://'+path.join(TMP,'index.html'));await p.waitForTimeout(300);
  const d=await p.evaluate(()=>window.__DE?{err:window.__DE}:window.__D);if(d.err)throw new Error(d.err);
  fs.writeFileSync(path.join(TMP,'data.json'),JSON.stringify(d));await p.close();
  p=await b.newPage({viewport:{width:1440,height:1000}});await p.goto('file://'+path.join(ROOT,'index.html'));
  await p.click('#exLoad');await p.waitForTimeout(400);await p.evaluate(()=>document.querySelectorAll('details.sc').forEach(x=>x.open=true));
  const ex={};for(const id of [1,4]){await p.click('details.sc[data-id="'+id+'"] [data-op="gen"]');await p.waitForTimeout(300);
    ex[id]={en:await p.$eval('details.sc[data-id="'+id+'"] textarea[data-f="en"]',t=>t.value)}}
  fs.writeFileSync(path.join(TMP,'ex.json'),JSON.stringify(ex));await b.close();
  console.log(execFileSync('python3',[path.join(__dirname,'make_md.py'),path.join(TMP,'data.json'),path.join(TMP,'ex.json'),path.join(ROOT,'Make_sense_GPT.md')]).toString().trim());
  fs.rmSync(TMP,{recursive:true,force:true});
})().catch(e=>{console.error(e.message);process.exit(1)});
