/* ---------- Actions tab: run, watch and manage workflows ---------- */
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/actions.css?v=2'}));
let WF={},wfTimer=0;
const wfState=x=>x.status!='completed'?'run':x.conclusion=='success'?'ok':['failure','timed_out','startup_failure'].includes(x.conclusion)?'bad':'off';
const wfIco=x=>{const s=wfState(x);return `<b class="wf-ico wf-${s}">${{ok:'✔',bad:'✖',run:'◌',off:'⊘'}[s]}</b>`};
const wfTime=s=>s<60?Math.round(s)+'s':(s/60|0)+'m '+Math.round(s%60)+'s';
const wfSecs=(a,b)=>Math.max(0,((b?new Date(b):Date.now())-new Date(a))/1000);
const wfLive=(a,b)=>b?wfTime(wfSecs(a,b)):`<span class="wf-t" data-s="${a}">${wfTime(wfSecs(a))}</span>`;
const wfApi=p=>rp()+'/actions'+p;
const wfHere=()=>S.tab=='actions'&&S.repo?.full_name==WF.repo&&!!$('#tb');
const wfLink=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>`;
const wfReload=()=>wfHere()&&wfLoad().catch(e=>toast(e.message,1));
T.actions=async()=>{if(WF.repo!=S.repo.full_name)WF={repo:S.repo.full_name,f:'all',w:'',n:30,auto:true,open:{},runs:[],flows:[]};await wfLoad()};
async function wfLoad(){clearTimeout(wfTimer);const repo=WF.repo,[r,f]=await Promise.all([gh(wfApi((WF.w?'/workflows/'+WF.w:'')+'/runs?per_page='+WF.n)),gh(wfApi('/workflows?per_page=100'))]);
 if(!wfHere()||WF.repo!=repo)return;
 WF.runs=r.workflow_runs;WF.total=r.total_count;WF.flows=f.workflows;
 await Promise.all(Object.keys(WF.open).map(wfDetail));wfPaint();wfNext()}
function wfNext(){clearTimeout(wfTimer);if(WF.auto&&WF.runs.some(x=>wfState(x)=='run'))wfTimer=setTimeout(()=>{if(!wfHere())return;if($('#dlg').open||document.hidden)return wfNext();wfReload()},4000)}
async function wfDetail(id){let h;try{
  const [j,a]=await Promise.all([gh(wfApi(`/runs/${id}/jobs?per_page=50`)),gh(wfApi(`/runs/${id}/artifacts`))]);
  const jobs=await Promise.all(j.jobs.map(async x=>{let notes=[];if(wfState(x)=='bad')try{notes=await gh(`${rp()}/check-runs/${x.id}/annotations`)}catch{}
   return `<details class="wf-job" ${wfState(x)=='ok'?'':'open'}><summary>${wfIco(x)} ${esc(x.name)} <span class="dim">${x.started_at?wfLive(x.started_at,x.completed_at):''}</span></summary>${(x.steps||[]).map(s=>`<div class="wf-step">${wfIco(s)}<span>${esc(s.name)}</span><span class="dim">${s.started_at?wfLive(s.started_at,s.completed_at):''}</span></div>`).join('')}${notes.map(n=>`<pre class="wf-note">${esc(n.annotation_level+': '+n.message)}</pre>`).join('')}${wfLink(x.html_url,'Full log')}</details>`}));
  h=(jobs.join('')||'<div class="dim">No jobs yet</div>')+(a.artifacts.length?`<p class="dim">Artifacts (download from the run page): ${a.artifacts.map(x=>esc(x.name)+' · '+Math.ceil(x.size_in_bytes/1024)+' KB').join(', ')}</p>`:'')
 }catch(e){h=`<div class="bad">${esc(e.message)}</div>`}
 if(id in WF.open)WF.open[id]=h}
async function wfToggle(id){if(id in WF.open){delete WF.open[id];return wfPaint()}WF.open[id]='<p class="dim">Loading jobs…</p>';wfPaint();await wfDetail(id);wfPaint()}
function wfSet(k,v){WF[k]=v;wfPaint();wfNext()}
function wfPaint(){if(!wfHere())return;const all=WF.runs,count=k=>all.filter(x=>k=='all'||wfState(x)==k).length,done=all.filter(x=>x.status=='completed'),judged=count('ok')+count('bad'),flow=WF.flows.find(x=>x.id==WF.w),
 avg=done.length?wfTime(done.reduce((t,x)=>t+wfSecs(x.run_started_at||x.created_at,x.updated_at),0)/done.length):'—',list=all.filter(x=>WF.f=='all'||wfState(x)==WF.f);
 $('#tb').innerHTML=`<div class="grid">${[['Success rate',judged?Math.round(count('ok')/judged*100)+'%':'—'],['Running',count('run')],['Failed',count('bad')],['Average time',avg]].map(([l,v])=>`<div class="card"><div class="dim">${l}</div><div class="wf-num">${v}</div></div>`).join('')}</div>
 <div class="wf-actions"><button class="pri" onclick="wfStart().catch(e=>toast(e.message,1))">▶ Run workflow</button><button onclick="wfReload()">↻ Refresh</button><button class="${WF.auto?'wf-sel':''}" onclick="wfSet('auto',!WF.auto)">Auto refresh ${WF.auto?'on':'off'}</button></div>
 <div class="wf-actions"><select onchange="WF.w=this.value;wfReload()"><option value="">All workflows</option>${WF.flows.map(x=>`<option value="${x.id}" ${x.id==WF.w?'selected':''}>${esc(x.name)}${x.state=='active'?'':' (disabled)'}</option>`).join('')}</select>${flow?`<button onclick="wfSwitch()">${flow.state=='active'?'Disable':'Enable'} workflow</button>`:''}</div>
 <div class="wf-actions">${[['all','All'],['run','Running'],['ok','Passed'],['bad','Failed']].map(([k,l])=>`<button class="${WF.f==k?'wf-sel':''}" onclick="wfSet('f','${k}')">${l} ${count(k)}</button>`).join('')}</div>
 ${list.map(x=>{const s=wfState(x),b=(a,l,c='')=>`<button class="${c}" onclick="wfAct(${x.id},'${a}')">${l}</button>`;return `<div class="card wf-card wf-${s}">${wfIco(x)} <b>${esc(x.display_title||x.name)}</b><div class="dim">${esc(x.name)} #${x.run_number} · ${esc(x.head_branch)} · ${esc(x.event)} · ${esc(x.actor?.login)} · ${ago(x.created_at)} · ${wfLive(x.run_started_at||x.created_at,s=='run'?null:x.updated_at)} · ${esc(x.conclusion||x.status)}</div><div class="wf-actions"><button onclick="wfToggle(${x.id})">${x.id in WF.open?'Hide':'Details'}</button>${s=='run'?b('cancel','Cancel','dan'):b('rerun','Rerun')+(s=='bad'?b('rerun-failed-jobs','Rerun failed'):'')+b('delete','Delete','dan')}${wfLink(x.html_url,'GitHub')}</div>${WF.open[x.id]||''}</div>`}).join('')||'<div class="card dim wf-card">No runs match this view.</div>'}
 ${WF.total>all.length&&WF.n<100?`<button onclick="WF.n=100;wfReload()">Load more runs</button>`:''}`}
function wfAct(id,a){const send=async()=>{await gh(wfApi(`/runs/${id}${a=='delete'?'':'/'+a}`),{method:a=='delete'?'DELETE':'POST'});if(a=='delete')delete WF.open[id];toast('Request sent: '+a);setTimeout(wfReload,2000)};
 if(a=='cancel'||a=='delete')return confirmD(`${a=='delete'?'Delete':'Cancel'} this run?`,send);send().catch(e=>toast(e.message,1))}
async function wfStart(){const on=WF.flows.filter(x=>x.state=='active'),name=x=>x.name+' · '+x.path.split('/').pop();if(!on.length)return toast('No active workflows',1);
 const br=(await gh(rp()+'/branches?per_page=100')).map(b=>b.name);
 form('Run workflow',[{l:'Workflow (needs a workflow_dispatch trigger)',n:'w',t:'select',o:on.map(name)},{l:'Branch',n:'r',t:'select',o:br,v:S.branch},{l:'Inputs as JSON (optional)',n:'i',t:'area'}],async v=>{let inputs;try{inputs=v.i?JSON.parse(v.i):undefined}catch{throw Error('Inputs must be valid JSON')}
  await gh(wfApi(`/workflows/${on.find(x=>name(x)==v.w).id}/dispatches`),{method:'POST',body:{ref:v.r,inputs}});toast('Workflow started');setTimeout(wfReload,3000)},'Run')}
function wfSwitch(){const w=WF.flows.find(x=>x.id==WF.w),a=w.state=='active'?'disable':'enable';confirmD(`${a=='disable'?'Disable':'Enable'} <b>${esc(w.name)}</b>?${a=='disable'?' It stops running, including any deployment it handles.':''}`,async()=>{await gh(wfApi(`/workflows/${w.id}/${a}`),{method:'PUT'});toast('Workflow '+a+'d');await wfLoad()})}
setInterval(()=>{if(!document.hidden)document.querySelectorAll('.wf-t').forEach(e=>e.textContent=wfTime(wfSecs(e.dataset.s)))},1000);
