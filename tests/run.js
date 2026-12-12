/* Make sense regression suite.  Run: node tests/run.js   (needs Playwright + Chromium)
   Every past bug has a test here (see VERIFY.md).  Exit code 1 if any test fails. */
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const URL='file://'+path.resolve(__dirname,'..','index.html');
const SRC=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
const JS=[...SRC.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');

/* fake Higgsfield connector: records calls, finishes jobs on the 2nd poll, results live on a remote host */
const HF_MOCK=()=>{window.__calls=[];let polls=0;
  const mcp={listTools:async()=>({servers:[{server:"Higgsfield",authStatus:"connected",tools:[{name:"generate_image"}]}]}),
   callTool:async(s,tool,input)=>{window.__calls.push([tool,JSON.parse(JSON.stringify(input))]);
     if(tool==="media_upload")return {payload:{media_id:"11111111-2222-3333-4444-555555555555",upload_url:"https://upload.example.com/put"}};
     if(tool==="media_confirm")return {payload:{ok:true}};
     if(tool==="media_import_url")return {payload:{media_id:"aaaaaaaa-2222-3333-4444-555555555555"}};
     if(tool==="estimate_image_cost")return {payload:{cost:{credits:2,credits_exact:2}}};
     if(tool==="estimate_video_cost")return {payload:{cost:{credits:8.75,credits_exact:8.75}}};
     if(tool==="generate_image"||tool==="generate_video")return {payload:{jobs:[{job_id:(tool==="generate_image"?"99999999":"88888888")+"-2222-3333-4444-555555555555",status:"queued"}]}};
     if(tool==="jobs_wait"){polls++;return {payload:polls%2?{all_terminal:false,jobs:[{index:0,status:"in_progress"}]}:{all_terminal:true,jobs:[{index:0,status:"completed",result:{url:"https://cdn.example.com/out."+(input.jobs[0].job_id.startsWith("9")?"png":"mp4")}}]}}}
     throw {code:"bad_request"}}};
  window.claude={use:async n=>n==="mcp"?mcp:null};
  const of=window.fetch;window.fetch=async(u,o)=>{if(String(u).startsWith("https://upload.example.com"))return new Response("",{status:200});if(/^https?:/.test(String(u)))throw new TypeError("blocked by CSP");return of(u,o)};
  /* the artifact frame blocks these: fail loudly if the page calls them */
  window.confirm=window.alert=window.prompt=()=>{throw new Error("blocked dialog API used")}};
const NO_DIALOGS=()=>{window.confirm=window.alert=window.prompt=()=>{throw new Error("blocked dialog API used")}};

const addSlot=async(p,k)=>{p.once('filechooser',()=>{});await p.click('#rBoard [data-radd="'+k+'"]');await p.waitForTimeout(80)};
const T=[];const test=(name,fn,opt={})=>T.push({name,fn,opt});
const ok=(c,m)=>{if(!c)throw new Error(m)};
const CL_MOCK=()=>{window.__sample=[];window.__saved=[];
  const smp=async(input,opts={})=>{window.__sample.push({input,n:(opts.images||[]).length});if(/REFERENCE VIDEO/.test(input))return {text:JSON.stringify({summary_ko:"따뜻한 욕실에서 병을 클로즈업으로 보여 주는 릴스",shots:[{kind:"img",shot:"xmacro",angle:"front",move:"lock",subj:"prod",ko:"병 표면의 물방울 매크로"},{kind:"vid",shot:"cu",angle:"low",move:"push",subj:"hand",ko:"손이 병을 집어 드는 장면"},{kind:"img",shot:"mwide",angle:"top",move:"lock",subj:"prod",ko:"세면대 위 제품 플랫레이"},{kind:"img",shot:"cu",angle:"hero",move:"bogus",subj:"prod",ko:"로고가 보이는 마무리 컷"}],genre:"warm bathroom product photography",bg:"Warm cream tiled bathroom background.",light:"Soft window light from the left.",aes:"",pace:"",tone:"",stages:[{step:"고정값",can:"now",note_ko:"공간과 빛이 분명해요"},{step:"씬 구성",can:"now",note_ko:"4컷 구성을 그대로 쓸 수 있어요"},{step:"편집 리듬",can:"need",note_ko:"음악 비트 확인 필요"}],need_ko:["손 모델 사진"]})};
    if(/EDITING STYLE/.test(input))return {text:JSON.stringify({summary_ko:"비트에 맞춘 빠른 하드컷",pace_ko:"첫 컷 1초 뒤 점점 빨라짐",transitions_ko:"하드컷 위주, 3번째에서 줌 펀치인",captions_ko:"하단 중앙 흰 굵은 자막, 컷마다 교체",color_ko:"따뜻하고 대비 낮음",speed_ko:"",motion_ko:"줌 펀치인 1회",steps_ko:["시퀀스 30fps로 만들기","마커를 비트에 찍기","컷을 마커에 맞추기"]})};
    if(/Plan the shot list/.test(input))return {text:JSON.stringify({scenes:[{kind:"img",ko:"병에 맺힌 이슬 매크로",shot:"xmacro",angle:"front",use:2,top:"이슬이 깨어난다",copy:"",sound:"물방울 소리",props:"분무기"},{kind:"img",ko:"이끼 둔덕 위의 병",shot:"BOGUS",angle:"front",use:0.6,top:"",copy:""},{kind:"img",ko:"이끼 둔덕 위의 병, 같은 구도",shot:"cu",angle:"front",use:0.6},{kind:"vid",ko:"이끼 사이로 빛이 번진다",cam:"push",use:6,from:9},{kind:"img",ko:"뿌리만 클로즈업",shot:"mwide",angle:"low",use:0.8}]})};return {text:'Sure: {"summary_ko":"따뜻한 앰버 빛의 이끼 정원","genre":"high-end botanical perfume photography","bg":"Background is a mossy forest floor with roots and soft earth.","light":"Lighting is warm low-angle amber sunlight from camera left with soft shadows.","aes":"","pace":"","tone":"Warm, intimate luxury commercial aesthetic.","conflicts_ko":["무드는 따뜻한데 공간 사진은 차가운 흰 조명이에요"]}',truncated:false}};
  smp.limits=async()=>({images:true});
  const dl={save:async r=>{const d=r.data instanceof Blob?Array.from(new Uint8Array(await r.data.arrayBuffer())):r.data;window.__saved.push({filename:r.filename,data:d});return {status:"saved"}}};
  window.claude={use:async n=>n==="sample"?smp:n==="downloads"?dl:null};
  window.confirm=window.alert=window.prompt=()=>{throw new Error("blocked dialog API used")}};
const ART=()=>{window.claude={use:async()=>null};window.confirm=window.alert=window.prompt=()=>{throw new Error("blocked dialog API used")}};
async function page(b,{w=1440,h=1000,hf=false,cl=false,art=false}={}){const p=await b.newPage({viewport:{width:w,height:h}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.addInitScript(cl?CL_MOCK:hf?HF_MOCK:art?ART:NO_DIALOGS);await p.goto(URL);await p.waitForTimeout(hf?1200:500);return p}
const openScenes=p=>p.evaluate(()=>document.querySelectorAll('details.sc').forEach(d=>d.open=true));
const unfold=async(p,id)=>{if(await p.$eval('#'+id,e=>e.classList.contains('folded')))await p.click('#'+id+' [data-fold]')};
const sc=(id,sel)=>'details.sc[data-id="'+id+'"] '+sel;
async function gen(p,id){await openScenes(p);await p.click(sc(id,'[data-op="gen"]'));await p.waitForTimeout(250);return p.$eval(sc(id,'textarea[data-f="en"]'),t=>t.value)}
const sumText=(p,id)=>p.$eval(sc(id,'summary'),x=>x.innerText);
const okDlg=async p=>{if(await p.$eval('#askDlg',d=>d.open))await p.click('#askOk');await p.waitForTimeout(200)};

/* ---------- static checks ---------- */
test('S1 정적: confirm/alert/prompt 사용 안 함 (프레임에서 차단됨)',async()=>{ok(!/\b(window\.)?(confirm|alert|prompt)\s*\(/.test(JS.replace(/\/\*[\s\S]*?\*\//g,'')),'blocked dialog API in source')});
test('S2 정적: 외부 주소를 img/video src로 직접 쓰지 않음 (CSP)',async()=>{ok(!/<(img|video)[^>]+src="https?:/i.test(SRC),'remote src in markup')});
test('S3 정적: 스크립트 문법',async()=>{new Function(JS)});

/* ---------- page checks ---------- */
test('P1 부팅 오류 없음 · 가로 넘침 없음 (PC·모바일)',async b=>{for(const [w,h] of [[1440,1000],[390,844]]){const p=await page(b,{w,h});const sw=await p.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,'overflow '+w+'→'+sw);ok(!p.errs.length,p.errs.join());await p.close()}});
test('P2 기본값: 직접 입력 · 모두 접힘 · 씬 닫힘 · 타이틀 닫힘',async b=>{const p=await page(b);
  ok((await p.$$eval('select[data-fix]',x=>x.map(s=>s.value))).every(v=>v==='custom'),'fixed not custom');
  for(const id of ['s1','s2','sC','s4','s5'])ok(await p.$eval('#'+id,e=>e.classList.contains('folded')),id+' not folded');
  ok(!(await p.$$eval('details.sc',d=>d.some(x=>x.open))),'scene open');ok(!(await p.$eval('#msTitle',d=>d.open)),'title open');ok(!(await p.$('.mst-tl')),'timeline cards removed');await p.close()});
test('P3 예시 → 초기화: 스틸·제품·씬 모두 비움',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);
  await openScenes(p);await p.setInputFiles('input[data-still="1"]',path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(600);
  await p.click('#pj_new');await okDlg(p);
  ok(await p.$$eval('details.sc',d=>d.length)===1,'scenes not reset');ok(!(await p.$$eval('.stillbox img',x=>x.length)),'still remains');
  ok((await p.$eval('#r2',x=>x.textContent)).includes('미입력'),'product remains');await p.close()});
test('P3c 프로젝트 목록에서 "저장 안 된 작업" 선택 → 전체 초기화',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);
  await p.selectOption('#pj_sel','');await okDlg(p);await p.waitForTimeout(200);
  ok(await p.$$eval('details.sc',d=>d.length)===1,'scenes kept after choosing unsaved work');ok((await p.$eval('#r2',x=>x.textContent)).includes('미입력'),'product kept');await p.close()});
test('P3d 새 버전으로 다시 열림(hot restore): 깨끗한 예시 상태는 복원하지 않음',async b=>{
  /* 1) capture the state the platform would snapshot after loading the example */
  const p=await b.newPage();await p.addInitScript(()=>{window.__snap=null;window.claude={use:async()=>null,hot:{snapshot:f=>{window.__snap=f},ready:cb=>cb({})}}});await p.goto(URL);await p.waitForTimeout(500);
  await p.click('#exLoad');await p.waitForTimeout(300);const snap=await p.evaluate(()=>JSON.parse(JSON.stringify(window.__snap())));await p.close();
  /* 2) reopen with that snapshot, as after a republish */
  const q=await b.newPage();await q.addInitScript(d=>{window.claude={use:async()=>null,hot:{snapshot:()=>{},ready:cb=>cb(d)}}},snap);await q.goto(URL);await q.waitForTimeout(500);
  ok(await q.$$eval('details.sc',d=>d.length)===1,'example state restored on reopen ('+await q.$$eval('details.sc',d=>d.length)+' scenes)');await q.close()});
test('P3b 초기화: 카메라 패키지도 비움',async b=>{const p=await page(b);await unfold(p,'s1');await p.click('#pkgOpen');await p.click('#camDlg [data-ck="body"][data-cv="arri"]');await p.click('#camX');
  await p.click('#pj_new');await okDlg(p);ok((await p.$eval('#pkgBox',x=>x.textContent)).includes('카메라 Auto'),'package remains');await p.close()});
test('P4 접기/펼치기는 저장 안 된 변경으로 잡지 않음',async b=>{const p=await page(b);await unfold(p,'s1');await unfold(p,'s2');ok(!(await p.$eval('#pj_msg',x=>x.textContent)).includes('저장 안 된'),'dirty by fold');await p.click('#exLoad');await p.waitForTimeout(200);ok(!(await p.$eval('#askDlg',d=>d.open)),'asked on clean page');await p.close()});
test('P5 제품 없음 → 프롬프트에 product 없음 · 제품 없음 문장',async b=>{const p=await page(b);await openScenes(p);await p.fill(sc(1,'textarea[data-f="ko"]'),'빈 대리석 테이블');
  await unfold(p,'s1');await p.selectOption('select[data-fix="bg"]','marble');const en=await gen(p,1);
  ok(en.includes('No product, bottle'),'no-product sentence missing');const rest=en.replace(/No product[^.]*\./,'');ok(!/\bproducts?\b/i.test(rest),'product word leaked: '+rest.match(/.{30}product.{20}/i));
  ok(!(await sumText(p,1)).includes("'product'"),'lint false positive');await p.close()});
test('P6 배경·조명 레퍼런스 → 참조 줄 + 고정 문장',async b=>{const p=await page(b);await unfold(p,'s1');
  await p.setInputFiles('input[data-refin="bg"]',path.resolve(__dirname,'..','first','s2.jpg'));await p.setInputFiles('input[data-refin="light"]',path.resolve(__dirname,'..','first','s3.jpg'));await p.waitForTimeout(400);
  await openScenes(p);await p.fill(sc(1,'textarea[data-f="ko"]'),'테스트');const en=await gen(p,1);
  ok(/image 1 is the background reference.*image 2 is the lighting reference/s.test(en),'ref line order');ok(en.includes('attached background reference image')&&en.includes('attached lighting reference image'),'ref sentences');
  ok(!(await sumText(p,1)).includes('배경을'),'todo still asks bg');await p.close()});
test('P7 렌즈 린트: 아나모픽+9:16, 렌즈 고유 조리개 충돌',async b=>{const p=await page(b);await openScenes(p);
  await p.selectOption(sc(1,'select[data-f="lens"]'),'an40');ok((await sumText(p,1)).includes('아나모픽'),'anamorphic warn missing');
  await p.selectOption(sc(1,'select[data-f="lens"]'),'lw24');await openScenes(p);await p.click(sc(1,'[data-op="studio"]'));await p.click('#camDlg [data-ck="ap"][data-cv="f14"]');await p.click('#camX');
  ok((await sumText(p,1)).includes('렌즈 고유 조리개'),'aperture conflict warn missing');
  await p.click(sc(1,'[data-op="studio"]'));await p.click('#camDlg [data-ck="lens"][data-cv="m65"]');await p.click('#camX');ok(!(await sumText(p,1)).includes('렌즈 고유'),'false positive on generic lens');await p.close()});
test('P8 카메라 패키지: 새 씬 상속 · 이탈 경고 · 일괄 적용',async b=>{const p=await page(b);await unfold(p,'s1');await p.click('#pkgOpen');
  await p.click('#camDlg [data-ck="body"][data-cv="arri"]');await p.click('#camDlg [data-ck="lens"][data-cv="ck32"]');await p.click('#camX');
  ok((await sumText(p,1)).includes('패키지와'),'drift warn missing on old scene');await p.click('#pkgApply');await okDlg(p);ok(!(await sumText(p,1)).includes('패키지와'),'apply failed');
  await openScenes(p);await p.click('#addImg').catch(()=>{});await p.waitForTimeout(200);
  const n=await p.$$eval('details.sc',d=>d.length);if(n>1){await openScenes(p);ok(await p.$eval(sc(n,'select[data-f="lens"]'),s=>s.value)==='ck32','new scene did not inherit lens')}
  await p.close()});
test('P9 영상: 시작 프레임 룩 이어받기 · 빠른 움직임 금지어 조정 · 충돌 경고',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);
  await openScenes(p);await p.click(sc(1,'[data-op="studio"]'));await p.click('#camDlg [data-ck="body"][data-cv="arri"]');await p.click('#camX');
  await openScenes(p);await p.click(sc(4,'[data-op="studio"]'));await p.click('#camDlg [data-ck="cam"][data-cv="snap"]');await p.click('#camX');
  const en=await gen(p,4);ok(en.includes('ARRI Alexa 35'),'look not inherited');ok(!en.includes('camera zoom')&&!en.includes('fast movement'),'negatives not adjusted');ok(en.includes('snap zoom'),'movement missing');
  ok((await sumText(p,4)).includes('충돌'),'pace conflict warn missing');await p.close()});
test('P10 Higgsfield(가짜): 파라미터 · 외부 이미지 미표시 · 안내 문구',async b=>{const p=await page(b,{hf:true});await p.click('#exLoad');await p.waitForTimeout(300);
  await unfold(p,'s2');await p.setInputFiles('#hfProdFile',path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(500);
  await openScenes(p);await p.fill(sc(1,'textarea[data-f="en"]'),'A close-up studio photograph of the attached product.');await p.click(sc(1,'[data-op="hfgen"]'));for(let i=0;i<3;i++)await okDlg(p);await p.waitForTimeout(1500);
  const gi=(await p.evaluate(()=>window.__calls)).find(c=>c[0]==='generate_image');ok(gi&&gi[1].params.medias&&gi[1].params.medias[0].role==='image_references','image params');
  ok(!(await p.$$eval('img,video',x=>x.filter(e=>/^https?:/.test(e.getAttribute('src')||'')).length)),'remote img/video rendered (blocked by CSP)');
  ok((await p.$eval('#hr1',e=>e.textContent)).includes('원본 열기'),'no guide');ok(!p.errs.length,p.errs.join());await p.close()});
test('A1 앵글 카드: 카메라 위치 + 찍히는 화면 · 정면=파란 면만 · 3/4=파란 면+옆면 · 후면=파란 면 없음 · 글래스',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);await openScenes(p);
  await p.click(sc(1,'[data-op="studio"]'));await p.click('#camDlg [data-tab="angle"]');
  const card=v=>p.$eval('#camDlg [data-ck="angle"][data-cv="'+v+'"]',e=>({cam:e.querySelectorAll('.agc').length,front:e.querySelectorAll('.agxf').length,side:e.querySelectorAll('.agxs').length,frame:e.querySelectorAll('.ags').length,hint:(e.querySelector('small')||{}).textContent||''}));
  const n=await p.$$eval('#camDlg [data-ck="angle"]',x=>x.filter(e=>e.querySelector('svg.agsvg .agc')&&e.querySelector('.ags')).length);ok(n===16,'every angle card has camera + frame: '+n);
  const f=await card('front'),q=await card('tq'),k=await card('back');
  ok(f.front===1&&f.side===0,'front shows only the front face');ok(q.front===1&&q.side===1,'3/4 shows front + side');ok(k.front===0,'back hides the front face');ok(f.hint==='정면에서 똑바로','hint');
  ok(await p.$('#camMain .aglg'),'legend');
  ok(/blur/.test(await p.$eval('#camDlg',e=>getComputedStyle(e).backdropFilter)),'glass dialog');
  ok(!p.errs.length,p.errs.join());await p.close()});
test('SH1 셔터: 이미지=셔터 스피드 열 → 영문·요약 반영 · 영상=셔터 앵글 → 영문 반영 · 패키지엔 없음 · Reset으로 Auto',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);await openScenes(p);
  await p.click(sc(1,'[data-op="studio"]'));ok((await p.$$('#camDlg [data-ck="sh"]')).length===6,'6 shutter cards');
  await p.click('#camDlg [data-ck="sh"][data-cv="s8000"]');ok((await p.$eval('#camFoot',e=>e.textContent)).includes('1/8000 s shutter'),'foot');await p.click('#camX');
  ok((await p.$eval(sc(1,'[data-op="studio"] small'),e=>e.textContent)).includes('셔터 1/8000'),'summary');
  ok((await gen(p,1)).includes('1/8000 s shutter'),'image prompt has shutter');
  await p.click(sc(4,'[data-op="studio"]'));ok((await p.$$('#camDlg [data-ck="sa"]')).length===5,'5 shutter-angle cards');
  await p.click('#camDlg [data-ck="sa"][data-cv="a360"]');ok((await p.$eval('#camFoot',e=>e.textContent)).includes('360-degree shutter'),'video foot');
  await p.click('#camX');ok((await gen(p,4)).includes('360-degree shutter'),'video prompt has shutter angle');await p.click(sc(4,'[data-op="studio"]'));
  await p.click('#camReset');ok(!(await p.$eval('#camFoot',e=>e.textContent)).includes('shutter'),'reset video');await p.click('#camX');
  await unfold(p,'s1');await p.click('#pkgOpen');ok(!(await p.$('#camDlg [data-ck="sh"]')),'no shutter in package');await p.click('#camX');
  ok(!p.errs.length,p.errs.join());await p.close()});
test('F1 단계 접기: 칸(머리) 눌러 펼치고 다시 눌러 접기 · 버튼은 +/− 기호(라벨 펼치기/접기) · 입력칸 클릭은 접지 않음',async b=>{const p=await page(b);
  const st=()=>p.$eval('#s1',e=>[e.classList.contains('folded'),e.querySelector('[data-fold]').getAttribute('aria-label'),e.querySelector('[data-fold]').textContent]);
  let v=await st();ok(v[0]&&v[1]==='펼치기'&&v[2]==='','folded start: '+v);
  await p.click('#s1>header h2');v=await st();ok(!v[0]&&v[1]==='접기','header opens: '+v);
  await p.click('#s1 select');ok(!(await st())[0],'select click keeps it open');
  await p.click('#s1>header h2');ok((await st())[0],'header closes again');
  await p.click('#s1 [data-fold]');ok(!(await st())[0],'button opens');await p.click('#s1 [data-fold]');ok((await st())[0],'button closes');
  ok(!p.errs.length,p.errs.join());await p.close()});
test('W1 웹 버전(키 각자): AI 연결 상자 · 복사 모드 GPT용 복사 · OpenAI 키로 영문 생성(고정 문장 검사) · 잘못된 키 안내 · 키 기억 끄면 저장 안 함',async b=>{const p=await page(b);
  ok(await p.$eval('#aiBox',e=>!e.hidden&&e.open),'aiBox not shown/open');ok(await p.$eval('#ai_prov',e=>e.value)==='none','default not none');ok(await p.$eval('#aiNone',e=>!e.hidden),'no-key help hidden');ok(await p.$eval('#ai_key',e=>e.closest('label').hidden),'key field shown in copy mode');
  ok(await p.$eval('#xSend',e=>e.hidden),'Claude send visible on web');
  await p.click('#exLoad');await p.waitForTimeout(300);
  const g=await p.evaluate(()=>gptText());ok(/한글 장면 설명만/.test(g)&&/\[장면 · 영어로 바꿔 주세요\]/.test(g)&&(g.match(/^== /gm)||[]).length===await p.$$eval('details.sc',x=>x.length),'gpt text');
  const reqs=[];await p.route('https://api.openai.com/**',async r=>{reqs.push({h:r.request().headers(),b:r.request().postDataJSON()});await r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({choices:[{message:{content:'```\nExtreme macro shot of the bottle with dew drops.\n```'}}]})})});
  await p.selectOption('#ai_prov','openai');await p.fill('#ai_key','sk-test-123');await p.dispatchEvent('#ai_key','change');
  ok(await p.$eval('#aiState',e=>/OpenAI \(GPT\) 연결됨/.test(e.textContent)),'state not connected');
  ok(await p.$eval('#aiBox',e=>e.classList.contains('key')&&!e.classList.contains('on')),'dot should be amber before a call works');
  const id=await p.$eval('details.sc',d=>d.dataset.id);const en=await gen(p,id);
  ok(reqs.length===1&&reqs[0].h.authorization==='Bearer sk-test-123'&&reqs[0].b.model==='gpt-5-mini','request '+JSON.stringify(reqs[0]&&reqs[0].b.model));
  ok(/^(image 1 is|Extreme macro)/.test(en)&&!/```/.test(en),'fences/text '+en.slice(0,60));
  const L=await p.evaluate(i=>lockedOf(i),id);ok(L.every(x=>en.includes(x)),'locked missing');
  ok(await p.$eval('#aiBox',e=>e.classList.contains('on')),'dot not green after a working call');
  /* no API credit: OpenAI 429 insufficient_quota → say "charge credits", not "too many requests"; dot back to amber */
  await p.unroute('https://api.openai.com/**');await p.route('https://api.openai.com/**',r=>r.fulfill({status:429,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"error":{"message":"You exceeded your current quota, please check your plan and billing details.","type":"insufficient_quota","code":"insufficient_quota"}}'}));
  await p.click('#ai_test');await p.waitForTimeout(300);{const m=await p.$eval('#ai_msg',e=>e.textContent);ok(/크레딧/.test(m)&&/Billing/.test(m),'no credit msg '+m)}
  ok(await p.$eval('#aiBox',e=>!e.classList.contains('on')),'dot still green after no-credit');
  /* real OpenAI: chat errors come WITHOUT a CORS header (browser sees a network failure); the model list has one */
  const oa=async(models)=>{await p.unroute('https://api.openai.com/**');await p.route('https://api.openai.com/**',r=>/\/v1\/models/.test(r.request().url())?r.fulfill({status:models,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'}):r.abort('failed'));await p.click('#ai_test');await p.waitForTimeout(400);return p.$eval('#ai_msg',e=>e.textContent)};
  ok(/키가 맞지 않거나/.test(await oa(401)),'bad key msg');{const m=await oa(200);ok(/Billing/.test(m),'billing msg '+m)};ok(/모델을 찾을 수 없어요/.test(await oa(404)),'model msg');
  await p.fill('#ai_key','sk-테스트');await p.dispatchEvent('#ai_key','change');await p.click('#ai_test');await p.waitForTimeout(200);ok(/한글·공백/.test(await p.$eval('#ai_msg',e=>e.textContent)),'key chars msg');
  await p.fill('#ai_key','sk-test-123');await p.dispatchEvent('#ai_key','change');
  ok(JSON.parse(await p.evaluate(()=>localStorage.getItem('makesense_ai'))).key==='','key saved without remember');
  await p.check('#ai_remember');ok(JSON.parse(await p.evaluate(()=>localStorage.getItem('makesense_ai'))).key==='sk-test-123','key not remembered');
  ok(!p.errs.length,p.errs.join());await p.close()});
test('LF 내 컴퓨터 저장: 폴더(크롬) · .zip(그 외) · 사진까지 저장 → 다시 열면 장면·스틸 그대로',async b=>{
  /* folder: in-memory stand-in for the browser's directory handles */
  const FS=()=>{const mk=(name)=>{const d={kind:'directory',name,kids:{},
      getDirectoryHandle:async(n,o={})=>{if(!d.kids[n]){if(!o.create)throw new DOMException('x','NotFoundError');d.kids[n]=mk(n)}return d.kids[n]},
      getFileHandle:async(n,o={})=>{if(!d.kids[n]){if(!o.create)throw new DOMException('x','NotFoundError');const f={kind:'file',name:n,blob:new Blob([]),createWritable:async()=>{const parts=[];return {write:async x=>parts.push(x),close:async()=>{f.blob=new Blob(parts)}}},getFile:async()=>new File([f.blob],n)};d.kids[n]=f}return d.kids[n]}};return d};
    window.__root=mk('내 작업');window.__pick=()=>window.__root;window.showDirectoryPicker=async()=>window.__pick()};
  const p=await page(b);await p.addInitScript(FS);await p.reload();await p.waitForTimeout(500);
  await p.click('#exLoad');await p.waitForTimeout(300);await openScenes(p);await p.setInputFiles('input[data-still="1"]',path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(600);
  const ko=await p.$eval('details.sc textarea[data-f="ko"]',t=>t.value);await p.fill('#pj_name','봄 캠페인');
  await p.click('#lfSave');await p.waitForTimeout(800);ok(/저장했어요.*사진 [1-9]\d*장/.test(await p.$eval('#pj_msg',e=>e.textContent)),'folder save msg '+await p.$eval('#pj_msg',e=>e.textContent));
  const saved=await p.evaluate(async()=>{const d=window.__root.kids['봄 캠페인'];return {json:!!d.kids['makesense.json'],img:Object.keys(d.kids.images.kids).length}});ok(saved.json&&saved.img>=1,'folder files '+JSON.stringify(saved));
  await p.click('#pj_new');await okDlg(p);await p.evaluate(()=>window.__pick=()=>window.__root.kids['봄 캠페인']);
  await p.click('#lfOpen');await p.waitForTimeout(800);await openScenes(p);
  ok(await p.$eval('details.sc textarea[data-f="ko"]',t=>t.value)===ko,'scene text not restored');ok(await p.$eval('#pj_name',e=>e.value)==='봄 캠페인','name');
  ok(await p.evaluate(()=>[...document.images].some(i=>i.src.startsWith('blob:')&&i.naturalWidth>0)),'still not restored');
  /* zip: browsers without folder access */
  const q=await b.newPage({viewport:{width:1200,height:900},acceptDownloads:true});q.errs=[];q.on('pageerror',e=>q.errs.push(e.message));await q.addInitScript(()=>{delete window.showDirectoryPicker;window.showDirectoryPicker=undefined});await q.goto(URL);await q.waitForTimeout(500);
  ok(/\.zip/.test(await q.$eval('#lfSave',e=>e.textContent)),'zip label');
  await q.click('#exLoad');await q.waitForTimeout(300);await openScenes(q);await q.setInputFiles('input[data-still="1"]',path.resolve(__dirname,'..','first','s1.jpg'));await q.waitForTimeout(600);
  const [dl]=await Promise.all([q.waitForEvent('download'),q.click('#lfSave')]);const zp=path.resolve(__dirname,'out','lf_test.zip');await dl.saveAs(zp);
  await q.click('#pj_new');await okDlg(q);await q.setInputFiles('#lfZip',zp);await q.waitForTimeout(800);await openScenes(q);
  ok(await q.$eval('details.sc textarea[data-f="ko"]',t=>t.value)===ko,'zip scene text');ok(await q.evaluate(()=>[...document.images].some(i=>i.src.startsWith('blob:')&&i.naturalWidth>0)),'zip still');
  ok(!p.errs.length&&!q.errs.length,p.errs.concat(q.errs).join());await p.close();await q.close()});
test('CLI Higgsfield CLI 복사: 셸 문법 OK · 프롬프트가 한 글자도 안 바뀌고 전달(따옴표 포함) · 모델·비율·길이',async b=>{const p=await page(b,{cl:true});await p.click('#exLoad');await p.waitForTimeout(300);
  await openScenes(p);const ids=await p.$$eval('details.sc',d=>d.map(x=>x.dataset.id));for(const id of ids.slice(0,3)){await p.click(sc(id,'[data-op="gen"]'));await p.waitForTimeout(150)}
  const id0=ids[0];await p.fill(sc(id0,'textarea[data-f="en"]'),"It's a \"quiet\" shot; $HOME `x` \\ done");await p.dispatchEvent(sc(id0,'textarea[data-f="en"]'),'input');
  const txt=await p.evaluate(()=>cliText());const ens=await p.$$eval('details.sc textarea[data-f="en"]',t=>t.map(x=>x.value));
  const fs2=require('fs'),cp=require('child_process'),dir=path.resolve(__dirname,'out');fs2.writeFileSync(dir+'/cli.sh',txt);
  cp.execSync('sh -n '+dir+'/cli.sh');
  const out=cp.execSync('sh -c \'higgsfield(){ printf "%s\\036" "$@"; printf "\\035"; }; . '+dir+'/cli.sh\'').toString();
  const calls=out.split('\x1d').filter(Boolean).map(c=>c.split('\x1e').filter(Boolean));
  const made=ens.filter(Boolean);ok(calls.length===made.length,'calls '+calls.length+' vs '+made.length);
  calls.forEach((c,i)=>{ok(c[0]==='generate'&&c[1]==='create','cmd');const pi=c.indexOf('--prompt');ok(c[pi+1]===made[i],'prompt changed at '+i+': '+c[pi+1].slice(0,60));ok(c.includes('--aspect_ratio')&&c.includes('--wait'),'flags')});
  ok(!p.errs.length,p.errs.join());await p.close()});
test('C1 첫 결과물 캡션: 영상 왼쪽 끝에서 시작 · 한 줄(1440·1100)',async b=>{for(const w of [1440,1100]){const p=await page(b,{w});await p.evaluate(()=>document.getElementById('msTitle').open=true);await p.waitForTimeout(200);
  const r=await p.evaluate(()=>{const c=document.querySelector('.mst-cap'),v=document.querySelector('.mst-v');return [Math.round(c.getBoundingClientRect().left-v.getBoundingClientRect().left),c.scrollWidth>c.clientWidth,c.getClientRects().length,parseFloat(getComputedStyle(c).lineHeight)*1.5>c.clientHeight]});
  ok(r[0]===0,w+' caption starts at video edge: '+r[0]);ok(!r[1],w+' not cut');ok(r[3],w+' one line');await p.close()}});
test('P11 카메라 스튜디오 탭: 이미지=Setup·Angle, 영상=Movement, 패키지=Setup',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);await openScenes(p);
  const tabs=()=>p.$$eval('#camDlg [data-tab]',x=>x.filter(b=>!b.hidden).map(b=>b.dataset.tab).join());
  await p.click(sc(1,'[data-op="studio"]'));ok(await tabs()==='setup,angle','img tabs');await p.click('#camX');
  await p.click(sc(4,'[data-op="studio"]'));ok(await tabs()==='move','vid tabs');await p.click('#camX');
  await unfold(p,'s1');await p.click('#pkgOpen');ok(await tabs()==='setup','pkg tabs');await p.close()});

test('A1 아카이브: HF 생성→테이크, Attach→같은 테이크에 연결, 두 번째 Attach→새 테이크',async b=>{const p=await page(b,{hf:true});await p.click('#exLoad');await p.waitForTimeout(300);
  await openScenes(p);await p.fill(sc(1,'textarea[data-f="en"]'),'A close-up studio photograph of a bottle.');await p.click(sc(1,'[data-op="hfgen"]'));for(let i=0;i<3;i++)await okDlg(p);await p.waitForTimeout(1500);
  await openScenes(p);let chips=await p.$$eval(sc(1,'.tchip'),x=>x.length);ok(chips===1,'hf take not created ('+chips+')');
  await p.setInputFiles(sc(1,'input[data-still]'),path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(500);await openScenes(p);
  chips=await p.$$eval(sc(1,'.tchip'),x=>x.length);ok(chips===1,'attach should link to hf take, got '+chips);ok(await p.$eval(sc(1,'.tchip'),c=>!!c.querySelector('img')),'linked take has no still');
  await p.setInputFiles(sc(1,'input[data-still]'),path.resolve(__dirname,'..','first','s2.jpg'));await p.waitForTimeout(500);await openScenes(p);
  ok(await p.$$eval(sc(1,'.tchip'),x=>x.length)===2,'second attach should make take-02');ok(!p.errs.length,p.errs.join());await p.close()});
test('A2 테이크 채택: 스틸과 검수 상태가 테이크를 따라감',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);await openScenes(p);
  const f=n=>path.resolve(__dirname,'..','first',n);
  await p.setInputFiles(sc(1,'input[data-still]'),f('s1.jpg'));await p.waitForTimeout(400);await openScenes(p);await p.selectOption(sc(1,'select[data-f="st"]'),'ok');await p.waitForTimeout(150);
  await openScenes(p);await p.setInputFiles(sc(1,'input[data-still]'),f('s2.jpg'));await p.waitForTimeout(400);await openScenes(p);
  ok(await p.$eval(sc(1,'select[data-f="st"]'),s=>s.value)==='','new take should start unreviewed');
  const src2=await p.$eval(sc(1,'.tchip.on img'),i=>i.src);
  await p.click(sc(1,'.tchip[data-t="1"]'));await p.waitForTimeout(150);await openScenes(p);
  ok(await p.$eval(sc(1,'select[data-f="st"]'),s=>s.value)==='ok','picking take-01 should restore its review');
  ok(await p.$eval(sc(1,'.tchip.on'),c=>c.dataset.t)==='1','take-01 not marked');ok(await p.$eval(sc(1,'.tchip.on img'),i=>i.src)!==src2,'still did not switch');
  ok(!p.errs.length,p.errs.join());await p.close()});
test('A3 아카이브 창: 프로젝트›씬›테이크 트리 · 상세 · Markdown · 삭제',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);await openScenes(p);
  await p.setInputFiles(sc(1,'input[data-still]'),path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(400);
  await unfold(p,'proj').catch(()=>{});await p.click('#archOpen');ok(await p.$eval('#archDlg',d=>d.open),'dialog not open');
  const tree=await p.$eval('#archTree',e=>e.textContent);ok(/#1/.test(tree)&&tree.includes('take-01'),'tree missing scene/take: '+tree.slice(0,120));
  await p.click('#archTree [data-ak]');const det=await p.$eval('#archDet',e=>e.textContent);ok(det.includes('take-01')&&det.includes('직접 올림'),'detail missing');
  const md=await p.evaluate(()=>archMarkdown());ok(md.includes('### 📁 #1')&&md.includes('**take-01**'),'markdown tree wrong');
  await p.click('#archDet [data-aop="del"]');await okDlg(p);ok(!(await p.$eval('#archTree',e=>e.textContent)).includes('take-01'),'delete failed');
  await p.click('#archX');await openScenes(p);ok(!(await p.$$(sc(1,'.tchip'))).length,'scene still shows deleted take');ok(!p.errs.length,p.errs.join());await p.close()});
test('A4 초기화하면 테이크도 비워짐 · 이전 저장본 이관',async b=>{const p=await page(b);await p.click('#exLoad');await p.waitForTimeout(300);await openScenes(p);
  await p.setInputFiles(sc(1,'input[data-still]'),path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(400);
  await p.click('#pj_new');await okDlg(p);await p.click('#archOpen');
  ok(!(await p.$eval('#archTree',e=>e.textContent)).includes('take-'),'takes survived reset');ok(!p.errs.length,p.errs.join());await p.close()});

test('X1 편집 계획: 채택 테이크·프레임 환산·빈 자리·XML/OTIO 실제 파서 검증',async b=>{const p=await page(b,{hf:true});await p.click('#exLoad');await p.waitForTimeout(300);
  await openScenes(p);await p.fill(sc(1,'textarea[data-f="en"]'),'A close-up studio photograph of a bottle.');await p.click(sc(1,'[data-op="hfgen"]'));for(let i=0;i<3;i++)await okDlg(p);await p.waitForTimeout(1500);
  await openScenes(p);await p.setInputFiles(sc(2,'input[data-still]'),path.resolve(__dirname,'..','first','s2.jpg'));await p.waitForTimeout(400);
  await unfold(p,'s5');await p.selectOption('#f_fps','30');await p.waitForTimeout(100);
  const r=await p.evaluate(()=>{const E=editPlan();return {E,xml:planXML(E),otio:planOTIO(E),rows:document.querySelectorAll('#xrows tr').length}});const E=r.E;
  ok(E.seq.fps===30&&E.seq.width===1080&&E.seq.height===1920,'format '+JSON.stringify(E.seq));ok(r.rows===E.clips.length,'table rows');
  ok(E.clips[0].src==='url'&&E.clips[0].url==='https://cdn.example.com/out.png'&&E.clips[0].file==='ms_01_take01.png','hf clip '+JSON.stringify(E.clips[0]));
  ok(E.clips[1].src==='local'&&E.clips[2].src==='none','attach/missing src');
  let f=0;for(const c of E.clips){ok(c.start===f,'start gap at #'+c.no);ok(c.frames>=1,'zero frames');f+=c.frames}ok(f===E.seq.frames,'total frames');
  ok(E.warn.some(w=>w.startsWith('#3 미디어 없음')),'missing warn');ok(new Set(E.clips.filter(c=>c.file).map(c=>c.file)).size===E.clips.filter(c=>c.file).length,'duplicate file names');
  ok(!/<(?!\/?(xmeml|sequence|name|duration|rate|timebase|ntsc|media|video|format|samplecharacteristics|width|height|pixelaspectratio|track|clipitem|enabled|start|end|in|out|stillframe|file|pathurl|comments|mastercomment1|marker|comment)\b)[a-z]/.test(r.xml.replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g,'')),'unexpected xml tag');
  const dir=path.resolve(__dirname,'out');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/plan.xml',r.xml);fs.writeFileSync(dir+'/plan.otio',r.otio);fs.writeFileSync(dir+'/plan.json',JSON.stringify(E));
  const py=require('child_process').spawnSync('python3',['-I',path.resolve(__dirname,'otio_check.py'),dir],{encoding:'utf8'});
  if(py.status===3)console.log('   (OTIO 파이썬 라이브러리가 없어 파서 검증은 건너뜀: pip install opentimelineio otio-fcp-adapter)');else ok(py.status===0,'otio parser: '+(py.stdout+py.stderr).trim().split('\n').pop());
  ok(!p.errs.length,p.errs.join());await p.close()});
test('X2 Claude로 보내기: 계정 저장소 없으면 JSON 복사 안내 · fps 바꾸면 프레임 다시 계산',async b=>{const p=await page(b,{art:true});await p.click('#exLoad');await p.waitForTimeout(300);await unfold(p,'s5');
  const f24=await p.evaluate(()=>editPlan().seq.frames);await p.selectOption('#f_fps','60');const f60=await p.evaluate(()=>editPlan().seq.frames);ok(f60>f24*2.3,'fps not applied '+f24+'/'+f60);
  await p.click('#xSend');await p.waitForTimeout(200);ok((await p.$eval('#xmsg',e=>e.textContent)).includes('JSON'),'no fallback msg');ok(!p.errs.length,p.errs.join());await p.close()});

test('R1 레퍼런스 보드: 제품부터 한 칸씩 추가·닫기 · 공간 사진은 ① 고정값과 같은 데이터 · 제품 사진 보관 · 초기화',async b=>{const p=await page(b);await unfold(p,'sR');
  ok(await p.$$eval('#rBoard .rslot',x=>x.length)===1,'only the product slot at first');
  ok(JSON.stringify(await p.$$eval('#rBoard [data-radd]',x=>x.map(b=>b.dataset.radd)))==='["bg","light","mood0"]','add buttons');
  await addSlot(p,'bg');ok(await p.$$eval('#rBoard .rslot',x=>x.length)===2,'bg slot not added');
  await p.click('#rBoard [data-rhide="bg"]');ok(await p.$$eval('#rBoard .rslot',x=>x.length)===1,'close did not hide');
  await addSlot(p,'bg');await p.setInputFiles('#rBoard input[data-rin="bg"]',path.resolve(__dirname,'..','first','s3.jpg'));await p.waitForTimeout(300);
  await unfold(p,'s1');ok(await p.$$eval('#fixed .bgref img',x=>x.length)>=1,'bg ref not shared with fixed values');
  await p.setInputFiles('#rBoard input[data-rin="prod"]',path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(300);
  ok(await p.$eval('#rBoard .rslot.must',e=>e.classList.contains('on')),'product photo not kept');
  await addSlot(p,'mood0');ok(await p.$$eval('#rBoard [data-radd="mood1"]',x=>x.length)===1,'second mood offered after first');
  await p.setInputFiles('#rBoard input[data-rin="mood0"]',path.resolve(__dirname,'..','first','s2.jpg'));await p.waitForTimeout(300);
  ok(await p.$$eval('#rBoard .rslot.on',x=>x.length)===3,'mood slot');
  await p.click('#pj_new');await okDlg(p);ok(!(await p.$$('#rBoard .rslot.on')).length,'reset kept references');ok(await p.$$eval('#rBoard .rslot',x=>x.length)===1,'reset kept opened slots');ok(!p.errs.length,p.errs.join());await p.close()});
test('R2 레퍼런스 읽기(Claude 가짜): 사진 순서 전달 · 충돌 표시 · 고른 항목만 고정값에 적용',async b=>{const p=await page(b,{cl:true});await unfold(p,'sR');
  for(const [k,f] of [['prod','s1.jpg'],['mood0','s2.jpg'],['bg','s3.jpg']]){if(k!=='prod')await addSlot(p,k);await p.setInputFiles('#rBoard input[data-rin="'+k+'"]',path.resolve(__dirname,'..','first',f));await p.waitForTimeout(250)}
  const nCalls=await p.evaluate(()=>window.__sample.length);
  await p.click('#rRead');await p.waitForTimeout(500);const call=(await p.evaluate(()=>window.__sample)).slice(nCalls).pop();
  ok(call&&call.n===3&&/image 1 = the PRODUCT.*image 2 = the SET.*image 3 = a MOOD/.test(call.input),'image roles/order: '+(call&&call.input.slice(0,160)));
  ok((await p.$eval('#rProp',e=>e.textContent)).includes('차가운'),'conflict not shown');const lay=await p.$eval('#rProp',e=>({cb:e.querySelector('[data-rpk]').getBoundingClientRect().width,ta:e.querySelector('[data-rpt]').getBoundingClientRect().width,h:e.getBoundingClientRect().height}));ok(lay.cb<40&&lay.ta>500&&lay.h<900,'proposal layout broken '+JSON.stringify(lay));ok(await p.$$eval('#rProp [data-rpk]',x=>x.length)===4,'empty fields should be skipped');
  await p.uncheck('#rProp [data-rpk="tone"]');await p.fill('#rProp [data-rpt="light"]','Lighting is warm amber sunlight.');await p.click('#rApply');await p.waitForTimeout(200);
  await unfold(p,'s1');const fx=await p.$eval('#fixed',e=>[...e.querySelectorAll('[data-fixc]')].map(t=>t.dataset.fixc+'='+t.value).join('|'));
  ok(fx.includes('light=Lighting is warm amber sunlight.')&&fx.includes('bg=Background is a mossy')&&!fx.includes('Warm, intimate'),'apply wrong: '+fx.slice(0,200));ok(!p.errs.length,p.errs.join());await p.close()});
test('R3 기준컷: 만들기 → 맨 앞 · 다른 씬의 따르기(룩/구도/끔)가 영문에 반영',async b=>{const p=await page(b);await unfold(p,'sR');if(await p.$('[data-rk="make"]')){await p.click('[data-rk="make"]');await p.waitForTimeout(200)}
  ok(await p.$eval('#rKey',e=>e.textContent.includes('#1')),'key panel');await p.click('#addImg');await p.waitForTimeout(200);await openScenes(p);
  const id=await p.$$eval('details.sc',d=>d[1].dataset.id);ok(await p.$(sc(id,'select[data-f="follow"]')),'follow select missing');ok(!(await p.$$eval('details.sc',d=>!!d[0].querySelector('select[data-f="follow"]'))),'key scene should not follow itself');
  await p.fill(sc(id,'textarea[data-f="ko"]'),'옆에서 본 제품');let en=await gen(p,id);ok(/key shot \(match its set, lighting and colour\)/.test(en),'look ref missing: '+en.slice(0,200));
  await p.selectOption(sc(id,'select[data-f="follow"]'),'frame');en=await gen(p,id);ok(/composition/.test(en),'frame ref missing');
  await p.selectOption(sc(id,'select[data-f="follow"]'),'off');en=await gen(p,id);ok(!/key shot/.test(en),'off still references key');ok(!p.errs.length,p.errs.join());await p.close()});
test('R4 파일로 저장(.zip): XML·OTIO·목록·안내 4개 · zip 구조 검증',async b=>{const p=await page(b,{cl:true});await p.click('#exLoad');await p.waitForTimeout(300);await unfold(p,'s5');
  ok(await p.$eval('#xZip',e=>!e.hidden),'zip button hidden');await p.click('#xZip');await p.waitForTimeout(300);const sv=await p.evaluate(()=>window.__saved);
  ok(sv.length===1&&/편집계획\.zip$/.test(sv[0].filename),'save call');const dir=path.resolve(__dirname,'out');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/plan.zip',Buffer.from(sv[0].data));
  const py=require('child_process').spawnSync('python3',['-I','-c','import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print("|".join(sorted(z.namelist())));x=z.read("편집계획.xml").decode();assert x.startswith("<?xml") and "</xmeml>" in x',dir+'/plan.zip'],{encoding:'utf8'});
  ok(py.status===0&&py.stdout.includes('편집계획.otio')&&py.stdout.includes('파일목록.txt')&&py.stdout.includes('읽어주세요.txt'),'zip invalid: '+py.stdout+py.stderr);ok(!p.errs.length,p.errs.join());await p.close()});

test('D3 컷 리듬: 긴 첫 컷 · 같은 샷 반복 · 생성보다 긴 영상 · 제품 있을 때만 끝 컷 경고',async b=>{const p=await page(b);await openScenes(p);
  const fill=async(id,o)=>{await openScenes(p);for(const [k,v] of Object.entries(o)){const el=sc(id,'[data-f="'+k+'"]');if(k==='ko')await p.fill(el,v);else await p.selectOption(el,v)}};
  await unfold(p,'s5');await p.selectOption('#f_preset','free');
  await p.click('#addImg');await p.click('#addVid');await p.click('#addImg');await p.waitForTimeout(200);await openScenes(p);
  const ids=await p.$$eval('details.sc',d=>d.map(x=>x.dataset.id));
  await fill(ids[0],{ko:'이슬',shot:'xmacro'});await fill(ids[1],{ko:'이끼',shot:'cu',angle:'front'});await fill(ids[3],{ko:'뿌리',subj:'none'});
  for(const [i,v] of [[0,'2'],[2,'6']]){const el='#cuts input[data-use="'+ids[i]+'"]';await p.fill(el,v);await p.dispatchEvent(el,'change');await p.waitForTimeout(150)}
  let t=await p.$eval('#rList',e=>e.textContent);ok(!t.includes('마지막 컷'),'CTA warn without a product');
  await unfold(p,'s2');await p.fill('#f_pname','PURPLISH');await p.waitForTimeout(200);t=await p.$eval('#rList',e=>e.textContent);
  ok(/첫 컷이 2초/.test(t),'hook warn: '+t);ok(/생성 길이 5초보다 길어요/.test(t),'video length warn: '+t);ok(/마지막 컷에 제품이 없어요/.test(t),'cta warn: '+t);
  ok(await p.$$eval('#rBars .rb',x=>x.length)===4,'bars');ok(!p.errs.length,p.errs.join());await p.close()});
test('D4 컷 리듬: 같은 샷·같은 앵글 연속 → 점프컷 경고',async b=>{const p=await page(b);await p.click('#addImg');await p.waitForTimeout(200);await openScenes(p);
  const ids=await p.$$eval('details.sc',d=>d.map(x=>x.dataset.id));await unfold(p,'s5');
  let t=await p.$eval('#rList',e=>e.textContent);ok(/#1→#2/.test(t)&&/점프컷/.test(t),'jump warn: '+t);
  await openScenes(p);await p.selectOption(sc(ids[1],'select[data-f="angle"]'),'low');await p.waitForTimeout(150);t=await p.$eval('#rList',e=>e.textContent);ok(!/점프컷/.test(t),'false jump warn');
  ok(!p.errs.length,p.errs.join());await p.close()});
test('E1 예상 크레딧(가짜 견적): 생성 없이 합계 · 같은 조건은 한 번만 조회',async b=>{const p=await page(b,{hf:true});await p.click('#exLoad');await p.waitForTimeout(400);
  ok(await p.$eval('#estBtn',e=>!e.hidden),'est button hidden');await p.click('#estBtn');await p.waitForTimeout(600);
  const calls=(await p.evaluate(()=>window.__calls)).map(c=>c[0]);ok(!calls.some(c=>/^generate_/.test(c)),'generated!');
  const est=calls.filter(c=>/^estimate_/.test(c)).length;const msg=await p.$eval('#estMsg',e=>e.textContent);
  ok(est>=1&&est<=4,'estimate calls '+est);ok(/아직 안 만든 5개 ≈ /.test(msg),'msg: '+msg);ok(!p.errs.length,p.errs.join());await p.close()});

const REF=path.resolve(__dirname,'media','ref.webm');
const vmsgDone=(p,k)=>p.waitForFunction(k=>/찾았어요|다 읽었어요|열지 못했어요|읽지 못했어요/.test((document.querySelector('[data-vmsg="'+k+'"]')||{}).textContent||''),k,{timeout:60000});
test('V1 영상 레퍼런스(보드): 인스타 링크 안내 · 컷 찾기 · 단계 확인 · 고정값 제안 · 고른 컷으로 씬',async b=>{const p=await page(b,{cl:true});await p.waitForTimeout(300);await unfold(p,'sR');
  await p.fill('#vrefV [data-vu="v"]','https://www.instagram.com/reel/Dgz5LAfs_A3/');await p.dispatchEvent('#vrefV [data-vu="v"]','change');await p.waitForTimeout(100);
  const note=await p.$eval('#vrefV .vin',e=>e.innerText);ok(/인스타그램 영상은 페이지가 링크에서 직접 열 수 없어요/.test(note),'no insta note: '+note);
  ok(await p.$eval('#vrefV a[target=_blank]',a=>a.href.includes('instagram.com')&&a.rel.includes('noopener')),'no link');
  await p.fill('#vrefV [data-vu="v"]','javascript:alert(1)');await p.dispatchEvent('#vrefV [data-vu="v"]','change');await p.waitForTimeout(100);
  ok(await p.$eval('#vrefV a[target=_blank]',a=>a.href.includes('instagram.com')),'bad url accepted');
  ok(await p.$eval('#vrefV [data-vgo]',b=>b.disabled),'read enabled without file');
  await p.setInputFiles('#vrefV [data-vf="v"]',REF);await p.waitForTimeout(100);await p.click('#vrefV [data-vgo="v"]');await vmsgDone(p,'v');
  const m=await p.$eval('[data-vmsg="v"]',e=>e.textContent);ok(/다 읽었어요/.test(m),'msg: '+m);
  const smp=await p.evaluate(()=>window.__sample.filter(x=>/REFERENCE VIDEO/.test(x.input)));ok(smp.length===1&&smp[0].n===4,'sample images '+JSON.stringify(smp.map(x=>x.n)));
  ok(/0s-1s|0s-1\.0/.test(smp[0].input)||/shot 2 \(1s-1\.5s\)/.test(smp[0].input),'cut list not in prompt');
  ok(await p.$$eval('#vrefV .vstrip figure',f=>f.length)===4,'thumbs');
  const st=await p.$eval('#vrefV .vstage',e=>e.innerText);ok(/✓\s*고정값/.test(st)&&/△\s*편집 리듬/.test(st)&&/제품 사진이 없어요/.test(st)&&/손 모델 사진/.test(st),'stages: '+st);
  await p.click('#vrefV [data-vfix]');await p.waitForTimeout(150);const tx=await p.$$eval('#rProp textarea',a=>a.map(x=>x.value));ok(tx.length===3&&tx.some(x=>/cream tiled/.test(x)),'fix proposals '+tx.length);
  await p.click('#vrefV details.vsh summary');await p.uncheck('#vrefV [data-vs="2"]');await p.click('#vrefV [data-vmake]');await p.waitForTimeout(300);
  const n=await p.$$eval('details.sc',d=>d.length);ok(n===3,'scenes '+n);
  const ko=await p.$$eval('details.sc textarea[data-f="ko"]',a=>a.map(x=>x.value));ok(ko[0]==='병 표면의 물방울 매크로'&&ko[2]==='로고가 보이는 마무리 컷','ko '+JSON.stringify(ko));
  const cuts=await p.$$eval('#cuts input',a=>a.map(x=>+x.value));ok(Math.abs(cuts[0]-1)<.02&&Math.abs(cuts[1]-.5)<.02,'use '+cuts);
  ok(!p.errs.length,p.errs.join());await p.close()});
test('V2 편집 스타일 레퍼런스: 컷·BPM·비트 · 스타일 가이드 · 리듬 맞추기 · 내보내기 · 초기화',async b=>{const p=await page(b,{cl:true});await p.waitForTimeout(300);await unfold(p,'s5');
  for(let i=0;i<3;i++)await p.click('#addImg');
  await p.setInputFiles('#vrefE [data-vf="e"]',REF);await p.click('#vrefE [data-vgo="e"]');await vmsgDone(p,'e');
  const s=await p.$eval('#vrefE .vres',e=>e.innerText);ok(/컷 4개/.test(s)&&/120 BPM/.test(s)&&/100%가 비트 위/.test(s),'stats: '+s);
  ok(/하단 중앙 흰 굵은 자막/.test(s)&&/마커를 비트에 찍기/.test(s),'style card');
  ok(await p.$$eval('#rRef .rb',a=>a.length)===4,'ref bars');ok(await p.$eval('#rRefLbl',e=>!e.hidden),'ref label hidden');
  await p.click('#vrefE [data-vfit]');await p.waitForTimeout(150);const q=await p.$eval('#askTxt',e=>e.textContent);ok(/바꾼 뒤: 1 · 0.5 · 1.5 · 1초/.test(q),'ask: '+q);
  await p.click('#askOk');await p.waitForTimeout(250);const cuts=await p.$$eval('#cuts input',a=>a.map(x=>+x.value));ok(JSON.stringify(cuts)==='[1,0.5,1.5,1]','use '+cuts);
  const ex=await p.evaluate(()=>{const E=editPlan();return {bpm:E.style&&E.style.bpm,files:planZipFiles(E).map(f=>f[0]),g:(planZipFiles(E).find(f=>f[0]==='편집가이드.txt')||[])[1]||''}});
  ok(ex.bpm===120&&ex.files.includes('편집가이드.txt')&&/3\. 컷을 마커에 맞추기/.test(ex.g),'export '+JSON.stringify(ex.files));
  await p.evaluate(()=>resetAll());await p.evaluate(()=>drawEdit());await p.waitForTimeout(100);
  ok(!(await p.$('#vrefE .vres'))&&await p.$eval('#rRef',e=>e.hidden),'reset kept edit ref');ok(!p.errs.length,p.errs.join());await p.close()});
test('V3 영상이 아닌 파일 · Claude 없음: 안내만 하고 멈추지 않음',async b=>{const p=await page(b);await unfold(p,'s5');
  const bad=path.resolve(__dirname,'out','not-video.webm');fs.mkdirSync(path.dirname(bad),{recursive:true});fs.writeFileSync(bad,'hello');
  await p.setInputFiles('#vrefE [data-vf="e"]',bad);await p.click('#vrefE [data-vgo="e"]');await vmsgDone(p,'e');
  ok(/열지 못했어요/.test(await p.$eval('[data-vmsg="e"]',e=>e.textContent)),'bad file msg');
  await p.setInputFiles('#vrefE [data-vf="e"]',REF);await p.click('#vrefE [data-vgo="e"]');await vmsgDone(p,'e');
  const m=await p.$eval('[data-vmsg="e"]',e=>e.textContent);ok(/컷 4개를 찾았어요/.test(m)&&/건너뛰었어요/.test(m),'no-claude msg: '+m);
  ok(await p.$$eval('#rRef .rb',a=>a.length)===4,'bars without claude');ok(!p.errs.length,p.errs.join());await p.close()});

test('V4 링크 입력 직후 바로 파일 넣기: 파일이 사라지지 않음 (다시 그려도 입력 유지)',async b=>{const p=await page(b);await unfold(p,'sR');
  await p.fill('#vrefV [data-vu="v"]','https://www.instagram.com/reel/abc/');await p.press('#vrefV [data-vu="v"]','Tab');
  await p.setInputFiles('#vrefV [data-vf="v"]',REF);await p.waitForTimeout(200);
  ok(!(await p.$eval('#vrefV [data-vgo]',b=>b.disabled)),'file lost after link change');
  ok(/ref\.webm/.test(await p.$eval('#vrefV .vin',e=>e.innerText)),'file name not shown');
  ok(await p.$eval('#vrefV [data-vu]',i=>i.value)==='https://www.instagram.com/reel/abc/','link lost');ok(!p.errs.length,p.errs.join());await p.close()});

test('L1 이미지 크게 보기: 씬 스틸·보드 카드·레퍼런스 사진 → 미리보기, ←→ 이동, Esc 닫기 · 테이크 버튼은 그대로',async b=>{const p=await page(b);
  await p.click('#exLoad');await p.waitForTimeout(400);await openScenes(p);
  await p.setInputFiles(sc(1,'input[data-still]'),path.resolve(__dirname,'..','first','s1.jpg'));await p.waitForTimeout(300);
  await p.setInputFiles(sc(3,'input[data-still]'),path.resolve(__dirname,'..','first','s3.jpg'));await p.waitForTimeout(300);await openScenes(p);
  await p.click(sc(1,'.stillbox img'));await p.waitForTimeout(150);
  ok(await p.$eval('#lbDlg',d=>d.open),'preview not open');const c1=await p.$eval('#lbCap',e=>e.textContent);ok(/#1 스틸/.test(c1)&&/1 \/ 2/.test(c1),'caption '+c1);
  ok(await p.$eval('#lbImg',i=>i.src.startsWith('blob:')&&i.getBoundingClientRect().width>200),'big image');
  await p.keyboard.press('ArrowRight');ok(/#3 스틸 · 2 \/ 2/.test(await p.$eval('#lbCap',e=>e.textContent)),'arrow next');
  await p.keyboard.press('Escape');await p.waitForTimeout(100);ok(!(await p.$eval('#lbDlg',d=>d.open)),'esc did not close');
  await unfold(p,'s4');const before=await p.evaluate(()=>scrollY);await p.click('#s4 .bcard img');await p.waitForTimeout(150);
  ok(await p.$eval('#lbDlg',d=>d.open),'board card image did not open preview');await p.click('#lbX');await p.waitForTimeout(80);
  ok(!(await p.$eval('#lbDlg',d=>d.open)),'close button');
  await unfold(p,'sR');await p.setInputFiles('#rBoard input[data-rin="prod"]',path.resolve(__dirname,'..','first','s2.jpg'));await p.waitForTimeout(300);
  await p.click('#rBoard .rimg img');await p.waitForTimeout(100);ok(/제품 레퍼런스/.test(await p.$eval('#lbCap',e=>e.textContent)),'ref caption');
  await p.mouse.click(5,300);await p.waitForTimeout(100);ok(!(await p.$eval('#lbDlg',d=>d.open)),'backdrop click did not close');
  const chip=await p.$(sc(1,'.takes button img'));if(chip){await chip.click();await p.waitForTimeout(100);ok(!(await p.$eval('#lbDlg',d=>d.open)),'take chip opened preview')}
  ok(!p.errs.length,p.errs.join());await p.close()});
test('N1 처음 화면: 다음 할 일 = 레퍼런스 보드 제품 사진 · 안내 순서 4단계 · 보드 소단계는 가나다라',async b=>{const p=await page(b);
  ok(/0단계 레퍼런스 보드에 제품 사진/.test(await p.$eval('#nextBar',e=>e.textContent)),'next step not reference first');
  await p.click('#nextBar [data-next="0"]');await p.waitForTimeout(200);ok(!(await p.$eval('#sR',e=>e.classList.contains('folded'))),'go did not open the board');
  ok(await p.$$eval('#quick ol li',x=>x.length)===4,'guide steps');ok(JSON.stringify(await p.$$eval('#sR .rn',x=>x.map(e=>e.textContent)))==='["가","나","다","라"]','sub-step marks');
  ok(!(await p.content()).includes('>Attach<'),'English Attach label left');ok(!p.errs.length,p.errs.join());await p.close()});

test('U1 접근성 점검(ui-ux-pro-max): 회색 글자 대비 4.5:1 이상 · 12px 미만 글자 없음 · 입력칸 포커스 표시 · 폰에서 버튼 44px',async b=>{const p=await page(b);
  await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
  const r=await p.evaluate(()=>{const lum=h=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};const m=h.match(/\d+/g).map(Number);return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
    const t=document.createElement('span');t.style.color='var(--mute)';document.body.appendChild(t);const c=getComputedStyle(t).color;t.remove();
    const tiny=[];document.querySelectorAll('body *:not(svg *)').forEach(e=>{const rc=e.getBoundingClientRect();if(!rc.width||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const f=parseFloat(getComputedStyle(e).fontSize);if(f<11.9)tiny.push(f+' '+e.tagName+'.'+e.className+' '+e.textContent.trim().slice(0,12))});
    return {ratio:1.05/(lum(c)+.05),tiny}});
  ok(r.ratio>=4.5,'회색 글자 대비 '+r.ratio.toFixed(2));ok(!r.tiny.length,'12px 미만: '+r.tiny.slice(0,4).join(' / '));
  await p.focus('#pj_name');await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');
  const ow=await p.evaluate(()=>{const s=getComputedStyle(document.activeElement);return document.activeElement.id+':'+s.outlineStyle+':'+s.outlineWidth});ok(/pj_name:solid:[2-9]/.test(ow),'입력칸 포커스 표시 없음 '+ow);
  const m=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await m.goto(URL);await m.waitForTimeout(400);
  const small=await m.evaluate(()=>[...document.querySelectorAll('button:not(.mst-vt button),select,label.up,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height<44}).map(e=>e.className+' '+e.textContent.trim().slice(0,10)));
  ok(!small.length,'폰에서 44px 미만 버튼: '+small.slice(0,4).join(' / '));await m.close();
  ok(!p.errs.length,p.errs.join('|'))});
(async()=>{const b=await chromium.launch();let fail=0;const out=[];
  for(const t of T){const t0=Date.now();try{await t.fn(b);out.push('✅ '+t.name)}catch(e){fail++;out.push('❌ '+t.name+'\n     → '+String(e.message||e).split('\n')[0])}}
  await b.close();console.log(out.join('\n'));console.log('\n'+(T.length-fail)+'/'+T.length+' 통과');
  fs.writeFileSync(path.resolve(__dirname,'last-report.txt'),new Date().toISOString()+'\n'+out.join('\n')+'\n'+(T.length-fail)+'/'+T.length+' passed\n');
  process.exit(fail?1:0)})();
