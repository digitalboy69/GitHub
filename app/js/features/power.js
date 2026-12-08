/* ---------- Power tools: release downloads, repo settings, code search, file moves, ZIP import ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/power.css?v=1'}));
const MB=1048576,LIMIT=50*MB,wait=ms=>new Promise(r=>setTimeout(r,ms)),fail=e=>toast(e.message,1);
const size=n=>n<MB?(n/1024).toFixed(1)+' KB':(n/MB).toFixed(1)+' MB';
const save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e4)};
const b64=s=>{const bin=atob(s.replace(/\n/g,'')),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
/* ===== 1. Release downloads ===== */
const FLOW=`name: GitPilot release download
on:
  push:
    branches: ['gitpilot-dl/**']
permissions:
  contents: write
jobs:
  fetch:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Copy the release file into this branch
        env:
          GH_TOKEN: \${{ github.token }}
        run: |
          id="\${GITHUB_REF_NAME#gitpilot-dl/}"; id="\${id%%-*}"
          mkdir -p payload
          gh api -H "Accept: application/octet-stream" "repos/$GITHUB_REPOSITORY/releases/assets/$id" > payload/file.bin
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add payload
          git commit -m "GitPilot payload"
          git push origin "HEAD:$GITHUB_REF_NAME"
`;
function bar(text,pct){let p=$('#dl-panel');if(text==null)return p?.remove();if(!p){p=document.createElement('div');p.id='dl-panel';p.setAttribute('role','status');document.body.append(p)}
 p.innerHTML=`<b>${esc(text)}</b>${pct!=null?`<progress max="100" value="${pct}"></progress>`:''}`}
function direct(a){return new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('GET',a.url);x.responseType='blob';x.setRequestHeader('Authorization','Bearer '+S.token);x.setRequestHeader('Accept','application/octet-stream');
 x.onprogress=e=>bar('Downloading '+a.name,Math.floor(e.loaded/(e.total||a.size)*100));x.onload=()=>x.status<300?ok(x.response):no(Error('GitHub refused the download ('+x.status+')'));x.onerror=()=>no(Object.assign(Error('blocked'),{cors:true}));x.send()})}
async function relay(a){const base=rp(),id=a.id+'-'+Date.now(),ref='gitpilot-dl/'+id;bar('Preparing the download…');
 const t=(await gh(base+'/git/trees',{method:'POST',body:{tree:[{path:'.github/workflows/gitpilot-dl.yml',mode:'100644',type:'blob',content:FLOW}]}})).sha,c=await gh(base+'/git/commits',{method:'POST',body:{message:'GitPilot temporary download',tree:t,parents:[]}});
 try{await gh(base+'/git/refs',{method:'POST',body:{ref:'refs/heads/'+ref,sha:c.sha}})}catch(e){throw Error('Download not possible. The token needs Contents and Workflows write access. '+e.message)}
 try{for(let i=0;i<60;i++){await wait(4000);bar('Waiting for GitHub Actions… '+(i+1)*4+'s');const r=await gh(`${base}/git/ref/heads/${ref}`);
   if(r.object.sha!=c.sha){const cm=await gh(`${base}/git/commits/${r.object.sha}`),f=(await gh(`${base}/git/trees/${cm.tree.sha}?recursive=1`)).tree.find(x=>x.path=='payload/file.bin');if(!f)throw Error('The file was not copied. Check the Actions tab.');
    bar('Receiving the file…');const blob=await gh(`${base}/git/blobs/${f.sha}`);return new Blob([b64(blob.content)])}
   const run=(await gh(`${base}/actions/runs?branch=${encodeURIComponent(ref)}`).catch(()=>null))?.workflow_runs?.[0];if(run?.status=='completed'&&run.conclusion!='success')throw Error('The GitHub Action failed. Open the Actions tab to see why.')}
  throw Error('No result after 4 minutes. Check that Actions is enabled for this repo.')}
 finally{await gh(`${base}/git/refs/heads/${ref}`,{method:'DELETE'}).catch(()=>{})}}
window.rdl=async(i,k)=>{const rel=cache.r[i],a=rel.assets[k];
 if(!S.repo.private){const l=document.createElement('a');l.href=a.browser_download_url;l.download=a.name;l.rel='noopener';document.body.append(l);l.click();l.remove();return toast(/\.apk$/i.test(a.name)?'Download started. Open the file to install it.':'Download started')}
 try{let blob;
  try{blob=await direct(a)}catch(e){if(!e.cors)throw e;if(a.size>LIMIT){bar();await uiAlert(`This private file is ${size(a.size)}. The app can fetch up to 50 MB. Open it on GitHub instead.`,{title:'Too big for the app'});window.open(rel.html_url,'_blank');return}blob=await relay(a)}
  save(blob,a.name);toast(/\.apk$/i.test(a.name)?'Saved. Open the file to install it.':'Saved '+a.name)}catch(e){fail(e)}finally{bar()}};
