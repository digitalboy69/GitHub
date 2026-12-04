/* ---------- Repo bar: jump between a repo's sections from any screen ---------- */
(()=>{
const CHIPS=[['files','Files'],['push','Push'],['actions','Actions'],['releases','Releases'],['script','Script'],['branches','Branches'],['commits','Commits'],['issues','Issues'],['pulls','Pulls'],['tree','Structure']];
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/repo-bar.css?v=1'}));
const current=()=>S.repo?.full_name||(S.view=='auto'&&typeof libTarget!='undefined'&&libTarget)||'';
async function jump(t,name){
 if(t=='script'){if(S.view=='auto')return;S.tab=S.tab||'files';if(S.repo?.full_name==name)return go('auto');S.repo=null;go('auto');return}
 try{if(S.repo?.full_name!=name){const r=await gh('/repos/'+name);S.repo=r;S.branch=r.default_branch;S.path=''}
  S.view='repos';S.tab=t;shell();rv()}catch(e){toast(e.message,1)}}
window.rqPick=async()=>{const all=await load();form('Switch repository',[{l:'Repository',n:'r',t:'select',o:all.map(r=>r.full_name)}],async v=>{
 if(S.view!='auto')return jump(S.tab||'files',v.r);
 const r=await gh('/repos/'+v.r);S.repo=r;S.branch=r.default_branch;if(typeof libTarget!='undefined')libTarget=v.r;auto()},'Open')};
let queued=false;
function paint(){queued=false;const head=$('#app header');let bar=$('#rq');if(!head)return bar?.remove();
 const name=current(),show=!!name&&['repos','auto'].includes(S.view);document.body.classList.toggle('rq-on',show&&S.view=='repos');
 if(!show)return bar?.remove();
 const active=S.view=='auto'?'script':S.tab;
 if(!bar){bar=document.createElement('nav');bar.id='rq';bar.setAttribute('aria-label','Repository sections');head.after(bar);
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t)jump(b.dataset.t,bar.dataset.n);else rqPick()}}
 if(bar.dataset.n!=name||bar.dataset.a!=active){bar.dataset.n=name;bar.dataset.a=active;
  bar.innerHTML=`<button class="rq-name" aria-label="Switch repository">📦 <b>${esc(name.split('/')[1]||name)}</b> ⇅</button><div class="rq-chips">${CHIPS.map(([k,l])=>`<button data-t="${k}" class="${k==active?'on':''}" ${k==active?'aria-current="page"':''}>${l}</button>`).join('')}</div>`;
  bar.querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'})}}
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(paint)}}).observe($('#app'),{childList:true,subtree:true});
})();
