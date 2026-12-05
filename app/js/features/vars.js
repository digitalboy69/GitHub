/* ---------- Variables: 3 token slots, your own variables, and an editable AI prompt template ---------- */
(()=>{
const KEY='gp.vars',TPL='gp.aitemplate',PAT='https://github.com/settings/personal-access-tokens/new?description=GitPilot&expires_in=90&';
const SLOTS=[['full','Full access','Every permission. For yourself only.',PAT+'name=GitPilot-full&'+'contents=write&pull_requests=write&issues=write&actions=write&workflows=write&administration=write&pages=write&deployments=write&environments=write&secrets=write&actions_variables=write&repository_hooks=write&statuses=write&discussions=write'],
 ['rw','Read & write','Code, pull requests, issues and Actions. No admin control.',PAT+'name=GitPilot-readwrite&contents=write&pull_requests=write&issues=write&actions=write&workflows=write'],
 ['read','Read only','Read everything, including private repos. Cannot change anything.',PAT+'name=GitPilot-readonly&contents=read&pull_requests=read&issues=read&actions=read&pages=read&deployments=read&environments=read&discussions=read&statuses=read']];
const load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));return{tokens:{},vars:[],...d}}catch{return{tokens:{},vars:[]}}};
const save=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch{toast('Could not save in this browser',1);return false}};
const tpl=()=>{try{return JSON.parse(localStorage.getItem(TPL))||{}}catch{return{}}};
const repoNow=()=>(typeof libTarget!='undefined'&&S.view=='auto'&&libTarget)||S.repo?.full_name||'';
const slotToken=s=>load().tokens[s]||'';
window.gpToken=slotToken;
window.gpVars=extra=>{const d=load(),r=repoNow(),b=(typeof R!='undefined'&&R||[]).find(x=>x.full_name==r)?.default_branch||S.repo?.default_branch||'main',t=new Date().toISOString();
 const v={repo:r,owner:r.split('/')[0]||S.user?.login||'',name:r.split('/')[1]||'',repo_url:r?'https://github.com/'+r:'',branch:b,user:S.user?.login||'',date:t.slice(0,10),time:t.slice(11,16),token_full:d.tokens.full||'',token_rw:d.tokens.rw||'',token_read:d.tokens.read||''};
 d.vars.forEach(x=>v[x.name]=x.value);return{...v,...extra}};
const secretNames=()=>new Set(['token','token_full','token_rw','token_read',...load().vars.filter(x=>x.secret).map(x=>x.name)]);
window.gpResolve=(text,extra,mask)=>{const v=window.gpVars(extra),sec=secretNames(),unknown=[];
 const pass=t=>t.replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g,(m,n)=>{if(!(n in v)){unknown.push(n);return m}const val=String(v[n]);return mask&&sec.has(n)&&val?'••••••••':val});
 let out=text;for(let i=0;i<3;i++){const next=pass(out);if(next===out)break;out=next}return{text:out,unknown:[...new Set(unknown)]}};
