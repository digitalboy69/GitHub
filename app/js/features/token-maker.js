/* ---------- Token maker: choose permissions, generate on GitHub, optionally save here ---------- */
(()=>{
const REPO='contents:Contents (code and files)|pull_requests:Pull requests|issues:Issues|actions:Actions runs|workflows:Workflow files:w|administration:Administration (create, delete, settings)|pages:Pages|deployments:Deployments|environments:Environments|secrets:Actions secrets|actions_variables:Actions variables|repository_hooks:Webhooks|statuses:Commit statuses|discussions:Discussions|merge_queues:Merge queues|security_events:Code scanning alerts|vulnerability_alerts:Dependabot alerts|dependabot_secrets:Dependabot secrets|secret_scanning_alerts:Secret scanning alerts|repository_advisories:Security advisories|repository_custom_properties:Custom properties|codespaces:Codespaces|codespaces_secrets:Codespaces secrets:w';
const ACCT='gists:Gists:w|profile:Profile:w|starring:Starring|watching:Watching|followers:Followers|emails:Email addresses|keys:Git SSH keys|gpg_keys:GPG keys|git_signing_ssh_public_keys:SSH signing keys|blocking:Block users|interaction_limits:Interaction limits|codespaces_user_secrets:Codespaces user secrets';
const parse=(s,acct)=>s.split('|').map(x=>{const [k,label,m]=x.split(':');return{k,label,acct,modes:m?['',({w:'write',r:'read'})[m]]:['','read','write']}});
const ALL=[...parse(REPO),...parse(ACCT,true)];
const PRESETS={'AI helper':'contents:write,pull_requests:write','Read only':'contents:read,issues:read,pull_requests:read,actions:read','GitPilot app':'contents:write,pull_requests:write,issues:write,actions:write,workflows:write','Full access':ALL.map(x=>x.k+':'+x.modes.at(-1)).join(),'Clear':''};
const set=s=>Object.fromEntries(s?s.split(',').map(x=>x.split(':')):[]);
const st={name:'GitPilot token',days:7,owner:'',p:set(PRESETS['AI helper'])};
const vault=()=>{try{const a=JSON.parse(localStorage.getItem('gp.vault'));return Array.isArray(a)?a:[]}catch{return[]}};
const keep=a=>{try{localStorage.setItem('gp.vault',JSON.stringify(a));list();return true}catch{say('Could not save: browser storage is blocked or full.',1);return false}};
const d=document.createElement('dialog');d.id='tm-dlg';document.body.append(d);
const q=s=>d.querySelector(s);
function say(t,bad){const m=q('#tm-msg');m.textContent=t;m.className=bad?'bad show':'show';clearTimeout(say.t);say.t=setTimeout(()=>m.className='',4000)}
const chosen=()=>ALL.filter(x=>st.p[x.k]&&!(x.acct&&otherOwner()));
const otherOwner=()=>st.owner&&st.owner.toLowerCase()!=(S.user?.login||'').toLowerCase();
function url(){const u=new URL('https://github.com/settings/personal-access-tokens/new'),a=u.searchParams;a.set('name',st.name.trim());a.set('description','Created with GitPilot Token maker');a.set('expires_in',st.days);if(st.owner)a.set('target_name',st.owner);chosen().forEach(x=>a.set(x.k,st.p[x.k]));return u.href}
const valid=()=>!st.name.trim()?'Enter a token name.':st.name.trim().length>40?'Name must be 40 characters or fewer.':st.days!='none'&&!(Number.isInteger(+st.days)&&st.days>=1&&st.days<=366)?'Expiry must be 1 to 366 days.':'';
function update(){
 d.querySelectorAll('[data-day]').forEach(b=>b.classList.toggle('sel',b.dataset.day==String(st.days)));
 d.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('sel',(st.p[b.dataset.k]||'')==b.dataset.v));
 const c=chosen(),w=c.filter(x=>st.p[x.k]=='write').length;
 q('#tm-sum').textContent=`${c.length} permissions (${w} write) · ${st.days=='none'?'never expires':'expires in '+st.days+' days'}`;
 const risk=[st.p.administration=='write'&&'Administration: write can DELETE repositories.',st.days=='none'&&'A token that never expires stays dangerous until you delete it.',w>6&&'This token is very powerful. Do not share it with an AI.',otherOwner()&&Object.keys(st.p).some(k=>ALL.find(x=>x.k==k)?.acct)&&'Account permissions are left out for another owner.'].filter(Boolean);
 q('#tm-risk').textContent=risk.join(' ');q('#tm-go').href=url()}
const rows=acct=>ALL.filter(x=>!!x.acct==acct).map(x=>`<div class="tm-row"><span>${x.label}</span><div class="tm-seg">${x.modes.map(m=>`<button data-k="${x.k}" data-v="${m}">${m?m[0].toUpperCase()+m.slice(1):'Off'}</button>`).join('')}</div></div>`).join('');
function list(){const box=q('#tm-list');if(!box)return;box.innerHTML=vault().map((t,i)=>`<div class="tm-item"><b>${esc(t.name)}</b><div class="dim">••••${esc(t.token.slice(-4))} · saved ${esc(t.at)}</div><div class="tm-tools"><button data-act="copy" data-i="${i}">Copy</button><button data-act="ai" data-i="${i}">Use for AI</button><button data-act="login" data-i="${i}">Use to log in</button><button class="dan" data-act="del" data-i="${i}">Remove</button></div></div>`).join('')||'<p class="dim">No tokens saved here yet.</p>'}
function open(){d.innerHTML=`<header class="tm-head"><b>🔑 Token maker</b><button data-act="close" aria-label="Close">✕</button></header>
 <section><h3>1 · Name and time</h3><label>Token name<input id="tm-name" maxlength="40" value="${esc(st.name)}"></label>
 <div class="tm-chips">${[[1,'1 day'],[7,'7 days'],[30,'30 days'],[90,'90 days'],[366,'1 year'],['none','Never']].map(([v,l])=>`<button data-day="${v}">${l}</button>`).join('')}</div>
 <label>Or custom days (1–366)<input id="tm-days" type="number" min="1" max="366" inputmode="numeric"></label>
 <label>Organisation (blank = your account)<input id="tm-owner" value="${esc(st.owner)}" autocapitalize="off"></label></section>
 <section><h3>2 · Permissions</h3><div class="tm-chips">${Object.keys(PRESETS).map(n=>`<button data-preset="${n}">${n}</button>`).join('')}</div>
 <details open><summary>Repository</summary>${rows(false)}</details><details><summary>Account</summary>${rows(true)}</details><p class="dim">GitHub adds read-only Metadata automatically.</p></section>
 <section><h3>3 · Generate on GitHub</h3><p id="tm-sum"></p>
 <div class="tm-red"><b>⚠️ GitHub shows your token only ONCE.</b><br>Copy it before you leave that page. If you miss it, it is gone and you must make a new one. Keep it somewhere safe, such as a password manager, or save it below.<p id="tm-risk"></p></div>
 <ol><li>Choose <b>Repository access</b> (pick only the repos you need).</li><li>Check the permissions.</li><li>Tap <b>Generate token</b>, copy it and come back.</li></ol>
 <a id="tm-go" class="btn pri" target="_blank" rel="noopener">Generate on GitHub ↗</a></section>
 <section id="tm-save"><h3>4 · Save it here (optional)</h3><div class="tm-red">Saved tokens are NOT encrypted. Anyone using this browser, and any Automate script, can read them.</div>
 <label>Label<input id="tm-label" value="${esc(st.name)}"></label><label>New token<input id="tm-token" type="password" autocomplete="off" placeholder="github_pat_…"></label>
 <div class="tm-tools"><button data-act="paste">📋 Paste</button><button class="pri" data-act="save">Save in app</button></div><div id="tm-list"></div><p class="dim">Remove only deletes the copy here. Revoke a token on GitHub.</p></section><div id="tm-msg" role="status"></div>`;
 list();update();d.showModal();d.scrollTop=0}
d.oninput=e=>{const i=e.target;if(i.id=='tm-name')st.name=i.value;else if(i.id=='tm-owner')st.owner=i.value.trim();else if(i.id=='tm-days'&&i.value)st.days=+i.value;else return;update()};
let left=false;
d.onclick=async e=>{
 if(e.target.closest('#tm-go')){const bad=valid();if(bad){e.preventDefault();say(bad,1)}else{left=true;q('#tm-label').value=st.name}return}
 const b=e.target.closest('button');if(!b)return;const {day,preset,k,v,act,i}=b.dataset;
 if(day){st.days=day=='none'?day:+day;q('#tm-days').value='';return update()}
 if(preset){st.p=set(PRESETS[preset]);return update()}
 if(k){v?st.p[k]=v:delete st.p[k];return update()}
 const t=vault()[i];
 if(act=='close')return d.close();
 if(act=='paste'){try{q('#tm-token').value=(await navigator.clipboard.readText()).trim()}catch{say('Paste blocked. Long-press the box and choose Paste.',1)}return}
 if(act=='save'){const token=q('#tm-token').value.trim(),name=q('#tm-label').value.trim()||'Token';if(!/^(github_pat_|gh[a-z]_)\w+$/.test(token))return say('That does not look like a GitHub token.',1);
  if(keep([{name,token,at:new Date().toLocaleDateString()},...vault().filter(x=>x.name!=name&&x.token!=token)])){q('#tm-token').value='';say('Saved in this browser.')}return}
 if(!t)return;
 if(act=='copy'){try{await navigator.clipboard.writeText(t.token);say('Token copied.')}catch{say('Copy was blocked.',1)}}
 if(act=='ai'){if(!S.user)return say('Log in first.',1);try{localStorage.setItem(aiKey(),t.token)}catch{return say('Could not save.',1)}const f=$('#ai-token');if(f){f.value=t.token;$('#ai-api').checked=false;aiShow()}say('Set as your AI token.')}
 if(act=='login'){const f=$('#tk');if(!f)return say('Tap Disconnect first, then open Token maker on the login screen.',1);f.value=t.token;d.close()}
 if(act=='del'&&await uiConfirm(`Remove "${t.name}" from this app?`))keep(vault().filter((_,n)=>n!=i))};
addEventListener('visibilitychange',()=>{if(left&&!document.hidden&&d.open){left=false;q('#tm-save').scrollIntoView({behavior:'smooth'});say('Welcome back. Paste your new token to save it.')}});
const button=()=>{const b=document.createElement('button');b.type='button';b.className='tm-open';b.textContent='⚡ New token';b.onclick=open;return b};
const old=auto;
auto=function(){old();const f=$('#ai-token');f?f.after(button()):$('#main .al-box')?.before(button())};
new MutationObserver(()=>{const f=$('#tk');if(f&&!$('#app .tm-open'))f.closest('.row').after(button())}).observe($('#app'),{childList:true,subtree:true});
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/token-maker.css?v=1'}));
})();