const relOld=T.releases;
T.releases=async()=>{await relOld();document.querySelectorAll('#tb .up-file').forEach(row=>{if(row.querySelector('[data-dl]'))return;const m=(row.querySelector('[onclick*="upFile(\'copy\'"]')?.getAttribute('onclick')||'').match(/upFile\('copy',(\d+),(\d+)\)/);if(!m)return;
 const a=cache.r?.[m[1]]?.assets?.[m[2]];if(!a)return;const b=document.createElement('button');b.className='pri';b.dataset.dl=1;b.textContent=(/\.apk$/i.test(a.name)?'📲 ':'⬇ ')+'Download';b.setAttribute('onclick',`rdl(${m[1]},${m[2]})`);row.querySelector('button').before(b)})};
/* ===== 2. Repo settings ===== */
const api=(p,o)=>gh(rp()+p,o),ask=(m,o)=>uiPrompt(m,o);
T.settings=async()=>{const base=rp(),[r,topics,pages,collab,invites,vars,brs]=await Promise.all([gh(base),api('/topics').catch(()=>({names:[]})),api('/pages').catch(()=>null),api('/collaborators?affiliation=direct&per_page=50').catch(()=>null),api('/invitations').catch(()=>[]),api('/actions/variables?per_page=50').catch(()=>null),api('/branches?per_page=100').catch(()=>[])]);
 if(S.tab!='settings'||!$('#tb')||rp()!=base)return;S.repo=Object.assign(S.repo,r);
 const sw=(id,l,on)=>`<label class="pw-sw"><input type="checkbox" id="${id}" ${on?'checked':''}><span>${l}</span></label>`;
 $('#tb').innerHTML=`<div id="pw">
 <h3>General</h3><div class="card"><label>Description<input id="s-desc" value="${esc(r.description||'')}"></label><label>Website<input id="s-home" value="${esc(r.homepage||'')}" inputmode="url"></label><label>Topics (comma separated)<input id="s-top" value="${esc(topics.names.join(', '))}" autocapitalize="off"></label>
  <label>Default branch<select id="s-br">${brs.map(b=>`<option ${b.name==r.default_branch?'selected':''}>${esc(b.name)}</option>`).join('')||`<option>${esc(r.default_branch)}</option>`}</select></label>${sw('s-iss','Issues',r.has_issues)}${sw('s-wiki','Wiki',r.has_wiki)}${sw('s-proj','Projects',r.has_projects)}<button class="pri" data-s="save">Save changes</button></div>
 <h3>Visibility and name</h3><div class="card"><p>This repo is <b>${r.private?'private':'public'}</b>.</p><div class="pw-row"><button data-s="vis">Make ${r.private?'public':'private'}</button><button data-s="rename">Rename</button></div></div>
 <h3>GitHub Pages</h3><div class="card">${pages?`<p>${pages.status?'Status: <b>'+esc(pages.status)+'</b><br>':''}Published from <b>${esc(pages.source?.branch||'')}${esc(pages.source?.path||'')}</b></p><div class="pw-row"><a class="btn pri" href="${esc(pages.html_url)}" target="_blank" rel="noopener">Open site ↗</a><button data-s="copyurl" data-u="${esc(pages.html_url)}">Copy link</button><button class="dan" data-s="pagesoff">Turn off</button></div>`:`<p class="dim">Pages is off. Publish this repo as a website.</p><label>Branch<select id="s-pbr">${brs.map(b=>`<option ${b.name==r.default_branch?'selected':''}>${esc(b.name)}</option>`).join('')}</select></label><label>Folder<select id="s-ppath"><option value="/">/ (root)</option><option value="/docs">/docs</option></select></label><button class="pri" data-s="pageson">Turn on Pages</button>`}</div>
 <h3>People</h3><div class="card">${collab?collab.map(u=>`<div class="pw-line"><span><b>${esc(u.login)}</b> <em>${esc(u.role_name||'')}</em></span>${u.login==S.user.login?'':`<button class="dan" data-s="rmuser" data-u="${esc(u.login)}">Remove</button>`}</div>`).join(''):'<p class="dim">Only repo admins can see people.</p>'}${(invites||[]).map(v=>`<div class="pw-line"><span>Invited <b>${esc(v.invitee?.login||'')}</b> <em>${esc(v.permissions||'')}</em></span><button data-s="rminv" data-i="${v.id}">Cancel</button></div>`).join('')}
  ${collab?`<label>Invite by username<input id="s-inv" autocapitalize="off"></label><label>Permission<select id="s-perm"><option value="pull">Read</option><option value="triage">Triage</option><option value="push" selected>Write</option><option value="maintain">Maintain</option><option value="admin">Admin</option></select></label><button class="pri" data-s="invite">Send invitation</button>`:''}</div>
 <h3>Actions variables</h3><div class="card">${vars?vars.variables.map(v=>`<div class="pw-line"><span><code>${esc(v.name)}</code> <em>${esc(v.value.length>40?v.value.slice(0,40)+'…':v.value)}</em></span><span><button data-s="editvar" data-n="${esc(v.name)}" data-v="${esc(v.value)}">Edit</button><button class="dan" data-s="delvar" data-n="${esc(v.name)}">×</button></span></div>`).join('')||'<p class="dim">No variables yet.</p>':'<p class="dim">Variables are not available with this token.</p>'}${vars?'<button data-s="addvar">＋ Add variable</button>':''}<p class="dim">Secrets must be added on GitHub because they need special encryption.</p></div>
 <h3>Danger zone</h3><div class="card pw-danger"><p>Deleting a repo cannot be undone.</p><button class="dan" data-s="delrepo">Delete this repository</button></div></div>`};
