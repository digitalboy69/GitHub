/* ---------- Releases: file drop zone and upload through a one-time GitHub Action ---------- */
(()=>{
const MB=1048576,LIMIT=50*MB;let busy=false;
const FLOW=`name: GitPilot release upload
on:
  push:
    branches: ['gitpilot-upload/**']
permissions:
  contents: write
jobs:
  attach:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Attach the file to the release
        env:
          GH_TOKEN: \${{ github.token }}
        run: |
          id="\${GITHUB_REF_NAME#gitpilot-upload/}"; id="\${id%%-*}"
          cd payload
          shopt -s dotglob; files=(*); file="\${files[0]}"
          name=$(jq -rn --arg v "$file" '$v|@uri')
          curl --fail-with-body -sS -X POST -H "Authorization: Bearer $GH_TOKEN" -H "Content-Type: application/octet-stream" --data-binary "@$file" "https://uploads.github.com/repos/$GITHUB_REPOSITORY/releases/$id/assets?name=$name"
      - name: Remove the temporary branch
        if: always()
        env:
          GH_TOKEN: \${{ github.token }}
        run: gh api -X DELETE "repos/$GITHUB_REPOSITORY/git/refs/heads/$GITHUB_REF_NAME"
`;
const read=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(Error('Could not read the file'));r.readAsDataURL(f)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function sheet(id='',dropped){
 if(busy)return $('#ra-dlg').showModal();
 let d=$('#ra-dlg');if(!d){d=document.createElement('dialog');d.id='ra-dlg';document.body.append(d)}
 const list=cache.r||[],base=rp(),repo=S.repo,branch=g=>`${base}/git/refs/heads/${g}`;let file=null;
 d.innerHTML=`<h3>Upload to a release</h3>
 <label class="ra-drop"><input type="file" hidden><span id="ra-name">📦 Tap to choose a file<small>or drop it here</small></span></label><div id="ra-info" class="dim"></div>
 <label>Release<select id="ra-rel"><option value="">➕ Create a new release</option>${list.map(r=>`<option value="${r.id}" ${r.id==id?'selected':''}>${esc(r.name||r.tag_name)}</option>`).join('')}</select></label>
 <div id="ra-new"><label>Version tag<input id="ra-tag" value="v1.0.${list.length}"></label><label>Title (optional)<input id="ra-title"></label><label>Notes (optional)<textarea id="ra-notes"></textarea></label><label class="ra-check"><input type="checkbox" id="ra-pre"> Pre-release</label></div>
 <button class="pri" id="ra-go">Upload</button><button id="ra-x">Close</button><div id="ra-status" role="status"></div>`;
 const q=s=>d.querySelector(s),say=(t,bad)=>{q('#ra-status').className=bad?'bad':'';q('#ra-status').textContent=t};
 const choose=f=>{if(!f)return;file=f;q('#ra-name').textContent=`📦 ${f.name} · ${(f.size/MB).toFixed(1)} MB`;
  q('#ra-info').textContent=!f.size?'⛔ This file is empty.':f.size>=2147483648?'⛔ Not possible: release files must be under 2 GB.':f.size>LIMIT?'Too big to upload inside the app. The release will be prepared and you add this file on GitHub’s page.':`✅ Can be uploaded here. Uses about ${(f.size*4/3/MB).toFixed(1)} MB of data. It runs a short GitHub Action.`;
  q('#ra-go').disabled=!f.size||f.size>=2147483648};
 const toggle=()=>q('#ra-new').hidden=!!q('#ra-rel').value;toggle();q('#ra-rel').onchange=toggle;
 q('input[type=file]').onchange=e=>choose(e.target.files[0]);
 const zone=q('.ra-drop');zone.ondragover=e=>e.preventDefault();zone.ondrop=e=>{e.preventDefault();choose(e.dataTransfer.files[0])};
 q('#ra-x').onclick=()=>d.close();
 q('#ra-go').onclick=async()=>{if(busy)return;busy=true;q('#ra-go').disabled=true;let temp='';const token=S.token,leave=e=>{e.preventDefault();e.returnValue=''};addEventListener('beforeunload',leave);
  try{
   let r=list.find(x=>x.id==q('#ra-rel').value);
   if(!r){const tag=q('#ra-tag').value.trim();if(!tag)throw Error('Enter a version tag, such as v1.0.0');
    say('Creating the release…');r=await gh(base+'/releases',{method:'POST',body:{tag_name:tag,name:q('#ra-title').value||tag,body:q('#ra-notes').value,prerelease:q('#ra-pre').checked,target_commitish:repo.default_branch}});
    list.unshift(r);q('#ra-rel').add(new Option(r.name,r.id,true,true));toggle()}
   if(!file){say('Release is ready.');return}
   if((r.assets||[]).some(a=>a.name==file.name))throw Error('A file with this name is already in the release.');
   const page=r.html_url.replace('/releases/tag/','/releases/edit/'),link=()=>{const a=document.createElement('a');a.className='btn pri';a.target='_blank';a.rel='noopener';a.href=page;a.textContent='Add the file on GitHub ↗';q('#ra-status').append(a)};
   if(file.size>LIMIT){say('Release prepared.');link();return}
   const known=new Set((r.assets||[]).map(a=>a.id)),stamp=r.id+'-'+Date.now();
   const tree=async extra=>(await gh(base+'/git/trees',{method:'POST',body:{tree:[{path:'.github/workflows/gitpilot-asset.yml',mode:'100644',type:'blob',content:FLOW},...extra]}})).sha;
   const push=async(name,sha)=>{const c=await gh(base+'/git/commits',{method:'POST',body:{message:'GitPilot temporary upload',tree:sha,parents:[]}});await gh(base+'/git/refs',{method:'POST',body:{ref:'refs/heads/'+name,sha:c.sha}})};
   say('Checking permission before sending your file…');
   try{await push('gitpilot-check/'+stamp,await tree([]))}catch(e){throw Error('Upload not possible and your file was not sent. The token needs Contents and Workflows write access. '+e.message)}
   await gh(branch('gitpilot-check/'+stamp),{method:'DELETE'});
   say('Sending your file. Keep this page open.');d.close();
   const blob=await gh(base+'/git/blobs',{method:'POST',body:{content:await read(file),encoding:'base64'}});
   d.showModal();say('File sent. Attaching it to the release…');
   if(S.token!=token)throw Error('Profile changed during the upload.');
   temp='gitpilot-upload/'+stamp;await push(temp,await tree([{path:'payload/'+file.name,mode:'100644',type:'blob',sha:blob.sha}]));
   for(let i=0;i<60;i++){await wait(5000);
    const a=(await gh(`${base}/releases/${r.id}/assets?per_page=100`)).find(x=>!known.has(x.id)&&x.size==file.size&&x.state=='uploaded');
    if(a){temp='';(r.assets||=[]).push(a);say('✅ Done. '+a.browser_download_url);const b=document.createElement('button');b.textContent='Copy file link';b.onclick=()=>navigator.clipboard.writeText(a.browser_download_url).then(()=>toast('Link copied'),()=>toast('Copy was blocked',1));q('#ra-status').append(b);if(S.tab=='releases')T.releases();return}
    const run=(await gh(`${base}/actions/runs?branch=${encodeURIComponent(temp)}`).catch(()=>null))?.workflow_runs?.[0];
    if(run?.status=='completed'&&run.conclusion!='success')throw Error('The GitHub Action failed. Open the Actions tab to see why.');
    say('Waiting for GitHub Actions… '+(i+1)*5+'s')}
   throw Error('No result after 5 minutes. Check that Actions is enabled for this repo.')}
  catch(e){if(!d.open)d.showModal();say(e.message,1);if(temp)await gh(branch(temp),{method:'DELETE'}).catch(()=>{})}
  finally{busy=false;q('#ra-go').disabled=false;removeEventListener('beforeunload',leave)}};
 d.showModal();choose(dropped)}
const show=T.releases;
T.releases=async()=>{await show();const tb=$('#tb');if(S.tab!='releases'||!tb||$('#ra-zone'))return;
 const z=document.createElement('button');z.id='ra-zone';z.innerHTML='<b>📦 Upload a file</b><small>Tap or drop a file to add it to a release</small>';z.onclick=()=>sheet(cache.r?.[0]?.id);z.ondragover=e=>e.preventDefault();z.ondrop=e=>{e.preventDefault();sheet(cache.r?.[0]?.id,e.dataTransfer.files[0])};tb.prepend(z)};
const act=window.upRel;window.upRel=(a,i)=>a=='add'?sheet(cache.r[i].id):act(a,i);
newRel=function(){sheet()};
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/release-drop.css?v=1'}));
})();
