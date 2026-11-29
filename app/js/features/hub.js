/* ---------- Hub: direct links, Supabase token checklist and key box ---------- */
const hubGet=()=>{let d={};try{d=JSON.parse(localStorage.getItem('gp.hub'))||{}}catch{}return{fav:[],ref:'',keys:[],perm:{},...d}};
const hubSet=d=>{try{localStorage.setItem('gp.hub',JSON.stringify(d));return true}catch{toast('Could not save in this browser',1);return false}};
const SB='https://supabase.com/dashboard/',GH='https://github.com/';
const hubLinks=ref=>{const p=SB+'project/'+(ref||'_')+'/';return{
 'Supabase':[['Access tokens',SB+'account/tokens'],['API keys',p+'settings/api-keys'],['All projects',SB+'projects'],['New project','https://database.new'],['Project home',p],['Table editor',p+'editor'],['SQL editor',p+'sql/new'],['Auth users',p+'auth/users'],['Storage',p+'storage/buckets'],['Edge Functions',p+'functions'],['Logs',p+'logs/explorer'],['Database settings',p+'database/settings'],['Project settings',p+'settings/general'],['Billing',SB+'org/_/billing'],['Docs','https://supabase.com/docs'],['Status','https://status.supabase.com']],
 'GitHub':[['New limited token',GH+'settings/personal-access-tokens/new'],['New classic token',GH+'settings/tokens/new'],['Manage limited tokens',GH+'settings/personal-access-tokens'],['Manage classic tokens',GH+'settings/tokens'],['OAuth and developer apps',GH+'settings/developers'],['Authorized apps',GH+'settings/applications'],['SSH keys',GH+'settings/keys'],['New repository',GH+'new'],['Billing',GH+'settings/billing'],['Status','https://www.githubstatus.com']],
 'Vercel':[['Dashboard','https://vercel.com/dashboard'],['Access tokens','https://vercel.com/account/tokens'],['New project','https://vercel.com/new'],['Docs','https://vercel.com/docs'],['Status','https://www.vercel-status.com']]}};
