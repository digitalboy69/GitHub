/* ---------- Codespaces control: list, open, start, stop, create, rename, resize, clean up ---------- */
(()=>{
let list=[],timer=0,busy=false;
const BUSY=['Queued','Provisioning','Starting','ShuttingDown','Updating','Rebuilding','Exporting','Creating','Awaiting'];
const api=p=>'/user/codespaces'+p,here=()=>S.view=='codespaces'&&!!$('#cs');
const up=c=>c.state=='Available';
const tone=s=>s=='Available'?'ok':s=='Failed'||s=='Unavailable'?'bad':BUSY.includes(s)?'warn':'off';
const fix=e=>/403|404|not found|forbidden|permission|accessible/i.test(e.message)?`${e.message}\n\nYour token needs Codespaces access: Codespaces lifecycle admin (write) for a limited token, or the codespace scope for a classic one.`:e.message;
window.codespaces=async function(){
 main(`<div id="cs"><h2>Codespaces</h2><div class="dim">Cloud dev machines for your repos</div><div class="sk"></div></div>`);
 try{await csLoad(true)}catch(e){if(here())$('#cs').innerHTML=`<h2>Codespaces</h2><div class="card bad cs-err">⚠ ${esc(fix(e))}</div><a class="btn" href="https://github.com/codespaces" target="_blank" rel="noopener">Open GitHub Codespaces ↗</a>`}};
async function csLoad(first){clearTimeout(timer);const d=await gh(api('?per_page=100'));if(!here())return;list=d.codespaces;paint();
 if(list.some(c=>BUSY.includes(c.state)||c.pending_operation))timer=setTimeout(()=>here()&&!document.hidden?csLoad().catch(e=>toast(fix(e),1)):csLoad().catch(()=>{}),5000)}
const csReload=()=>csLoad().catch(e=>toast(fix(e),1));
function paint(){const box=$('#cs');if(!box)return;const run=list.filter(up).length;
 box.innerHTML=`<h2>Codespaces</h2><div class="dim">Cloud dev machines for your repos</div>
 <div class="grid"><div class="card"><div class="dim">Running</div><div class="wf-num">${run}</div></div><div class="card"><div class="dim">Total</div><div class="wf-num">${list.length}</div></div></div>
 ${run?'<div class="cs-warn">Running codespaces use your Codespaces allowance. Stop them when you finish.</div>':''}
 <div class="wf-actions"><button class="pri" data-a="new">＋ New codespace</button><button data-a="refresh">↻ Refresh</button><button data-a="stopall" ${run?'':'disabled'}>■ Stop all running</button><button data-a="clean">🧹 Clean up old</button></div>
 ${list.map((c,i)=>{const g=c.git_status||{},dirty=g.has_uncommitted_changes||g.ahead>0;return `<div class="card cs-card cs-${tone(c.state)}"><b>${esc(c.display_name||c.name)}</b>
 <div><span class="tag ${tone(c.state)=='warn'?'warn':''}">${esc(c.state)}${c.pending_operation?' …':''}</span> <code>${esc(c.repository?.full_name||'')}</code> <code>${esc(g.ref||'')}</code></div>
 <div class="dim">${esc(c.machine?.display_name||'')} · used ${ago(c.last_used_at)} · stops after ${c.idle_timeout_minutes} min idle${dirty?' · <b>unsaved work</b>':''}</div>
 <div class="wf-actions"><a class="btn pri" href="${esc(c.web_url)}" target="_blank" rel="noopener">Open ↗</a>${up(c)?`<button data-a="stop" data-i="${i}">Stop</button>`:c.state=='Shutdown'?`<button data-a="start" data-i="${i}">Start</button>`:''}<button data-a="rename" data-i="${i}">Rename</button><button data-a="size" data-i="${i}">Machine</button><button data-a="link" data-i="${i}">Copy link</button><button data-a="repo" data-i="${i}">Repo</button><button class="dan" data-a="del" data-i="${i}">Delete</button></div></div>`}).join('')||'<div class="card dim">No codespaces yet. Tap New codespace.</div>'}
 <details class="card"><summary>Secrets for your codespaces</summary><div id="cs-sec" class="dim">Loading…</div><a href="https://github.com/settings/codespaces" target="_blank" rel="noopener">Add or change secrets on GitHub ↗</a></details>`;
 secrets()}
async function secrets(){const el=$('#cs-sec');if(!el)return;try{const s=(await gh(api('/secrets'))).secrets;el.innerHTML=s.length?s.map(x=>`<div class="cs-sec"><code>${esc(x.name)}</code><button class="dan" data-a="delsec" data-n="${esc(x.name)}">Delete</button></div>`).join(''):'No secrets yet.'}catch(e){el.textContent='Secrets are not available with this token.'}}
const act=async(fn,ok)=>{if(busy)return toast('Still working, try again in a second');busy=true;try{await fn();if(ok)toast(ok);await csReload()}catch(e){toast(fix(e),1)}finally{busy=false}};
document.addEventListener('click',e=>{const b=e.target.closest('#cs [data-a]');if(!b)return;const c=list[b.dataset.i],a=b.dataset.a;
 if(a=='refresh')return csReload();if(a=='new')return create();
 if(a=='start')return act(()=>gh(api(`/${c.name}/start`),{method:'POST'}),'Starting…');
 if(a=='stop')return act(()=>gh(api(`/${c.name}/stop`),{method:'POST'}),'Stopping…');
 if(a=='link'){navigator.clipboard.writeText(c.web_url).then(()=>toast('Link copied'),()=>uiPrompt('Copy this link',{value:c.web_url,readonly:true}));return}
 if(a=='repo')return openRepo(c.repository.full_name);
 if(a=='rename')return form('Rename codespace',[{l:'Name',n:'n',v:c.display_name||''}],v=>act(()=>gh(api('/'+c.name),{method:'PATCH',body:{display_name:v.n}}),'Renamed'),'Save');
 if(a=='size')return resize(c);
 if(a=='del')return confirmD(`Delete <b>${esc(c.display_name||c.name)}</b>?${c.git_status?.has_uncommitted_changes||c.git_status?.ahead>0?' <b>It has unsaved work that will be lost.</b>':''} This cannot be undone.`,()=>act(()=>gh(api('/'+c.name),{method:'DELETE'}),'Deleted'));
 if(a=='delsec')return confirmD(`Delete secret <b>${esc(b.dataset.n)}</b>?`,()=>act(()=>gh(api('/secrets/'+encodeURIComponent(b.dataset.n)),{method:'DELETE'}),'Secret deleted'));
 if(a=='stopall')return confirmD(`Stop ${list.filter(up).length} running codespace(s)?`,()=>act(()=>Promise.all(list.filter(up).map(x=>gh(api(`/${x.name}/stop`),{method:'POST'}))),'Stopping all…'));
 if(a=='clean'){const old=list.filter(x=>x.state=='Shutdown'&&Date.now()-new Date(x.last_used_at)>30*864e5&&!x.git_status?.has_uncommitted_changes&&!(x.git_status?.ahead>0));
  if(!old.length)return toast('Nothing to clean: no stopped codespaces unused for 30 days without unsaved work');
  return confirmD(`Delete ${old.length} stopped codespace(s) unused for 30+ days with no unsaved work?<br>${old.map(x=>esc(x.display_name||x.name)).join('<br>')}`,()=>act(()=>Promise.all(old.map(x=>gh(api('/'+x.name),{method:'DELETE'}))),'Cleaned up'))}});
async function resize(c){try{const m=(await gh(api(`/${c.name}/machines`))).machines;if(!m.length)return toast('No other machine sizes are available',1);
 form('Change machine',[{l:'Machine size',n:'m',t:'select',o:m.map(x=>x.display_name+' · '+x.name)}],v=>act(()=>gh(api('/'+c.name),{method:'PATCH',body:{machine:v.m.split(' · ').pop()}}),'Machine change requested'),'Change')}catch(e){toast(fix(e),1)}}
async function create(){let d=$('#cs-dlg');if(!d){d=document.createElement('dialog');d.id='cs-dlg';document.body.append(d)}
 const repos=await load(),q=s=>d.querySelector(s);
 d.innerHTML=`<h3>New codespace</h3><label>Repository<select id="cs-repo">${repos.map(r=>`<option>${esc(r.full_name)}</option>`).join('')}</select></label><label>Branch<select id="cs-br"></select></label><label>Machine<select id="cs-m"></select></label>
 <label>Stop after idle<select id="cs-idle"><option value="30">30 minutes</option><option value="60">1 hour</option><option value="120">2 hours</option><option value="240">4 hours</option></select></label><label>Name (optional)<input id="cs-name" maxlength="48"></label>
 <button class="pri" id="cs-go">Create codespace</button><button id="cs-x">Close</button><div id="cs-st" role="status"></div>`;
 const st=(t,bad)=>{q('#cs-st').textContent=t;q('#cs-st').className=bad?'bad':''};
 const fill=async()=>{const r=q('#cs-repo').value;q('#cs-go').disabled=true;st('Loading branches and machines…');
  try{const [b,rp0]=await Promise.all([gh(`/repos/${r}/branches?per_page=100`),gh(`/repos/${r}`)]);q('#cs-br').innerHTML=b.map(x=>`<option ${x.name==rp0.default_branch?'selected':''}>${esc(x.name)}</option>`).join('');
   const m=(await gh(`/repos/${r}/codespaces/machines?ref=${encodeURIComponent(q('#cs-br').value)}`)).machines;q('#cs-m').innerHTML=m.map(x=>`<option value="${esc(x.name)}">${esc(x.display_name)}${x.prebuild_availability=='ready'?' · prebuilt':''}</option>`).join('');st('');q('#cs-go').disabled=!m.length;if(!m.length)st('No machines are available for this repo.',1)}
  catch(e){st(fix(e),1)}};
 q('#cs-repo').onchange=fill;q('#cs-x').onclick=()=>d.close();
 q('#cs-go').onclick=async()=>{q('#cs-go').disabled=true;st('Creating…');
  try{const r=q('#cs-repo').value,c=await gh(`/repos/${r}/codespaces`,{method:'POST',body:{ref:q('#cs-br').value,machine:q('#cs-m').value,idle_timeout_minutes:+q('#cs-idle').value,...(q('#cs-name').value.trim()&&{display_name:q('#cs-name').value.trim()})}});d.close();toast('Codespace is being created');await csReload()}
  catch(e){st(fix(e),1);q('#cs-go').disabled=false}};
 d.showModal();fill()}
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/codespaces.css?v=1'}));
})();
