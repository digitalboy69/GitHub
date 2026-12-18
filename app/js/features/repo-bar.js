/* ---------- Repo bar: switcher and animated section tabs, on every screen of a repo ---------- */
(()=>{
const SV=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const CHIPS=[['files','Files','M3 7h6l2 2h10v10H3z'],['push','Push','M12 16V4m-4 4l4-4 4 4M5 20h14'],['actions','Actions','M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.500l5 3.500-5 3.500z'],['releases','Releases','M3 12V4h8l10 10-8 8zM7.500 8.500h.01'],['script','Script','M13 2L4 14h7l-1 8 9-12h-7z'],['branches','Branches','M6 3v12M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM18 9a8 8 0 01-8 8'],['commits','Commits','M3 12h5M16 12h5M12 16a4 4 0 100-8 4 4 0 000 8z'],['issues','Issues','M12 21a9 9 0 100-18 9 9 0 000 18zM12 8v5M12 16h.01'],['pulls','Pulls','M6 4a2 2 0 100 4 2 2 0 000-4zM6 8v8M6 20a2 2 0 100-4 2 2 0 000 4zM18 20a2 2 0 100-4 2 2 0 000 4zM18 16V9a3 3 0 00-3-3h-3'],['insights','Insights','M4 20V10M10 20V4M16 20v-7M22 20H2'],['people','People','M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 11a2.500 2.500 0 100-5M17 15c3 0 5 2 5 5'],['tree','Structure','M5 4h6v5H5zM13 15h6v5h-6zM8 9v9h5M13 17.500H8'],['search','Search','M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.300-4.300'],['settings','Settings','M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4']];
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/repo-bar.css?v=2'}));
const hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);
const current=()=>S.repo?.full_name||(S.view=='auto'&&typeof libTarget!='undefined'&&libTarget)||'';
async function jump(t,name){
 if(t=='script'){if(S.view=='auto')return;S.tab=S.tab||'files';if(S.repo?.full_name==name)return go('auto');S.repo=null;go('auto');return}
 try{if(S.repo?.full_name!=name){const r=await gh('/repos/'+name);S.repo=r;S.branch=r.default_branch;S.path=''}
  S.view='repos';S.tab=t;shell();rv()}catch(e){toast(e.message,1)}}
window.rqPick=async()=>{const all=await load();form('Switch repository',[{l:'Repository',n:'r',t:'select',o:all.map(r=>r.full_name)}],async v=>{
 if(S.view!='auto')return jump(S.tab||'files',v.r);
 const r=await gh('/repos/'+v.r);S.repo=r;S.branch=r.default_branch;if(typeof libTarget!='undefined')libTarget=v.r;auto()},'Open')};
function slide(bar,smooth){const on=bar.querySelector('.rq-chips .on'),ind=bar.querySelector('.rq-ind'),sc=bar.querySelector('.rq-scroll');if(!on||!ind)return;
 ind.style.width=on.offsetWidth+'px';ind.style.transform=`translateX(${on.offsetLeft}px)`;
 sc.scrollTo({left:on.offsetLeft-(sc.clientWidth-on.offsetWidth)/2,behavior:smooth?'smooth':'auto'})}
let queued=false;
function paint(){queued=false;const head=$('#app header');let bar=$('#rq');if(!head)return bar?.remove();
 const name=current(),show=!!name&&['repos','auto'].includes(S.view);document.body.classList.toggle('rq-on',show&&S.view=='repos');
 if(!show)return bar?.remove();
 const active=S.view=='auto'?'script':S.tab;
 if(!bar){bar=document.createElement('nav');bar.id='rq';bar.setAttribute('aria-label','Repository sections');head.after(bar);
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t)jump(b.dataset.t,bar.dataset.n);else rqPick()}}
 if(bar.dataset.n!=name){bar.dataset.n=name;bar.dataset.a='';const [owner,rn]=name.split('/');
  bar.innerHTML=`<button class="rq-name" aria-label="Switch repository"><i class="rq-mono" style="--h:${hue(name)}">${esc((rn||name)[0])}</i><span><small>${esc(rn?owner:'')}</small><b>${esc(rn||name)}</b></span>${SV('M8 9l4-4 4 4M16 15l-4 4-4-4')}</button><div class="rq-scroll"><div class="rq-chips">${CHIPS.map(([k,l,p])=>`<button data-t="${k}">${SV(p)}<span>${l}</span></button>`).join('')}<i class="rq-ind"></i></div></div>`}
 if(bar.dataset.a!=active){const first=!bar.dataset.a;bar.dataset.a=active;
  bar.querySelectorAll('.rq-chips button').forEach(b=>{const on=b.dataset.t==active;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  slide(bar,!first);if(first)requestAnimationFrame(()=>bar.classList.add('ready'))}}
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(paint)}}).observe($('#app'),{childList:true,subtree:true});
})();