const DEF_TPL=()=>`${AI_RULES}\n\nRepository: {{repo_url}} (default branch: {{branch}})\nGitHub API: https://api.github.com/repos/{{repo}}\nSend this header: Authorization: Bearer {{token}}\n\nMy task: {{task}}`;
const copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t);toast(ok||'Copied')}catch{toast('Copy was blocked',1)}};
const mask=s=>s?'••••'+s.slice(-4):'';
/* ----- Variables screen ----- */
window.vars=function(){const d=load(),v=window.gpVars(),builtin=['repo','owner','name','branch','repo_url','user','date','time'];
 main(`<div id="vr"><h2>Variables</h2><div class="dim">Save once, use everywhere</div>
 <h3>Access tokens</h3><div class="vr-red"><b>⚠️ Tokens are saved in this browser without encryption.</b> Anyone who can use this phone or run a script here can read them. GitHub shows a new token only once.</div>
 ${SLOTS.map(([k,n,desc,url])=>`<div class="card vr-slot"><b>${n}</b><div class="dim">${desc}</div>
  ${d.tokens[k]?`<div class="vr-saved">✅ Saved <code>${mask(d.tokens[k])}</code></div><div class="vr-row"><button data-a="copy" data-k="${k}">Copy</button><button data-a="replace" data-k="${k}">Replace</button><button class="dan" data-a="rm" data-k="${k}">Remove</button></div>`:`<input type="password" id="vr-t-${k}" autocomplete="off" placeholder="github_pat_…"><div class="vr-row"><button data-a="paste" data-k="${k}">📋 Paste</button><button class="pri" data-a="savet" data-k="${k}">Save</button></div>`}
  <a href="${url}" target="_blank" rel="noopener">Create this token on GitHub ↗</a></div>`).join('')}
 <p class="dim">For private repos choose <b>All repositories</b> on GitHub’s page. Placeholders: <code>{{token_full}}</code> <code>{{token_rw}}</code> <code>{{token_read}}</code></p>
 <h3>My variables</h3><div class="card"><label>Name (letters, numbers, _)<input id="vr-n" autocapitalize="off" placeholder="site_repo"></label><label>Value<input id="vr-v" autocapitalize="off" placeholder="owner/repo"></label><label class="vr-chk"><input type="checkbox" id="vr-s"> Secret (hidden in previews)</label><button class="pri" data-a="addv">Save variable</button></div>
 ${d.vars.map((x,i)=>`<div class="card vr-var"><div><code data-a="ph" data-n="${esc(x.name)}">{{${esc(x.name)}}}</code>${x.secret?' <span class="tag warn">secret</span>':''}<div class="dim">${x.secret?mask(x.value):esc(x.value)}</div></div><div class="vr-row"><button data-a="editv" data-i="${i}">Edit</button><button class="dan" data-a="delv" data-i="${i}">Delete</button></div></div>`).join('')}
 <h3>Built-in variables</h3><div class="card vr-built">${builtin.map(n=>`<div data-a="ph" data-n="${n}"><code>{{${n}}}</code><span>${esc(v[n]||'—')}</span></div>`).join('')}<p class="dim">Tap one to copy its placeholder. <code>{{repo}}</code> is the repo you are working in. In Automate scripts use <code>gp.vars.name</code>.</p></div></div>`)};
document.addEventListener('click',async e=>{const b=e.target.closest('#vr [data-a]');if(!b)return;const a=b.dataset.a,k=b.dataset.k,d=load(),q=s=>$('#vr '+s);
 if(a=='ph')return copy(`{{${b.dataset.n}}}`,'Placeholder copied');
 if(a=='paste'){const t=(await navigator.clipboard.readText()).trim();if(t)q('#vr-t-'+k).value=t;return}
 if(a=='savet'){const t=q('#vr-t-'+k).value.trim();if(!/^(github_pat_|gh[a-z]_)\w+$/.test(t))return toast('That does not look like a GitHub token',1);d.tokens[k]=t;if(save(d)){toast('Saved');vars()}return}
 if(a=='copy')return copy(d.tokens[k],'Token copied');
 if(a=='replace'){delete d.tokens[k];if(save(d))vars();return}
 if(a=='rm'){if(await uiConfirm('Remove this saved token from the app? It stays active on GitHub until you revoke it there.',{danger:true,ok:'Remove'})){delete d.tokens[k];if(save(d))vars()}return}
 if(a=='addv'){const n=q('#vr-n').value.trim(),val=q('#vr-v').value;if(!/^[A-Za-z][A-Za-z0-9_]{0,40}$/.test(n))return toast('Name: start with a letter, then letters, numbers or _',1);
  if(['repo','owner','name','branch','repo_url','user','date','time','token','task','token_full','token_rw','token_read'].includes(n))return toast('That name is built in. Choose another.',1);
  d.vars=[...d.vars.filter(x=>x.name!=n),{name:n,value:val,secret:q('#vr-s').checked}];if(save(d)){toast('Saved');vars()}return}
 if(a=='editv'){const x=d.vars[b.dataset.i],nv=await uiPrompt(`New value for {{${x.name}}}`,{value:x.value,title:'Edit variable'});if(nv!==null){x.value=nv;if(save(d))vars()}return}
 if(a=='delv'){const x=d.vars[b.dataset.i];if(await uiConfirm(`Delete {{${x.name}}}?`,{danger:true,ok:'Delete'})){d.vars.splice(b.dataset.i,1);if(save(d))vars()}}});