const after=async m=>{toast(m);await T.settings()};
document.addEventListener('click',async e=>{const b=e.target.closest('#pw [data-s]');if(!b)return;const a=b.dataset.s,v=id=>$('#'+id)?.value.trim(),r=S.repo;
 try{
 if(a=='save'){await api('',{method:'PATCH',body:{description:v('s-desc'),homepage:v('s-home'),default_branch:v('s-br'),has_issues:$('#s-iss').checked,has_wiki:$('#s-wiki').checked,has_projects:$('#s-proj').checked}});await api('/topics',{method:'PUT',body:{names:v('s-top').split(',').map(x=>x.trim().toLowerCase().replace(/\s+/g,'-')).filter(Boolean)}});return after('Saved')}
 if(a=='vis'){if(await uiConfirm(r.private?'Make this repository PUBLIC? Everyone on the internet can see its code.':'Make this repository private? Public links and forks may stop working.',{danger:true,ok:'Change'})){await api('',{method:'PATCH',body:{private:!r.private}});return after('Visibility changed')}return}
 if(a=='rename'){const n=await ask('New repository name',{value:r.name,title:'Rename repository'});if(n&&n!=r.name){const x=await api('',{method:'PATCH',body:{name:n}});S.repo=Object.assign(S.repo,x);rv();toast('Renamed')}return}
 if(a=='copyurl')return navigator.clipboard.writeText(b.dataset.u).then(()=>toast('Link copied'));
 if(a=='pageson'){await api('/pages',{method:'POST',body:{source:{branch:v('s-pbr'),path:$('#s-ppath').value}}});return after('Pages is turning on. It can take a minute.')}
 if(a=='pagesoff'){if(await uiConfirm('Turn off GitHub Pages? The website stops working.',{danger:true,ok:'Turn off'})){await api('/pages',{method:'DELETE'});return after('Pages turned off')}return}
 if(a=='invite'){const u=v('s-inv');if(!u)return toast('Enter a username',1);await api(`/collaborators/${encodeURIComponent(u)}`,{method:'PUT',body:{permission:$('#s-perm').value}});return after('Invitation sent')}
 if(a=='rmuser'){if(await uiConfirm(`Remove ${b.dataset.u} from this repo?`,{danger:true,ok:'Remove'})){await api(`/collaborators/${encodeURIComponent(b.dataset.u)}`,{method:'DELETE'});return after('Removed')}return}
 if(a=='rminv'){await api('/invitations/'+b.dataset.i,{method:'DELETE'});return after('Invitation cancelled')}
 if(a=='addvar'){const n=await ask('Variable name (letters, numbers, _)',{title:'New variable'});if(!n)return;const val=await ask('Value for '+n,{title:'New variable'});if(val===null)return;await api('/actions/variables',{method:'POST',body:{name:n,value:val}});return after('Variable added')}
 if(a=='editvar'){const val=await ask('New value for '+b.dataset.n,{value:b.dataset.v,title:'Edit variable'});if(val===null)return;await api('/actions/variables/'+encodeURIComponent(b.dataset.n),{method:'PATCH',body:{name:b.dataset.n,value:val}});return after('Variable saved')}
 if(a=='delvar'){if(await uiConfirm(`Delete variable ${b.dataset.n}?`,{danger:true,ok:'Delete'})){await api('/actions/variables/'+encodeURIComponent(b.dataset.n),{method:'DELETE'});return after('Variable deleted')}return}
 if(a=='delrepo'){const t=await ask(`Type ${r.name} to delete it forever.`,{title:'Delete repository',placeholder:r.name,ok:'Delete'});if(t===r.name){await api('',{method:'DELETE'});toast('Repository deleted');go('repos')}else if(t!==null)toast('The name did not match',1)}
 }catch(err){fail(err)}});
