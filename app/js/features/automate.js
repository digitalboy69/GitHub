document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/automate.css?v=2'}));
/* ---------- Automate: script runner with structured log ---------- */
let stopF=false,alBusy=false,alF='all',AL=[],alT0=0,alPrev=null,alNow=['idle','Ready'];
const alIcon={log:'›',api:'⇄',ok:'✔',warn:'⚠',err:'✖'};
const alAt=()=>((performance.now()-alT0)/1000).toFixed(1)+'s';
const alStore=v=>{cache.sc=v;try{localStorage.setItem('gp.script',v)}catch{}alMeta()};
function auto(){
 if(cache.sc==null){try{cache.sc=localStorage.getItem('gp.script')||''}catch{cache.sc=''}}
 main(`<h2>⚡ Automate</h2><div class="dim">${S.repo?'Current repo: '+esc(S.repo.full_name):'Runs in your browser with your token'}</div>
 <div class="card warn al-warn">Scripts run with your token's full access. Only run code you wrote or trust.</div>
 <div class="al-box"><div class="al-bar"><button class="pri" onclick="alPaste()">📋 Paste</button><button onclick="alCopy($('#sc').value)">Copy</button><label class="btn">Open file<input type="file" accept=".js,.txt" hidden onchange="alOpen(this)"></label><button onclick="alSave('script.js',$('#sc').value)">Save</button><button onclick="alReplace('')">Clear</button><button id="al-undo" onclick="alReplace(alPrev)">Undo</button></div>
 <textarea id="sc" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" placeholder="Paste your script here. Top-level await works." oninput="alStore(this.value)" onkeydown="if((event.ctrlKey||event.metaKey)&&event.key=='Enter')runS()">${esc(cache.sc)}</textarea><div class="al-meta" id="al-meta"></div></div>
 <div class="al-actions"><button class="pri" id="al-run" onclick="runS()">▶ Run script</button><button class="dan" id="al-stop" onclick="stopF=true">■ Stop</button><span id="al-stat"></span></div>
 <div id="al-prog"><i></i></div>
 <div class="al-box"><div class="al-bar" id="al-filters"></div><div id="al-logs" aria-live="polite"></div><div class="al-bar"><button onclick="alCopy(alText())">Copy log</button><button onclick="alSave('log.txt',alText())">Save log</button><button onclick="AL=[];alPaint()">Clear log</button></div></div>
 <details class="card dim"><summary>Script commands</summary><p><code>gp.log</code> <code>gp.success</code> <code>gp.warn</code> <code>gp.error</code> <code>gp.progress(done,total)</code></p><p><code>gp.gh(path,{method,body})</code> <code>gp.user</code> <code>gp.repo</code> <code>gp.read(repo,path,branch?)</code> <code>gp.write(repo,path,text,msg,branch?)</code> <code>gp.commit(repo,branch,[{path,text}],msg)</code> <code>gp.tree(repo,branch)</code> <code>gp.sleep(ms)</code> <code>gp.confirm(msg)</code></p></details>`);
 alMeta();alPaint();alState(...alNow)}
