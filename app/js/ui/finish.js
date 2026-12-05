/* ---------- Finish: calmer layout, consistent icons and dialogs ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/finish.css?v=1'}));
const fold=(group,keep,label)=>{if(group.dataset.m)return;group.dataset.m=1;const rest=[...group.children].slice(keep);if(!rest.length)return;
 const d=document.createElement('details');d.className='more';d.innerHTML=`<summary>${label}</summary><div class="more-grid"></div>`;d.querySelector('.more-grid').append(...rest);group.append(d)};
let queued=false;
function paint(){queued=false;document.body.dataset.v=S.view||'';
 const row=$('#main .row.at-actions');
 if(row&&!row.closest('.rp-more')){const d=document.createElement('details');d.className='rp-more';d.innerHTML='<summary>Repo actions</summary>';row.before(d);d.append(row)}
 document.querySelectorAll('.up-actions').forEach(g=>fold(g,2,'More actions'));
 document.querySelectorAll('.cs-card .wf-actions').forEach(g=>fold(g,2,'More'));
 const d=$('#dlg');if(d?.open&&!d.dataset.f&&d.querySelector('h3')?.textContent=='Confirm'&&d.querySelector('p')){d.dataset.f=1;d.querySelector('h3').insertAdjacentHTML('beforebegin','<div class="um-icon">⚠️</div>')}}
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(paint)}}).observe(document.body,{childList:true,subtree:true});
$('#dlg')?.addEventListener('close',()=>{delete $('#dlg').dataset.f});
})();