/* ===== 3. Code and issue search ===== */
T.search=async()=>{$('#tb').innerHTML=`<div id="sr"><div class="card"><label>Search in ${esc(S.repo.name)}<input id="sr-q" placeholder="function name, text, error…" enterkeyhint="search"></label><div class="pw-row"><select id="sr-t"><option value="code">Code</option><option value="issues">Issues and PRs</option></select><button class="pri" data-r="go">Search</button></div><p class="dim">GitHub allows about 10 searches a minute.</p></div><div id="sr-out"></div></div>`;
 $('#sr-q').addEventListener('keydown',e=>{if(e.key=='Enter')$('#sr [data-r=go]').click()})};
const hi=(frag,ms)=>{let out='',at=0;(ms||[]).flatMap(m=>m.indices?[m.indices]:[]).sort((a,b)=>a[0]-b[0]).forEach(([s,e])=>{if(s>=at){out+=esc(frag.slice(at,s))+'<mark>'+esc(frag.slice(s,e))+'</mark>';at=e}});return out+esc(frag.slice(at))};
document.addEventListener('click',async e=>{const b=e.target.closest('#sr [data-r],#sr [data-p]');if(!b)return;
 if(b.dataset.p){S.path=b.dataset.p;S.tab='files';return rv()}
 const q=$('#sr-q').value.trim(),t=$('#sr-t').value,out=$('#sr-out');if(!q)return toast('Type something to search for',1);out.innerHTML='<div class="sk"></div>';
 try{const res=await fetch(`https://api.github.com/search/${t}?q=${encodeURIComponent(q+' repo:'+S.repo.full_name)}&per_page=30`,{headers:{Authorization:'Bearer '+S.token,Accept:'application/vnd.github.text-match+json'}});
  const j=await res.json();if(!res.ok)throw Error(res.status==403||res.status==429?'Too many searches. Wait a minute and try again.':j.message||'Search failed');
  out.innerHTML=j.items.length?j.items.map(x=>t=='code'?`<div class="card sr-hit" data-p="${esc(x.path)}"><b>${esc(x.path)}</b>${(x.text_matches||[]).slice(0,2).map(m=>`<pre>${hi(m.fragment,m.matches)}</pre>`).join('')}</div>`:`<a class="card sr-hit" href="${esc(x.html_url)}" target="_blank" rel="noopener"><b>#${x.number} ${esc(x.title)}</b><span class="dim">${x.pull_request?'Pull request':'Issue'} · ${esc(x.state)} · ${ago(x.updated_at)}</span></a>`).join(''):'<div class="card dim">No matches.</div>'}catch(err){out.innerHTML=`<div class="card bad">${esc(err.message)}</div>`}});
/* ===== 4. Move, rename, delete folders; import a ZIP ===== */
async function edit(change,msg){const base=rp(),br=encodeURIComponent(S.branch),ref=await gh(`${base}/git/ref/heads/${br}`),cm=await gh(`${base}/git/commits/${ref.object.sha}`),all=await fullTree(base,cm.tree.sha),entries=change(all);if(!entries.length)throw Error('Nothing to change');
 const t=await gh(base+'/git/trees',{method:'POST',body:{base_tree:cm.tree.sha,tree:entries}}),c=await gh(base+'/git/commits',{method:'POST',body:{message:msg,tree:t.sha,parents:[ref.object.sha]}});await gh(`${base}/git/refs/heads/${br}`,{method:'PATCH',body:{sha:c.sha}})}
const under=(all,p)=>all.filter(x=>x.path==p||x.path.startsWith(p+'/'));
const badPath=p=>!p||p.startsWith('/')||p.endsWith('/')||p.includes('..')||/(^|\/)\.git(\/|$)/i.test(p);
async function move(from){const to=await ask(`Move or rename ${from} to:`,{value:from,title:'Rename or move'});if(to===null||to===from)return;if(badPath(to))return toast('That path is not allowed',1);
 try{await edit(all=>{const src=under(all,from);if(src.some(x=>x.type=='commit'))throw Error('This folder contains a submodule and cannot be moved here.');if(all.some(x=>x.path==to||x.path.startsWith(to+'/')))throw Error('Something already exists at '+to);
   return src.flatMap(x=>[{path:to+x.path.slice(from.length),mode:x.mode,type:'blob',sha:x.sha},{path:x.path,mode:x.mode,type:'blob',sha:null}])},`Move ${from} to ${to}`);toast('Moved');S.path=to.split('/').slice(0,-1).join('/');T.files()}catch(e){fail(e)}}