function alMeta(){const e=$('#al-meta'),v=cache.sc||'';if(!e)return;e.textContent=(v?v.split('\n').length:0)+' lines · '+v.length+' characters · draft saved on this device';$('#al-undo').disabled=alPrev==null}
function alReplace(v){if(v==null||!$('#sc'))return;alPrev=$('#sc').value;$('#sc').value=v;alStore(v)}
async function alPaste(){try{const t=await navigator.clipboard.readText();if(!t)return toast('Clipboard is empty',1);alReplace(t);toast('Script pasted')}catch{$('#sc').focus();toast('Paste was blocked. Long-press the box and choose Paste.',1)}}
const alCopy=async t=>{try{await navigator.clipboard.writeText(t);toast('Copied')}catch{toast('Copy was blocked by the browser',1)}};
function alOpen(el){el.files[0]?.text().then(t=>{alReplace(t);el.value=''})}
function alSave(n,t){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const alText=()=>AL.map(e=>`[${e.at}] ${e.type.toUpperCase()} ${e.text}`).join('\n');
function alState(k,t){alNow=[k,t];const p=$('#al-stat');if(!p)return;p.className='al-'+k;p.textContent=t;$('#al-run').disabled=alBusy;$('#al-stop').disabled=!alBusy;$('#al-prog').classList.toggle('on',alBusy)}
function alChips(){const e=$('#al-filters');if(!e)return;e.innerHTML=[['all','All'],['log','Output'],['api','API'],['err','Errors']].map(([k,l])=>`<button class="${alF==k?'al-sel':''}" onclick="alF='${k}';alPaint()">${l} ${AL.filter(x=>alShow(x,k)).length}</button>`).join('')}
const alShow=(e,f=alF)=>f=='all'||(f=='log'?['log','ok','warn'].includes(e.type):e.type==f);
function alRow(e){const r=document.createElement('div'),t=document.createElement('time'),i=document.createElement('b');r.className='al-row al-'+e.type;t.textContent=e.at;i.textContent=alIcon[e.type];
 let body=document.createElement('span');body.textContent=e.text;
 if(e.text.length>300||e.text.split('\n').length>6){const d=document.createElement('details'),s=document.createElement('summary');s.textContent=e.text.slice(0,70).replace(/\s+/g,' ')+'…';d.append(s,body);body=d}
 r.append(t,i,body);return r}
function alPaint(){alChips();const L=$('#al-logs');if(!L)return;L.replaceChildren(...AL.filter(x=>alShow(x)).map(alRow));if(!L.children.length)L.textContent=AL.length?'Nothing in this filter.':'Run a script to see its log here.'}
function alAdd(type,args){const text=args.map(x=>{if(typeof x=='string')return x;if(x instanceof Error)return x.message;try{return JSON.stringify(x,null,2)??String(x)}catch{return String(x)}}).join(' '),e={type,text,at:alAt()};
 AL.push(e);if(AL.length>500)AL.shift();const L=$('#al-logs');if(!L)return;if(AL.length==500||!L.querySelector('.al-row'))return alPaint();alChips();if(alShow(e)){L.append(alRow(e));L.scrollTop=L.scrollHeight}}
async function runS(){if(alBusy)return toast('A script is already running');const code=cache.sc||'';if(!code.trim())return toast('Paste a script first',1);
 alBusy=true;stopF=false;AL=[];alT0=performance.now();alPaint();alState('run','Running');$('#al-prog i')?.removeAttribute('style');
 const tick=setInterval(()=>alState('run','Running '+alAt()),200);
 const log=(...a)=>alAdd('log',a),warn=(...a)=>alAdd('warn',a),error=(...a)=>alAdd('err',a),check=()=>{if(stopF)throw Error('Stopped')};
 const call=async(p,o)=>{check();const s=performance.now(),tag=(o?.method||'GET')+' '+p.replace('https://api.github.com','');try{const r=await gh(p,o);alAdd('api',[tag+' · '+Math.round(performance.now()-s)+' ms']);return r}catch(e){alAdd('api',[tag+' · failed: '+e.message]);throw e}};
 const progress=(d,t)=>{const i=$('#al-prog i');if(i){i.style.width=Math.min(100,d/t*100)+'%';i.style.animation='none'}};
 const gp={gh:call,user:S.user,repo:S.repo?.full_name||null,vars:window.gpVars?window.gpVars():{},token:s=>window.gpToken?window.gpToken(s):"",log,warn,error,progress,success:(...a)=>alAdd('ok',a),sleep:async ms=>{await new Promise(r=>setTimeout(r,ms));check()},confirm:async m=>uiConfirm(m),prompt:async(m,d)=>uiPrompt(m,{value:d}),alert:async m=>uiAlert(m),
  read:async(r,p,b)=>dec((await call(`/repos/${r}/contents/${p}${b?'?ref='+b:''}`)).content),
  write:async(r,p,t,m,b)=>{let sha;try{sha=(await call(`/repos/${r}/contents/${p}${b?'?ref='+b:''}`)).sha}catch{check()}return call(`/repos/${r}/contents/${p}`,{method:'PUT',body:{message:m||'Update '+p,content:enc(t),sha,branch:b}})},
  commit:async(r,br,files,msg)=>{const rf='/repos/'+r,base=(await call(`${rf}/git/ref/heads/${br}`)).object.sha,bt=(await call(`${rf}/git/commits/${base}`)).tree.sha,tree=[];
   for(const f of files){const b=await call(rf+'/git/blobs',{method:'POST',body:{content:enc(f.text),encoding:'base64'}});tree.push({path:f.path,mode:'100644',type:'blob',sha:b.sha});progress(tree.length,files.length)}
   const t=await call(rf+'/git/trees',{method:'POST',body:{base_tree:bt,tree}}),c=await call(rf+'/git/commits',{method:'POST',body:{message:msg,tree:t.sha,parents:[base]}});await call(`${rf}/git/refs/heads/${br}`,{method:'PATCH',body:{sha:c.sha}});return c.sha},
  tree:async(r,br)=>asc((await call(`/repos/${r}/git/trees/${br}?recursive=1`)).tree.filter(x=>x.type=='blob').map(x=>x.path))};
 let end;
 try{await new(Object.getPrototypeOf(async function(){}).constructor)('gp','console',code)(gp,Object.assign(Object.create(console),{log,info:log,debug:log,warn,error}));alAdd('ok',['Finished in '+alAt()]);end=['ok','Done in '+alAt()]}
 catch(e){alAdd('err',[(e.name=='SyntaxError'?'Syntax error: ':'')+e.message]);end=stopF?['warn','Stopped']:['err','Failed']}
 finally{clearInterval(tick);alBusy=false;alState(...end)}}
