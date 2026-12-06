/* ---------- Repo screens: header with monogram, tidy run cards ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/repo-ui.css?v=1'}));
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const SV=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);
const FRIENDLY={success:'Passed',failure:'Failed',in_progress:'Running',queued:'Queued',cancelled:'Cancelled',skipped:'Skipped',timed_out:'Timed out',startup_failure:'Failed to start',completed:'Done'};
function header(){const h=$('#main>h2');if(!h||S.view!='repos'||!S.repo||h.closest('.rh'))return;
 const [owner,rn]=S.repo.full_name.split('/'),tag=h.querySelector('.tag'),next=h.nextElementSibling,dim=next?.classList.contains('dim')?next:null,more=$('#main details.rp-more');
 const rh=el('div','rh'),mono=el('i','rh-mono',esc((rn||'?')[0]));mono.style.setProperty('--h',hue(S.repo.full_name));
 const body=el('div','rh-body');h.before(rh);rh.append(mono,body);body.append(h);if(dim)body.append(dim);
 h.innerHTML=`<small>${esc(owner)} /</small><span>${esc(rn||'')}</span>`;if(tag)h.append(tag);
 if(more){rh.append(more);more.querySelector('summary').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/></svg>';more.querySelector('summary').setAttribute('aria-label','Repo actions')}}
function cards(){document.querySelectorAll('.wf-card:not([data-d])').forEach(c=>{c.dataset.d=1;
 const ico=c.querySelector(':scope>.wf-ico'),title=ico?.nextElementSibling,dim=c.querySelector(':scope>.dim');if(!ico||!title||!dim)return;
 const p=dim.innerHTML.split(' · ');if(p.length!=7)return;const [wf,branch,event,actor,ago,dur,concl]=p;
 const head=el('div','wf-head'),pill=el('span','wf-pill',esc(FRIENDLY[concl]||concl));head.append(ico,title,pill);
 const meta=el('div','wf-meta',`<span class="wf-wfname">${wf}</span><span>${SV('M6 3v12M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM18 9a8 8 0 01-8 8')}${branch}</span><span>${event}</span><span>${SV('M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2')}${dur}</span><span>${ago}</span>`);
 dim.replaceWith(meta);c.prepend(head);c.querySelector(':scope>.wf-head').after(meta)})}
let queued=false;
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;header();cards()})}}).observe($('#app'),{childList:true,subtree:true});
})();
