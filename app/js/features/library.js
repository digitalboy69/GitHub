/* ---------- Automate library: save scripts on this device and run them on any repo ---------- */
let libTarget='';
const libGet=()=>{try{const a=JSON.parse(localStorage.getItem('gp.library'));return Array.isArray(a)?a:[]}catch{return[]}};
function libPut(a){try{localStorage.setItem('gp.library',JSON.stringify(a));libList();return true}catch{toast('Could not save. Browser storage is blocked or full.',1);return false}}
function libList(){const box=$('#lib-list');if(!box)return;box.innerHTML=libGet().map((s,i)=>`<div class="lib-row"><b>${esc(s.name)}</b><div><button class="pri" onclick="libUse(${i},true)">▶ Run</button><button onclick="libUse(${i})">Load</button><button class="dan" onclick="libDel(${i})">Delete</button></div></div>`).join('')||'<p class="dim">No saved scripts yet. Paste one below, then tap Save script.</p>'}
function libSave(){const code=$('#sc').value;if(!code.trim())return toast('The script box is empty',1);
 form('Save script',[{l:'Name (an existing name is replaced)',n:'n'}],async v=>{const name=(v.n||'').trim();if(!name)throw Error('Enter a name');
  if(libPut([{name,code},...libGet().filter(s=>s.name!=name)]))toast('Saved on this device')},'Save')}
async function libUse(i,run){const s=libGet()[i];if(!s)return;if(alBusy)return toast('A script is already running',1);
 if(run&&!await uiConfirm(`Run "${s.name}" on ${libTarget||'no selected repo'}?`))return;alReplace(s.code);if(run)runS();else toast('Loaded into the editor')}
async function libDel(i){const s=libGet()[i];if(s&&await uiConfirm(`Delete "${s.name}"?`))libPut(libGet().filter(x=>x.name!=s.name))}
function libImport(el){el.files[0]?.text().then(t=>{const add=JSON.parse(t).filter(s=>typeof s.name=='string'&&typeof s.code=='string');const names=new Set(add.map(s=>s.name));if(libPut([...add,...libGet().filter(s=>!names.has(s.name))]))toast('Imported '+add.length+' scripts')}).catch(()=>toast('That is not a script backup file',1)).finally(()=>el.value='')}
async function libRepos(){try{const all=await load(),sel=$('#lib-repo');if(!sel)return;if(libTarget&&!all.some(r=>r.full_name==libTarget)&&libTarget!=S.repo?.full_name)libTarget='';
 const names=[...new Set([libTarget,...all.map(r=>r.full_name)].filter(Boolean))];sel.innerHTML='<option value="">No repo selected</option>'+names.map(n=>`<option ${n==libTarget?'selected':''}>${esc(n)}</option>`).join('')}catch(e){toast(e.message,1)}}
const libAuto=auto;
auto=function(){libAuto();if(S.repo)libTarget=S.repo.full_name;
 const sub=$('#main>.dim');if(sub)sub.textContent='Save scripts once, run them on any repo';
 $('#main .al-box').insertAdjacentHTML('beforebegin',`<section class="card lib"><label for="lib-repo">Run on repo (sets gp.repo)</label><select id="lib-repo" onchange="libTarget=this.value"><option>${esc(libTarget)||'Loading repos…'}</option></select><h3>Saved scripts</h3><div id="lib-list"></div><div class="lib-tools"><button class="pri" onclick="libSave()">★ Save script</button><button onclick="alSave('gitpilot-scripts.json',JSON.stringify(libGet(),null,2))">Back up all</button><label class="btn">Import<input type="file" accept=".json" hidden onchange="libImport(this)"></label></div></section>`);
 document.querySelectorAll('.al-bar button').forEach(b=>{if(b.textContent=='Save')b.textContent='Download'});libList();libRepos()};
const libRun=runS;
/* runS reads S.repo before its first await, so the target only needs to be set for that moment */
runS=function(){const keep=S.repo;if($('#lib-repo'))S.repo=libTarget?{full_name:libTarget}:null;try{return libRun()}finally{S.repo=keep}};
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/library.css?v=1'}));
