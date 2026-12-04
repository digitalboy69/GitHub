/* ---------- Clone a public repo from its URL ---------- */
let clBusy=false,clStop=false;
const clModes=['Copy into my account (one commit)','Fork (keeps history)','Download ZIP','Browse only'];
function clParse(t){const m=t.trim().replace(/^git\s+clone\s+/,'').match(/^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/|git@github\.com:)?([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/tree\/([^?#]+?))?\/?(?:[?#].*)?$/);
 if(!m)throw Error('Enter a GitHub repo URL such as https://github.com/owner/repo');return{full:m[1]+'/'+m[2],name:m[2],branch:m[3]?decodeURIComponent(m[3]):''}}
const clRef=b=>b.split('/').map(encodeURIComponent).join('/');
function cloneUrl(){form('Clone from URL',[{l:'Repository URL',n:'u',p:'https://github.com/owner/repo'},{l:'What to do',n:'m',t:'select',o:clModes},{l:'New repo name (blank keeps the original)',n:'n'},{l:'Visibility of the copy',n:'vis',t:'select',o:['private','public']},{l:'Copy workflow files too (needs Workflows permission; they may run)',n:'wf',t:'check'}],async v=>{
 const u=clParse(v.u),src=await gh('/repos/'+u.full),br=u.branch||src.default_branch,mode=clModes.indexOf(v.m);
 if(src.private)throw Error('This repository is private. This option is for public repos.');
 if(mode==1){const f=await gh(`/repos/${u.full}/forks`,{method:'POST',body:v.n?{name:v.n}:{}});R=[];toast('Fork requested: '+f.full_name+'. It can take a moment to appear.');return}
 if(u.branch||mode==0)await gh(`/repos/${u.full}/git/ref/heads/${clRef(br)}`);
 if(mode>1){setTimeout(async()=>{await openRepo(u.full);if(S.repo?.full_name!=src.full_name)return;S.branch=br;rv();if(mode==2)zipRepo()},0);return}
 const name=v.n||u.name;if(!/^[\w.-]+$/.test(name))throw Error('Name may only contain letters, numbers, - _ .');
 if(clBusy)throw Error('A copy is already running');
 setTimeout(()=>clCopy(u.full,br,name,v.vis=='private',v.wf,src.description),0)},'Clone')}
async function clCopy(full,br,name,priv,withWf,desc){
 clBusy=true;clStop=false;let made=null;
 const box=document.createElement('div'),msg=document.createElement('div'),stop=document.createElement('button');
 box.className='card';box.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:50;max-width:460px;margin:auto;background-color:var(--elev)';
 stop.textContent='Cancel';stop.onclick=()=>{clStop=true};box.append(msg,stop);document.body.append(box);
 const say=t=>{if(clStop)throw Error('Cancelled');msg.textContent=t},warn=e=>{e.preventDefault();e.returnValue=''};addEventListener('beforeunload',warn);
 const token=S.token,call=(p,o)=>{if(S.token!=token)throw Error('Profile changed during the copy');return gh(p,o)};
 try{say('Reading '+full+'…');
  const api='/repos/'+full,head=(await call(`${api}/git/ref/heads/${clRef(br)}`)).object.sha,root=(await call(`${api}/git/commits/${head}`)).tree.sha,all=await fullTree(api,root);
  const files=all.filter(x=>x.type=='blob'&&(withWf||!x.path.startsWith('.github/workflows/'))),size=files.reduce((a,x)=>a+(x.size||0),0);
  if(!files.length)throw Error('No files to copy');
  if(files.length>1500||size>60*1048576)throw Error(`Too large to copy here (${files.length} files, ${Math.round(size/1048576)} MB). Use Fork instead.`);
  say('Creating '+name+'…');
  for(let n=1;!made;n++){
   try{made=await call('/user/repos',{method:'POST',body:{name:n==1?name:name+'-'+n,private:priv,auto_init:true,description:desc||undefined}})}
   catch(e){if(!/name already exists/i.test(e.message))throw e;
    if(n>=20)throw Error('That name and its numbered versions are taken. Enter a different name.');
    if(n==1&&!await uiConfirm('You already have a repo named "'+name+'". Create the copy with a number added, such as "'+name+'-2"? Your existing repo will not change.'))throw Error('Cancelled. Enter a different name and try again.')}}
  const to='/repos/'+made.full_name,ref=`${to}/git/ref/heads/${clRef(made.default_branch)}`;let parent;
  for(let i=0;!parent;i++)try{parent=(await call(ref)).object.sha}catch(e){if(i>5)throw e;await new Promise(r=>setTimeout(r,1000))}
  let tree,batch=[],chars=0,done=0;
  const flush=async()=>{if(!batch.length)return;tree=(await call(to+'/git/trees',{method:'POST',body:{base_tree:tree,tree:batch}})).sha;batch=[];chars=0};
  for(let i=0;i<files.length;i+=6){
   const got=await Promise.all(files.slice(i,i+6).map(async x=>({x,b:await call(`${api}/git/blobs/${x.sha}`)})));
   for(const {x,b} of got){const entry={path:x.path,mode:x.mode,type:'blob'},data=b.content.replace(/\n/g,'');let text=null;
    try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))}catch{}
    if(text===null)entry.sha=(await call(to+'/git/blobs',{method:'POST',body:{content:data,encoding:'base64'}})).sha;else{entry.content=text;chars+=text.length}
    batch.push(entry);say(`Copying ${++done} of ${files.length} files…`);if(batch.length>=200||chars>1500000)await flush()}}
  await flush();say('Committing…');
  const c=await call(to+'/git/commits',{method:'POST',body:{message:`Copy of ${full}@${br} (${head.slice(0,7)})`,tree,parents:[parent]}});
  await call(`${to}/git/refs/heads/${clRef(made.default_branch)}`,{method:'PATCH',body:{sha:c.sha}});
  R=[];toast('Copied '+files.length+' files to '+made.full_name);openRepo(made.full_name)}
 catch(e){toast('Clone failed: '+e.message+(made?'. The unfinished repo '+made.full_name+' was left in your account.':''),1)}
 finally{clBusy=false;box.remove();removeEventListener('beforeunload',warn)}}
