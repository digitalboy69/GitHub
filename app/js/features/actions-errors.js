/* ---------- Actions: full error text, copy buttons, optional full log ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/diagnostics.css?v=1'}));
const reports=new Map(),logs=new Map();
const failed=j=>['failure','timed_out'].includes(j.conclusion);
const clean=t=>t.replace(/\x1b\[[0-9;]*m/g,'').replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z ?/gm,'');
const tail=(t,n)=>t.split('\n').slice(-n).join('\n');
async function build(runId,j){const run=(WF.runs||[]).find(r=>r.id==runId)||{},steps=(j.steps||[]).filter(s=>['failure','timed_out'].includes(s.conclusion));
 const notes=await gh(`${rp()}/check-runs/${j.id}/annotations?per_page=100`).catch(()=>[]);
 const body=notes.map(n=>`- [${n.annotation_level}]${n.path&&n.path!='.github'?' '+n.path+(n.start_line?':'+n.start_line:''):''}${n.title?' '+n.title:''}\n  ${n.message}${n.raw_details?'\n  '+n.raw_details:''}`).join('\n')||'(GitHub gave no error annotations. Use Load full log.)';
 return [`Workflow: ${run.name||''} #${run.run_number||''}`,`Repo: ${S.repo?.full_name||''}`,`Branch: ${run.head_branch||''}   Commit: ${(run.head_sha||'').slice(0,7)}`,`Job: ${j.name} (${j.conclusion})`,steps.length?`Failed step: ${steps.map(s=>s.number+'. '+s.name).join(', ')}`:'','Errors:',body,`Job page: ${j.html_url}`].filter(Boolean).join('\n')}
const logHtml=j=>{const t=logs.get(j);return `<div class="wf-log-box"><div class="wf-err-act"><button data-we="copylog" data-j="${j}">📋 Copy log</button><span class="dim">${t.split('\n').length} lines</span></div><pre class="wf-log">${esc(tail(t,400))}</pre></div>`};
const oldDetail=wfDetail;
wfDetail=async function(id){await oldDetail(id);if(!(id in WF.open))return;
 try{const jobs=(await gh(wfApi(`/runs/${id}/jobs?per_page=50`))).jobs.filter(failed);if(!jobs.length)return;const parts=[];
  for(const j of jobs){const text=await build(id,j);reports.set(j.id,text);
   parts.push(`<div class="wf-err-box"><div class="wf-err-h">⚠ Errors in <b>${esc(j.name)}</b></div><pre class="wf-err">${esc(text)}</pre><div class="wf-err-act"><button data-we="copy" data-j="${j.id}">📋 Copy errors</button>${logs.has(j.id)?'':`<button data-we="log" data-j="${j.id}" data-r="${id}">Load full log</button>`}<a href="${esc(j.html_url)}" target="_blank" rel="noopener">GitHub ↗</a></div>${logs.has(j.id)?logHtml(j.id):`<!--log-${j.id}-->`}</div>`)}
  if(id in WF.open)WF.open[id]+=parts.join('')}catch{}};
async function fetchLog(id){let res;try{res=await fetch(`https://api.github.com${rp()}/actions/jobs/${id}/logs`,{headers:{Authorization:'Bearer '+S.token,Accept:'application/vnd.github+json'}})}catch{throw Error('GitHub did not allow this log to be read inside the browser. Tap “GitHub ↗” to open it there.')}
 if(!res.ok)throw Error('Could not load the log ('+res.status+')');return clean(await res.text())}
const copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t);toast(ok)}catch{toast('Copy was blocked',1)}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-we]');if(!b)return;e.stopPropagation();e.preventDefault();const a=b.dataset.we,j=+b.dataset.j,r=+b.dataset.r;
 if(a=='copy')return copy(reports.get(j)+(logs.has(j)?'\n\nLog (last 120 lines):\n'+tail(logs.get(j),120):''),'Errors copied');
 if(a=='copylog')return copy(logs.get(j),'Log copied');
 if(a=='log'){b.disabled=true;b.textContent='Loading…';try{logs.set(j,await fetchLog(j))}catch(err){toast(err.message,1);b.disabled=false;b.textContent='Load full log';return}
  if(WF.open[r]!=null)WF.open[r]=WF.open[r].replace(`<!--log-${j}-->`,logHtml(j)).replace(new RegExp(`<button data-we="log" data-j="${j}"[^>]*>[^<]*</button>`),'');wfPaint();return}
 if(a=='run'){toast('Collecting errors…');try{const jobs=(await gh(wfApi(`/runs/${r}/jobs?per_page=50`))).jobs.filter(failed),out=[];for(const x of jobs)out.push(reports.get(x.id)||await build(r,x));copy(out.join('\n\n---\n\n')||'No failed jobs in this run.','Errors copied')}catch(err){toast(err.message,1)}}},true);
let queued=false;
new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;
 document.querySelectorAll('.wf-card.wf-bad:not([data-rc]) .wf-actions').forEach(g=>{const card=g.closest('.wf-card');card.dataset.rc=1;const id=(g.querySelector('[onclick*="wfToggle("]')?.getAttribute('onclick')||'').match(/\((\d+)\)/)?.[1];if(!id)return;
  g.insertAdjacentHTML('afterbegin',`<button type="button" data-we="run" data-r="${id}" class="wf-copyerr">📋 Copy errors</button>`)})})}).observe($('#app'),{childList:true,subtree:true});
})();