const HUB_PERM=['Project Settings','Database','Migrations','Backups','API Keys','API Key Secrets','Auth Config','Storage','Storage Config','Edge Functions','Edge Function Secrets','Logs','Advisors','Development Branches','Projects (account-wide)','Organizations'];
const HUB_READ=['API Key Secrets','Storage','Logs','Advisors','Projects (account-wide)'];
const HUB_PRE={'AI builder':{'Project Settings':'Read',Database:'Read-write',Migrations:'Read-write','Edge Functions':'Read-write',Logs:'Read'},'Look only':{'Project Settings':'Read',Logs:'Read',Advisors:'Read'},'No access':{}};
function hub(){const d=hubGet(),all=hubLinks(d.ref);
 const row=(g,[l,u])=>{const id=g+':'+l;return `<div class="hb-link" data-t="${esc((g+' '+l).toLowerCase())}"><a href="${u}" target="_blank" rel="noopener">${l}<small>${g}</small></a><button data-fav="${id}" aria-label="Pin ${l}" aria-pressed="${d.fav.includes(id)}">${d.fav.includes(id)?'★':'☆'}</button></div>`};
 const pinned=Object.entries(all).flatMap(([g,a])=>a.filter(x=>d.fav.includes(g+':'+x[0])).map(x=>row(g,x))).join('');
 main(`<div id="hb"><h2>Hub</h2><div class="dim">Every important page, one tap away</div>
 <input id="hb-find" placeholder="Filter pages…" aria-label="Filter pages">
 ${pinned?`<h3>Pinned</h3><div class="hb-grid">${pinned}</div>`:''}
 <h3>Your Supabase project</h3><div class="card"><label for="hb-ref">Paste the project URL or ref so links open that project</label><input id="hb-ref" value="${esc(d.ref)}" autocapitalize="off" placeholder="https://abcd….supabase.co"></div>
 ${Object.entries(all).map(([g,a])=>`<h3>${g}</h3><div class="hb-grid">${a.map(x=>row(g,x)).join('')}</div>`).join('')}
 <h3>Supabase token checklist</h3><div class="card"><div class="hb-chips">${Object.keys(HUB_PRE).map(n=>`<button data-pre="${n}">${n}</button>`).join('')}</div>
 ${HUB_PERM.map(n=>`<label class="hb-perm">${n}<select data-perm="${n}">${(HUB_READ.includes(n)?['Off','Read']:['Off','Read','Read-write']).map(v=>`<option ${(d.perm[n]||'Off')==v?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}
 <p class="dim">Supabase cannot be pre-filled from here: start with No access, then select these.</p><button data-act="list">Copy checklist</button><a class="btn pri" href="${SB}account/tokens" target="_blank" rel="noopener">Open Supabase tokens ↗</a></div>
 <h3>Supabase key box</h3><div class="card"><div class="hb-red"><b>⚠️ New tokens are shown only once.</b> Copy it right away. Saved items are NOT encrypted, and Automate scripts can read them. Secret and service_role keys are refused.</div>
 <label>Label<input id="hb-name" placeholder="My project"></label><label>Access token, publishable key or project URL<input id="hb-key" type="password" autocomplete="off"></label><button class="pri" data-act="save">Save in app</button>
 ${d.keys.map((k,i)=>`<div class="hb-item"><b>${esc(k.name)}</b><span class="dim">••••${esc(k.value.slice(-4))}</span><button data-copy="${i}">Copy</button><button class="dan" data-del="${i}">Remove</button></div>`).join('')}</div></div>`);
 const box=$('#hb');
 box.oninput=e=>{if(e.target.id=='hb-find'){const q=e.target.value.toLowerCase();box.querySelectorAll('.hb-link').forEach(x=>x.hidden=!x.dataset.t.includes(q))}};
 box.onchange=e=>{const n=hubGet(),t=e.target;if(t.dataset.perm){n.perm[t.dataset.perm]=t.value;hubSet(n)}
  if(t.id=='hb-ref'){const v=t.value.trim(),m=v.match(/(?:^|\/)([a-z0-9]{20})(?:$|[./?])/);if(v&&!m)return toast('That does not look like a project URL or ref',1);n.ref=m?m[1]:'';if(hubSet(n))hub()}};
 box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const n=hubGet(),{fav,pre,act,copy,del}=b.dataset;
  const put=async(t,ok)=>{try{await navigator.clipboard.writeText(t);toast(ok)}catch{toast('Copy was blocked',1)}};
  if(fav){n.fav=n.fav.includes(fav)?n.fav.filter(x=>x!=fav):[...n.fav,fav];const y=scrollY;hubSet(n);hub();scrollTo(0,y)}
  if(pre){n.perm={...HUB_PRE[pre]};hubSet(n);box.querySelectorAll('[data-perm]').forEach(s=>s.value=n.perm[s.dataset.perm]||'Off')}
  if(act=='list')put(HUB_PERM.filter(p=>n.perm[p]&&n.perm[p]!='Off').map(p=>p+': '+n.perm[p]).join('\n')||'No access','Checklist copied');
  if(act=='save'){const v=$('#hb-key').value.trim();if(hubSecret(v))return toast('Secret keys are not allowed here. Keep them on your server.',1);if(!/^(sbp_|sb_publishable_|https:\/\/[a-z0-9]+\.supabase\.co)/.test(v))return toast('Paste an access token, publishable key or project URL',1);
   n.keys.unshift({name:$('#hb-name').value.trim()||'Supabase',value:v});if(hubSet(n)){const y=scrollY;hub();scrollTo(0,y);toast('Saved')}}
  if(copy)put(n.keys[copy].value,'Copied');
  if(del&&confirm('Remove this saved item? A token stays active until revoked on Supabase.')){n.keys.splice(+del,1);hubSet(n);hub()}}}
const hubSecret=v=>{if(v.startsWith('sb_secret_'))return true;if(!v.startsWith('eyJ'))return false;try{return atob(v.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')).includes('service_role')}catch{return true}};
/* AI prompt: optional Supabase details */
const hubBuild=aiBuild;
aiBuild=function(mask){const text=hubBuild(mask);if(!$('#ai-sb')?.checked)return text;const d=hubGet();
 const info=['Supabase details:',d.ref&&`Project URL: https://${d.ref}.supabase.co`,...d.keys.map(k=>`${k.name}: ${mask&&!k.value.startsWith('http')?'•••••••• (hidden in preview)':k.value}`),'Ask me before changing or deleting database data. Never repeat tokens.'].filter(Boolean).join('\n');
 const at=text.lastIndexOf('My task: ');return text.slice(0,at)+info+'\n\n'+text.slice(at)};
const hubAuto=auto;
auto=function(){hubAuto();$('#ai-token')?.insertAdjacentHTML('beforebegin','<label class="ai-tick"><input type="checkbox" id="ai-sb" onchange="if(this.checked&&!confirm(\'Saved Supabase keys and tokens will be copied into the prompt. Anyone who can read that chat can use them. Continue?\'))this.checked=false;aiShow()"><span>Add Supabase details</span></label>')};
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/hub.css?v=1'}));
