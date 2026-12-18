/* ---------- Repo tabs: Insights (traffic, activity, health) and People (access) ---------- */
(()=>{
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'k':String(n);
const spark=(vals,id)=>{if(!vals||!vals.length)return'';const w=140,h=40,m=Math.max(1,...vals),pts=vals.map((v,i)=>[vals.length>1?i/(vals.length-1)*w:0,h-2-(v/m)*(h-6)]),d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
 return `<svg class="mp-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${w} ${h} L0 ${h}Z" class="a"/><path d="${d}" class="l"/></svg>`};
const bars=vals=>{const m=Math.max(1,...vals);return `<div class="mp-bars" role="img" aria-label="Commits per week">${vals.map(v=>`<i style="height:${Math.max(4,v/m*100)}%" title="${v} commits"></i>`).join('')}</div>`};
const LC={JavaScript:'#f1e05a',TypeScript:'#3178c6',Python:'#3572a5',HTML:'#e34c26',CSS:'#9a5dd6',Shell:'#89e051',Go:'#00add8',Rust:'#dea584',Java:'#b07219','C++':'#f34b7d',C:'#8a8a8a',Ruby:'#cc342d',PHP:'#4f5d95',Kotlin:'#a97bff',Swift:'#f05138'};
const lc=n=>LC[n]||'#8b88b8';
const stat=(v,l)=>`<div class="mp-stat"><b>${v}</b><small>${l}</small></div>`;
const trafficCard=(t,label,key,note)=>t&&Array.isArray(t[key])?`<div class="mp-tr"><div><small>${label}</small><b>${fmt(t.count)}</b><span class="dim">${fmt(t.uniques)} unique · last 14 days</span></div>${spark(t[key].map(x=>x.count))}</div>`:`<div class="mp-tr off"><small>${label}</small><span class="dim">${note}</span></div>`;

T.insights=async function(){
 const r=S.repo,b=rp(),g=p=>gh(b+p).catch(()=>null);
 const [full,lang,con,vw,cl,act,com,ref]=await Promise.all([gh(b),g('/languages'),g('/contributors?per_page=10'),g('/traffic/views'),g('/traffic/clones'),g('/stats/commit_activity'),g('/community/profile'),g('/traffic/popular/referrers')]);
 const R=full||r,tot=Object.values(lang||{}).reduce((a,c)=>a+c,0),L=Object.entries(lang||{}).sort((a,c)=>c[1]-a[1]).slice(0,6);
 const wk=Array.isArray(act)?act.slice(-26).map(x=>x.total):null,sum=wk?wk.reduce((a,c)=>a+c,0):0;
 const files=com?.files||{},H=[['readme','README'],['license','License'],['code_of_conduct','Code of conduct'],['contributing','Contributing guide'],['issue_template','Issue template'],['pull_request_template','Pull request template']];
 $('#tb').innerHTML=`<div class="mp-stats">${stat(fmt(R.stargazers_count),'Stars')}${stat(fmt(R.forks_count),'Forks')}${stat(fmt(R.subscribers_count??R.watchers_count??0),'Watching')}${stat(fmt(R.open_issues_count),'Open issues')}${stat(R.size>=1024?(R.size/1024).toFixed(1)+' MB':R.size+' KB','Size')}</div>
 ${L.length?`<h3>Languages</h3><div class="card"><div class="mp-lang">${L.map(([n,v])=>`<i style="width:${v/tot*100}%;background:${lc(n)}" title="${esc(n)}"></i>`).join('')}</div><div class="mp-leg">${L.map(([n,v])=>`<span><i style="background:${lc(n)}"></i>${esc(n)} <b>${(v/tot*100).toFixed(1)}%</b></span>`).join('')}</div></div>`:''}
 <h3>Traffic</h3><div class="mp-traffic">${trafficCard(vw,'Views','views','Traffic needs push access to this repo.')}${trafficCard(cl,'Clones','clones','Traffic needs push access to this repo.')}</div>
 ${ref&&ref.length?`<div class="card mp-ref"><small>Top referrers</small>${ref.slice(0,5).map(x=>`<div><span>${esc(x.referrer)}</span><b>${x.count}</b></div>`).join('')}</div>`:''}
 <h3>Commit activity</h3><div class="card">${wk?`${bars(wk)}<div class="dim">${sum} commits in the last ${wk.length} weeks</div>`:'<div class="dim">GitHub is still preparing these numbers. Try again in a minute.</div>'}</div>
 <h3>Contributors</h3><div class="list mp-list">${(con||[]).map(c=>`<a class="item" href="${esc(c.html_url)}" target="_blank" rel="noopener"><img class="mp-av" src="${esc(c.avatar_url)}&s=64" alt="" loading="lazy"><div class="g"><b>${esc(c.login)}</b></div><span class="dim">${c.contributions} commits</span></a>`).join('')||'<div class="item dim">No contributor data yet.</div>'}</div>
 ${com?`<h3>Community health <span class="tag ${com.health_percentage>=80?'ok':'warn'}">${com.health_percentage}%</span></h3><div class="card"><div class="mp-meter"><i style="width:${com.health_percentage}%"></i></div><ul class="mp-check">${H.map(([k,l])=>`<li class="${files[k]?'ok':''}"><span>${files[k]?'✓':'○'}</span>${l}</li>`).join('')}</ul></div>`:''}`};

const PERM=['pull','triage','push','maintain','admin'];
const role=p=>p?.admin?'admin':p?.maintain?'maintain':p?.push?'write':p?.triage?'triage':'read';
T.people=async function(){
 const b=rp(),[col,inv]=await Promise.all([gh(b+'/collaborators?per_page=100').catch(e=>e),gh(b+'/invitations').catch(()=>[])]);cache.col=col;cache.inv=inv;
 if(col instanceof Error){$('#tb').innerHTML=`<div class="card warn"><b>Access list needs admin rights.</b><div class="dim">${esc(col.message)}</div></div>`;return}
 const owner=S.repo.owner?.login;
 $('#tb').innerHTML=`<div class="row"><button class="pri" onclick="addPerson()">＋ Invite collaborator</button><button onclick="T.people()">⟳</button></div>
 <h3>Collaborators <span class="dim">${col.length}</span></h3><div class="list mp-list">${col.map((c,i)=>`<div class="item"><img class="mp-av" src="${esc(c.avatar_url)}&s=64" alt="" loading="lazy"><div class="g"><b>${esc(c.login)}</b> <span class="tag">${role(c.permissions)}</span></div>${c.login!=owner?`<button class="dan" onclick="rmPerson(${i})">Remove</button>`:'<span class="dim">owner</span>'}</div>`).join('')}</div>
 ${inv.length?`<h3>Pending invitations</h3><div class="list mp-list">${inv.map((x,i)=>`<div class="item"><img class="mp-av" src="${esc(x.invitee.avatar_url)}&s=64" alt="" loading="lazy"><div class="g"><b>${esc(x.invitee.login)}</b> <span class="tag warn">${esc(x.permissions)}</span><div class="dim">${ago(x.created_at)}</div></div><button onclick="cancelInvite(${i})">Cancel</button></div>`).join('')}</div>`:''}`};
window.addPerson=()=>form('Invite collaborator',[{l:'GitHub username',n:'u',p:'octocat'},{l:'Permission',n:'p',t:'select',o:PERM,v:'push'}],async v=>{if(!v.u)throw Error('Enter a username');await gh(`${rp()}/collaborators/${encodeURIComponent(v.u)}`,{method:'PUT',body:{permission:v.p}});toast('Invitation sent');T.people()},'Send invite');
window.rmPerson=async i=>{const c=cache.col[i];if(!await uiConfirm('Remove '+c.login+' from this repository?',{danger:true}))return;try{await gh(`${rp()}/collaborators/${encodeURIComponent(c.login)}`,{method:'DELETE'});toast('Removed');T.people()}catch(e){toast(e.message,1)}};
window.cancelInvite=async i=>{try{await gh(`${rp()}/invitations/${cache.inv[i].id}`,{method:'DELETE'});toast('Invitation cancelled');T.people()}catch(e){toast(e.message,1)}};
})();