/* ----- AI prompt card: token dropdown, editable template, variables ----- */
const vBuild=aiBuild,vTick=aiTick;
function slotNow(){return $('#ai-slot')?.value||''}
function tokenNow(){return slotToken(slotNow())||$('#ai-token')?.value.trim()||S.token}
aiBuild=function(m){const slot=slotNow(),tf=$('#ai-token');let old;if(slot&&tf){old=tf.value;tf.value=slotToken(slot)}
 try{const t=tpl(),useTpl=$('#ai-usetpl')?.checked,extra={task:aiTask,token:tokenNow()};
  if(useTpl)return window.gpResolve(t.text||DEF_TPL(),{...extra,rules:AI_RULES},m).text;
  return window.gpResolve(vBuild(m),extra,m).text}finally{if(old!==undefined)tf.value=old}};
aiTick=async function(box){const slot=slotNow(),tf=$('#ai-token');let old;if(box.id=='ai-api'&&slot&&tf){old=tf.value;tf.value=slotToken(slot)}try{return await vTick(box)}finally{if(old!==undefined)tf.value=old}};
const showOrig=aiShow;
aiShow=function(){showOrig();const u=$('#ai-unk'),a=$('#ai-tpl');if(u&&a){const r=window.gpResolve(a.value,{task:'',token:''},true).unknown;u.textContent=r.length?'Unknown variables: '+[...new Set(r)].map(x=>'{{'+x+'}}').join(', '):''}};
const aiAuto=auto;
auto=function(){aiAuto();const card=$('.card.ai');if(!card||$('#ai-slot'))return;const d=load(),t=tpl();
 const dd=`<label for="ai-slot">Token to share with the AI</label><select id="ai-slot"><option value="">Login or limited AI token</option>${SLOTS.map(([k,n])=>`<option value="${k}" ${d.tokens[k]?'':'disabled'}>${n}${d.tokens[k]?'':' (not saved)'}</option>`).join('')}</select>
 <details id="ai-tplbox"><summary>✎ My prompt template</summary><label class="vr-chk"><input type="checkbox" id="ai-usetpl" ${t.on?'checked':''}> Use my template instead of the tick boxes</label>
 <textarea id="ai-tpl" rows="9" spellcheck="false">${esc(t.text||DEF_TPL())}</textarea><div class="vr-chips" id="ai-chips">${['task','repo','repo_url','owner','name','branch','token','token_full','token_rw','token_read','user','date',...d.vars.map(x=>x.name)].map(n=>`<button type="button" data-ins="${esc(n)}">{{${esc(n)}}}</button>`).join('')}</div>
 <div class="vr-row"><button id="ai-tsave" class="pri">Save template</button><button id="ai-treset">Reset</button></div><p class="dim" id="ai-unk"></p><button type="button" onclick="go('vars')">🧩 Manage tokens and variables</button></details>`;
 card.querySelector('#ai-token').insertAdjacentHTML('beforebegin',dd);
 const area=$('#ai-tpl'),box=$('#ai-tplbox'),persist=()=>{try{localStorage.setItem(TPL,JSON.stringify({text:area.value,on:$('#ai-usetpl').checked}))}catch{toast('Could not save',1)}};
 $('#ai-slot').onchange=()=>{$('#ai-api').checked=false;aiShow()};
 $('#ai-usetpl').onchange=()=>{persist();aiShow()};
 $('#ai-tsave').onclick=()=>{persist();toast('Template saved');aiShow()};
 $('#ai-treset').onclick=async()=>{if(await uiConfirm('Replace your template with the default one?',{ok:'Reset'})){area.value=DEF_TPL();persist();aiShow()}};
 area.oninput=()=>{persist();aiShow()};
 $('#ai-chips').onclick=e=>{const b=e.target.closest('[data-ins]');if(!b)return;const s=area.selectionStart??area.value.length,p=`{{${b.dataset.ins}}}`;area.setRangeText(p,s,area.selectionEnd??s,'end');area.focus();persist();aiShow()};
 aiShow()};
/* Automate scripts can read variables */
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/vars.css?v=1'}));
})();
