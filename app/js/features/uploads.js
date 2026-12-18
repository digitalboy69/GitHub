/* ---------- Uploads: check first, show progress, manage releases ---------- */
(()=>{
const MB=1048576,APP_MAX=50*MB,ASSET_MAX=2147483648;
const size=n=>n<MB?(n/1024).toFixed(1)+' KB':(n/MB).toFixed(1)+' MB';
const check=x=>{const n=x.file?x.file.size:new Blob([x.text]).size,p=x.path;
 if(n>100*MB)return{n,block:'over 100 MB: GitHub rejects it in a repo. Add it to a release instead.'};
 if(n>APP_MAX)return{n,block:'over this app’s 50 MB safe limit. Add it to a release instead.'};
 if(/(^|\/)(\.git|\.\.)(\/|$)/i.test(p))return{n,block:'this path is not allowed.'};
 if(p.startsWith('.github/workflows/'))return{n,warn:'needs the Workflows permission.'};
 return{n,warn:n>25*MB?'large file: use Wi-Fi if you can.':''}};
const repoBlock=()=>S.repo?.archived?'This repo is archived (read-only).':S.repo?.permissions&&!S.repo.permissions.push?'You do not have write access to this repo.':'';
const oldQr=qr;
qr=function(){oldQr();const box=$('#ql');if(!box)return;const all=Q.map(x=>({x,...check(x)})),bad=all.filter(r=>r.block),stop=repoBlock(),btn=$('button[onclick="doPush()"]');
 if(btn)btn.disabled=!!(bad.length||stop);if(!Q.length)return;
 const total=all.reduce((a,r)=>a+r.n,0);
 box.insertAdjacentHTML('afterbegin',`<div class="up-note ${bad.length||stop?'up-no':'up-yes'}"><b>${bad.length||stop?'⛔ Upload not possible yet':'✅ Size checks passed'}</b>${stop?`<p>${stop}</p>`:''}${all.filter(r=>r.block||r.warn).map(r=>`<p>${esc(r.x.path)} (${size(r.n)}): ${r.block||r.warn}</p>`).join('')}<p>Uses about ${size(total*4/3)} of data.</p>${bad.length?'<button onclick="upDrop()">Remove blocked files</button>':''}</div>`)};
window.upDrop=()=>{Q=Q.filter(x=>!check(x).block);qr()};
const oldPush=doPush;
doPush=async function(){const stop=repoBlock()||(Q.some(x=>check(x).block)&&'Remove the blocked files first.');if(stop)return toast(stop,1);
 if(Q.length)try{await gh(rp()+'/git/blobs',{method:'POST',body:{content:'',encoding:'utf-8'}})}catch(e){return toast('Upload not possible, no files were sent. '+e.message,1)}
 return oldPush()};
/* progress panel */
const live=new Map();
function panel(){let p=$('#up-panel');if(!live.size)return p?.remove();
 if(!p){p=document.createElement('div');p.id='up-panel';p.setAttribute('role','status');document.body.append(p);p.onclick=e=>{if(e.target.tagName=='BUTTON')live.forEach((v,x)=>x.abort())}}
 p.innerHTML=[...live.values()].map(v=>{const c=Math.floor(v.done/v.total*100);return `<div><span>${esc(v.name)}</span><b>${c<100?c+'%':'Processing…'}</b><progress max="100" value="${c}"></progress><small>${size(v.done)} of ${size(v.total)} sent</small></div>`}).join('')+'<button>Cancel upload</button>'}
function send(method,url,body,name,type){return new Promise((ok,no)=>{const x=new XMLHttpRequest(),v={name,done:0,total:body.size||body.length||1},end=()=>{live.delete(x);panel()};x.open(method,url);
 x.setRequestHeader('Authorization','Bearer '+S.token);x.setRequestHeader('Accept','application/vnd.github+json');x.setRequestHeader('Content-Type',type);
 x.upload.onprogress=e=>{if(e.lengthComputable){v.done=e.loaded;v.total=e.total;panel()}};
 x.onload=()=>{end();let j;try{j=JSON.parse(x.responseText)}catch{}x.status<300?ok(j):no(Error(`GitHub refused the upload (${x.status}): ${j?.message||'no reason given'}`))};
 x.onerror=()=>{end();no(Object.assign(Error('The upload could not reach GitHub.'),{sent:v.done}))};x.onabort=()=>{end();no(Error('Upload cancelled'))};
 live.set(x,v);panel();x.send(body)})}
const oldGh=gh;
gh=function(p,o={}){const c=o.body?.content;if(c&&((o.method=='POST'&&p.endsWith('/git/blobs'))||(o.method=='PUT'&&p.includes('/contents/')))&&(c.length>100000||Q.length)){
  const q=Q.find(x=>x.file&&Math.ceil(x.file.size/3)*4==c.length);return send(o.method,'https://api.github.com'+p,JSON.stringify(o.body),q?.path||'File upload','application/json')}
 return oldGh(p,o)};
/* releases */
let rel=[],latest=0;
T.releases=async()=>{const base=rp(),[list,top]=await Promise.all([gh(base+'/releases?per_page=30'),gh(base+'/releases/latest').catch(()=>null)]);if(S.tab!='releases'||rp()!=base||!$('#tb'))return;
 rel=cache.r=list;latest=top?.id;
 $('#tb').innerHTML=`<div class="row"><button class="pri" onclick="newRel()">＋ New release</button><button onclick="T.releases()">↻ Refresh</button></div>${S.repo.private?'<p class="dim">Private repo: file links work only for people with access.</p>':''}`+(list.map((r,i)=>{const b=(a,l,c='')=>`<button class="${c}" onclick="upRel('${a}',${i})">${l}</button>`;
 return `<div class="card up-rel"><b>${esc(r.name||r.tag_name)}</b><div><code>${esc(r.tag_name)}</code> ${r.id==latest?'<span class="tag">Latest</span>':''} ${r.draft?'<span class="tag">Draft</span>':''} ${r.prerelease?'<span class="tag warn">Pre-release</span>':''}</div><div class="dim">${ago(r.published_at||r.created_at)} · ${r.assets.reduce((a,f)=>a+f.download_count,0)} downloads</div>
 ${r.assets.map((f,k)=>`<div class="up-file"><span>${esc(f.name)}<small>${size(f.size)} · ${f.download_count} downloads</small></span><button onclick="upFile('copy',${i},${k})">Copy link</button>${r.id==latest?`<button onclick="upFile('forever',${i},${k})">Latest link</button>`:''}<button class="dan" onclick="upFile('del',${i},${k})">Delete</button></div>`).join('')}
 <div class="up-actions">${b('add','⬆ Add file','pri')}${b('link','Copy page link')}${b('pre',r.prerelease?'Make full release':'Make pre-release')}${b('draft',r.draft?'Publish':'Move to draft')}${!r.draft&&!r.prerelease&&r.id!=latest?b('latest','Set as latest'):''}${b('edit','Edit')}${b('del','Delete','dan')}</div></div>`}).join('')||'<p class="dim">No releases yet. Tap New release to publish your first version.</p>')};
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Link copied')}catch{uiPrompt('Copy this link',{value:t,readonly:true})}};
const fail=e=>toast(e.message,1);
const patch=(r,body)=>gh(`${rp()}/releases/${r.id}`,{method:'PATCH',body}).then(()=>{toast('Release updated');return T.releases()}).catch(fail);
window.upRel=(a,i)=>{const r=rel[i];
 if(a=='link')return copy(r.html_url);if(a=='del')return delRel(i);
 if(a=='pre')return confirmD(`${r.prerelease?'Make this a full release':'Mark this as a pre-release'}?`,()=>patch(r,{prerelease:!r.prerelease}));
 if(a=='draft')return confirmD(r.draft?'Publish this release?':'Move to draft? Public links stop working while it is a draft.',()=>patch(r,{draft:!r.draft}));
 if(a=='latest')return patch(r,{make_latest:'true'});
 if(a=='edit')return form('Edit release',[{l:'Title',n:'n',v:r.name||''},{l:'Notes (Markdown)',n:'b',t:'area',v:r.body||''}],v=>patch(r,{name:v.n,body:v.b}),'Save');
 const pick=document.createElement('input');pick.type='file';pick.onchange=()=>addFile(r,pick.files[0]);pick.click()};
window.upFile=(a,i,k)=>{const r=rel[i],f=r.assets[k];if(a=='copy')return copy(f.browser_download_url);
 if(a=='forever')return copy(`${S.repo.html_url}/releases/latest/download/${encodeURIComponent(f.name)}`);
 confirmD(`Delete <b>${esc(f.name)}</b>? Its links stop working.`,async()=>{await gh(`${rp()}/releases/assets/${f.id}`,{method:'DELETE'});await T.releases()})};
function addFile(r,file){if(!file)return;
 const why=!file.size?'The file is empty.':file.size>=ASSET_MAX?'Release files must be under 2 GB.':r.assets.length>=1000?'This release already has 1000 files.':r.assets.some(f=>f.name==file.name)?'A file with this name is already there. Delete it or rename yours.':'';
 let d=$('#up-dlg');if(!d){d=document.createElement('dialog');d.id='up-dlg';document.body.append(d)}
 const page=r.html_url.replace('/releases/tag/','/releases/edit/');
 d.innerHTML=`<h3>${why?'⛔ Upload not possible':'Add file to release'}</h3><p>${esc(file.name)} · ${size(file.size)}</p>${why?`<p class="bad">${why}</p>`:`<p class="dim">GitHub’s upload server may block uploads from web apps. If so, use GitHub’s own page and choose the file there, then tap Refresh here to copy its link.</p><a class="btn pri" href="${esc(page)}" target="_blank" rel="noopener">Upload on GitHub page ↗</a><button id="up-try">Try inside the app</button>`}<button id="up-x">Close</button>`;
 d.querySelector('#up-x').onclick=()=>d.close();
 const go=d.querySelector('#up-try');if(go)go.onclick=async()=>{d.close();const done=async()=>(await gh(`${rp()}/releases/${r.id}/assets?per_page=100`)).find(f=>f.name==file.name&&f.size==file.size&&f.state=='uploaded');
  try{const f=await send('POST',r.upload_url.split('{')[0]+'?name='+encodeURIComponent(file.name),file,file.name,file.type||'application/octet-stream');await T.releases();copy(f.browser_download_url)}
  catch(e){const f=e.sent?await done().catch(()=>null):null;if(f){await T.releases();return copy(f.browser_download_url)}
   toast(e.message+(e.sent===0?' No progress was recorded. Use “Upload on GitHub page” instead.':''),1);addFile(r,file)}};
 d.showModal()}
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/uploads.css?v=1'}));
})();