async function delFolder(p){const base=rp(),ref=await gh(`${base}/git/ref/heads/${encodeURIComponent(S.branch)}`),cm=await gh(`${base}/git/commits/${ref.object.sha}`),list=under(await fullTree(base,cm.tree.sha),p).filter(x=>x.type=='blob');
 if(!list.length)return toast('This folder is empty or does not exist',1);
 if(!await uiConfirm(`Delete folder ${p} and its ${list.length} file(s) from ${S.branch}? This creates one commit.`,{danger:true,ok:'Delete folder'}))return;
 try{await edit(all=>under(all,p).filter(x=>x.type=='blob').map(x=>({path:x.path,mode:x.mode,type:'blob',sha:null})),'Delete folder '+p);toast('Folder deleted');S.path=p.split('/').slice(0,-1).join('/');T.files()}catch(e){fail(e)}}
window.ftMove=()=>move(S.path);
window.ftFolder=()=>form('Folder tools',[{l:S.path,n:'a',t:'select',o:['Rename or move this folder','Delete this folder']}],v=>v.a.startsWith('Rename')?move(S.path):delFolder(S.path),'Continue');
const filesOld=T.files,openOld=openFile;
T.files=async()=>{await filesOld();const row=$('#tb>.row');if(row&&S.path&&$('#tb .list')&&!row.querySelector('[data-ft]')){const b=document.createElement('button');b.dataset.ft=1;b.textContent='⋯ Folder';b.setAttribute('onclick','ftFolder()');row.append(b)}};
openFile=function(f){openOld(f);const del=$('#tb .row button.dan');if(del&&!$('#tb [data-ft]')){const b=document.createElement('button');b.dataset.ft=1;b.textContent='✎ Rename';b.setAttribute('onclick','ftMove()');del.before(b)}};
/* ZIP import goes through the normal push queue and its safety checks */
let zipP=null;const loadZip=()=>zipP||(zipP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';s.onload=()=>ok(window.JSZip);s.onerror=()=>{zipP=null;no(Error('Could not load the ZIP reader. Check your internet.'))};document.head.append(s)}));
window.ftZip=()=>{const i=document.createElement('input');i.type='file';i.accept='.zip,application/zip';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{toast('Reading ZIP…');const Z=await loadZip(),z=await Z.loadAsync(f),names=Object.keys(z.files).filter(n=>!z.files[n].dir&&!/(^|\/)(__MACOSX|\.DS_Store)/.test(n));if(!names.length)return toast('This ZIP has no files',1);
  const top=names.every(n=>n.includes('/'))&&new Set(names.map(n=>n.split('/')[0])).size==1?names[0].split('/')[0]+'/':'';let strip=false;if(top)strip=await uiConfirm(`Every file is inside the folder "${top.slice(0,-1)}". Remove that folder name?`,{ok:'Remove it',cancel:'Keep it'});
  const pre=await ask('Put the files in this folder (leave empty for the top level)',{value:'',title:'Destination folder'});if(pre===null)return;const prefix=pre.trim().replace(/^\/+|\/+$/g,'')?pre.trim().replace(/^\/+|\/+$/g,'')+'/':'';
  const items=[];for(const n of names){const u8=await z.files[n].async('uint8array'),path=prefix+(strip?n.slice(top.length):n);let text=null;try{text=new TextDecoder('utf-8',{fatal:true}).decode(u8)}catch{}items.push(text!==null&&!text.includes('\0')?{path,text}:{path,file:new File([u8],path.split('/').pop())})}
  addQ(items);toast(`Added ${items.length} files from the ZIP. Review them, then push.`)}catch(e){fail(e)}};i.click()};
let q2=false;new MutationObserver(()=>{if(q2)return;q2=true;requestAnimationFrame(()=>{q2=false;const dz=$('#dz');if(dz&&!dz.querySelector('[data-zip]')){const b=document.createElement('button');b.dataset.zip=1;b.type='button';b.textContent='🗜 ZIP';b.setAttribute('onclick','ftZip()');(dz.querySelector('.row')||dz).append(b)}})}).observe($('#app'),{childList:true,subtree:true});
})();
