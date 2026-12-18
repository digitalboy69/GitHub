/* ---------- More API features: Inbox, Stars, Gists, dashboard account card ---------- */
(()=>{
const TOKEN_URL='https://github.com/settings/tokens/new?scopes=repo,notifications,gist,read:org&description=GitPilot';
const needs=(what,e)=>`<div class="card warn mp-need"><b>${what} needs more access.</b><div class="dim">${esc(e.message)}</div><p>Fine-grained tokens cannot use every GitHub feature. A classic token with <code>repo</code>, <code>notifications</code> and <code>gist</code> works everywhere.</p><a class="btn pri" href="${TOKEN_URL}" target="_blank" rel="noopener">Create a classic token ↗</a></div>`;
const gl=u=>(u||'').replace('https://api.github.com/repos/','https://github.com/').replace('/pulls/','/pull/').replace('/commits/','/commit/');
const seg=(items,cur,fn)=>`<div class="mp-seg" role="tablist">${items.map(([k,l])=>`<button role="tab" aria-selected="${k==cur}" class="${k==cur?'on':''}" onclick="${fn}('${k}')">${l}</button>`).join('')}</div>`;
const REASON={mention:'Mentioned you',team_mention:'Team mention',review_requested:'Review requested',assign:'Assigned to you',author:'You opened this',comment:'New comment',ci_activity:'CI activity',subscribed:'Watching',state_change:'State changed',security_alert:'Security alert',manual:'Subscribed',invitation:'Invitation'};
const KIND={Issue:'◉',PullRequest:'⑂',Release:'🏷',Commit:'●',Discussion:'💬',CheckSuite:'✔',RepositoryVulnerabilityAlert:'⚠'};

/* ---- Inbox ---- */
let inb={all:false,part:false};
window.inbox=async function(){
 let n;try{n=await gh('/notifications?per_page=50'+(inb.all?'&all=true':'')+(inb.part?'&participating=true':''))}catch(e){return main('<h2>Inbox</h2>'+needs('Notifications',e))}
 cache.nt=n;const unread=n.filter(x=>x.unread).length;
 main(`<h2>Inbox</h2><div class="dim">Mentions, reviews and updates from GitHub</div>
 <div class="mp-bar">${seg([['unread','Unread'],['all','All']],inb.all?'all':'unread','inboxSet')}<label class="mp-chk"><input type="checkbox" ${inb.part?'checked':''} onchange="inb_part(this.checked)"> Only me</label><span class="sp"></span><button onclick="inbox()" aria-label="Refresh">⟳</button><button class="pri" onclick="inboxAll()" ${unread?'':'disabled'}>✓ Mark all read</button></div>
 <div class="list mp-list">${n.map((x,i)=>`<div class="item mp-n ${x.unread?'unread':''}" onclick="inboxOpen(${i})"><span class="mp-k">${KIND[x.subject.type]||'•'}</span><div class="g"><b>${esc(x.subject.title)}</b><div class="dim">${esc(x.repository.full_name)} · ${esc(REASON[x.reason]||x.reason)} · ${ago(x.updated_at)}</div></div>${x.unread?`<button class="mp-ic" title="Mark as read" aria-label="Mark as read" onclick="event.stopPropagation();inboxRead(${i})">✓</button>`:''}</div>`).join('')||'<div class="item dim">You are all caught up. 🎉</div>'}</div>`)};
window.inboxSet=k=>{inb.all=k=='all';inbox()};window.inb_part=v=>{inb.part=v;inbox()};
window.inboxRead=async i=>{try{await gh('/notifications/threads/'+cache.nt[i].id,{method:'PATCH'});toast('Marked as read');inbox()}catch(e){toast(e.message,1)}};
window.inboxOpen=async i=>{const x=cache.nt[i];window.open(gl(x.subject.url)||x.repository.html_url,'_blank','noopener');if(x.unread)gh('/notifications/threads/'+x.id,{method:'PATCH'}).then(inbox).catch(()=>{})};
window.inboxAll=async()=>{if(!await uiConfirm('Mark every notification as read?'))return;try{await gh('/notifications',{method:'PUT',body:{last_read_at:new Date().toISOString(),read:true}});toast('All caught up');inbox()}catch(e){toast(e.message,1)}};

/* ---- Stars ---- */
window.stars=async function(){
 let s;try{s=await gh('/user/starred?per_page=100&sort=created')}catch(e){return main('<h2>Stars</h2>'+needs('Starred repositories',e))}
 cache.st=s;
 main(`<h2>Stars</h2><div class="dim">${s.length} starred repositor${s.length==1?'y':'ies'}</div><div class="mp-bar"><input id="stq" type="search" placeholder="Search your stars" aria-label="Search your stars" oninput="starsPaint()"></div><div class="list mp-list" id="stl"></div>`);starsPaint()};
window.starsPaint=()=>{const q=($('#stq')?.value||'').toLowerCase(),l=$('#stl');if(!l)return;const rows=cache.st.map((r,i)=>[r,i]).filter(([r])=>!q||(r.full_name+' '+(r.description||'')).toLowerCase().includes(q));
 l.innerHTML=rows.map(([r,i])=>`<div class="item" onclick="starsOpen(${i})"><span class="mp-k">★</span><div class="g"><b>${esc(r.full_name)}</b><div class="dim">${esc(r.description||'No description')}</div><div class="dim">${r.language?esc(r.language)+' · ':''}★ ${r.stargazers_count}</div></div><button class="mp-ic" title="Unstar" aria-label="Unstar ${esc(r.name)}" onclick="event.stopPropagation();starsOff(${i})">Unstar</button></div>`).join('')||'<div class="item dim">No starred repositories match.</div>'};
window.starsOpen=i=>window.open(cache.st[i].html_url,'_blank','noopener');
window.starsOff=async i=>{const r=cache.st[i];if(!await uiConfirm('Unstar '+r.full_name+'?'))return;try{await gh('/user/starred/'+r.full_name,{method:'DELETE'});toast('Unstarred');stars()}catch(e){toast(e.message,1)}};

/* ---- Gists ---- */
window.gists=async function(){
 let g;try{g=await gh('/gists?per_page=50')}catch(e){return main('<h2>Gists</h2>'+needs('Gists',e))}
 cache.g=g;
 main(`<h2>Gists</h2><div class="dim">Small snippets and scripts saved on GitHub</div><div class="row"><button class="pri" onclick="newGist()">＋ New gist</button><button onclick="newGist(true)">⚡ From my Automate script</button></div>
 <div class="list mp-list">${g.map((x,i)=>{const f=Object.keys(x.files);return `<div class="item" onclick="gistView(${i})"><span class="mp-k">📝</span><div class="g"><b>${esc(f[0]||'untitled')}${f.length>1?` <span class="dim">+${f.length-1}</span>`:''}</b><div class="dim">${esc(x.description||'No description')}</div><div class="dim">${ago(x.updated_at)}</div></div><span class="tag ${x.public?'':'warn'}">${x.public?'public':'secret'}</span></div>`}).join('')||'<div class="item dim">No gists yet. Tap New gist to save your first snippet.</div>'}</div>`)};
window.newGist=fromScript=>form('New gist',[{l:'Description',n:'d',p:'What is this for?'},{l:'File name',n:'f',v:fromScript?'script.js':'snippet.txt'},{l:'Content',n:'c',t:'area',v:fromScript?(cache.sc||''):''},{l:'Visibility',n:'v',t:'select',o:['secret','public'],v:'secret'}],async v=>{
 if(!v.c)throw Error('Add some content first');if(!v.f)throw Error('Give the file a name');
 const r=await gh('/gists',{method:'POST',body:{description:v.d,public:v.v=='public',files:{[v.f]:{content:v.c}}}});toast('Gist created');gists()},'Create gist');
window.gistView=async i=>{const x=cache.g[i];main('<div class="sk"></div>');
 try{const g=await gh('/gists/'+x.id);cache.gd=g;const files=Object.values(g.files);
  main(`<h2>${esc(files[0]?.filename||'Gist')}</h2><div class="dim">${esc(g.description||'')} · <span class="tag ${g.public?'':'warn'}">${g.public?'public':'secret'}</span> · ${ago(g.updated_at)}</div>
  <div class="row"><button onclick="gists()">← All gists</button><a class="btn" href="${esc(g.html_url)}" target="_blank" rel="noopener">Open on GitHub ↗</a><button class="dan" onclick="gistDel('${g.id}')">Delete</button></div>
  ${files.map((f,k)=>`<div class="card mp-file"><div class="mp-fh"><b>${esc(f.filename)}</b><span class="dim">${esc(f.language||'')} · ${f.size} B</span><span class="sp"></span><button onclick="gistCopy(${k})">Copy</button>${/\.(js|mjs|txt)$/.test(f.filename)?`<button class="pri" onclick="gistLoad(${k})">⚡ Load in Automate</button>`:''}</div><pre class="mp-code">${esc((f.content||'').slice(0,20000))}${(f.content||'').length>20000?'\n… truncated':''}</pre></div>`).join('')}`)}
 catch(e){main(`<div class="card bad">⚠ ${esc(e.message)}</div>`)}};
window.gistCopy=async k=>{try{await navigator.clipboard.writeText(Object.values(cache.gd.files)[k].content);toast('Copied')}catch{toast('Copy was blocked by the browser',1)}};
window.gistLoad=k=>{cache.sc=Object.values(cache.gd.files)[k].content;try{localStorage.setItem('gp.script',cache.sc)}catch{}go('auto');toast('Script loaded. Review it, then tap Run.')};
window.gistDel=async id=>{if(!await uiConfirm('Delete this gist permanently?',{danger:true}))return;try{await gh('/gists/'+id,{method:'DELETE'});toast('Gist deleted');gists()}catch(e){toast(e.message,1)}};

/* ---- Dashboard: shortcuts + account card ---- */
const _dash=dash;
dash=async function(){await _dash.apply(this,arguments);const ov=$('#ov');if(!ov||$('#mp-acct'))return;
 const first=ov.querySelector('h3');
 first?.insertAdjacentHTML('beforebegin',`<div class="mp-quick"><button onclick="go('inbox')"><span>🔔</span>Inbox<b id="mp-unread" hidden></b></button><button onclick="go('stars')"><span>⭐</span>Stars</button><button onclick="go('gists')"><span>📝</span>Gists</button></div>`);
 gh('/notifications?per_page=50').then(n=>{const c=n.length,b=$('#mp-unread');if(b&&c){b.hidden=false;b.textContent=c>=50?'50+':c}}).catch(()=>{});
 const [rate,orgs]=await Promise.all([gh('/rate_limit').catch(()=>null),gh('/user/orgs').catch(()=>[])]);
 if(!$('#ov'))return;const u=S.user,core=rate?.resources?.core;
 ov.insertAdjacentHTML('beforeend',`<h3>Account</h3><section class="card mp-acct" id="mp-acct"><div class="mp-grid"><div><b>${u.followers??'–'}</b><small>Followers</small></div><div><b>${u.following??'–'}</b><small>Following</small></div><div><b>${(u.public_gists??0)+(u.private_gists??0)}</b><small>Gists</small></div><div><b>${core?core.remaining.toLocaleString():'–'}</b><small>API calls left</small></div></div>${core?`<div class="mp-meter" role="img" aria-label="API budget"><i style="width:${Math.max(2,core.remaining/core.limit*100)}%"></i></div><div class="dim">GitHub allows ${core.limit.toLocaleString()} calls per hour. Resets at ${new Date(core.reset*1e3).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}.</div>`:''}${orgs.length?`<div class="mp-orgs">${orgs.map(o=>`<a href="https://github.com/${esc(o.login)}" target="_blank" rel="noopener"><img src="${esc(o.avatar_url)}" alt="">${esc(o.login)}</a>`).join('')}</div>`:''}</section>`)};
})();

/* ---- Router: teach go() the new screens ---- */
(()=>{const EXTRA={inbox:()=>inbox(),gists:()=>gists(),stars:()=>stars()},_go=go;
 go=function(v){if(!EXTRA[v])return _go.apply(this,arguments);S.view=v;S.repo=null;shell();main('<div class="sk"></div>');Promise.resolve(EXTRA[v]()).catch(err)}})();
