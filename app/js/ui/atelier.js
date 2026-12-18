/* ---------- Atelier: app bar, repo toolbar and menu structure ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/atelier.css?v=1'}));
const names={dash:'Overview',repos:'Repositories',auto:'Automate',hub:'Hub',codespaces:'Codespaces',vars:'Variables',inbox:'Inbox',stars:'Stars',gists:'Gists'};
let queued=false;
function paint(){queued=false;
 const head=$('#app header');
 if(head){let brand=head.querySelector('.at-brand');
  if(!brand){brand=document.createElement('div');brand.className='at-brand';brand.innerHTML='<small>GitPilot</small><b></b>';head.querySelector('#menu').after(brand);
   const out=head.querySelector('button[onclick="disc()"]');if(out){out.className='at-out';out.title='Disconnect';out.setAttribute('aria-label','Disconnect');out.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v9M7 6.5a8 8 0 1010 0"/></svg>'}
   const me=$('#sb .me'),logo=$('#sb h1');if(me&&logo)logo.after(me)}
  const title=S.repo&&S.view!='auto'?S.repo.name||S.repo.full_name:names[S.view]||'Overview',b=brand.querySelector('b');if(b.textContent!=title)b.textContent=title}
 const tabs=$('#main .tabs');
 if(tabs){const row=tabs.previousElementSibling;if(row?.classList.contains('row'))row.classList.add('at-actions');
  tabs.querySelectorAll('button').forEach(x=>{const clean=x.textContent.replace(/^[^A-Za-z]+/,'');if(clean!=x.textContent)x.textContent=clean})}}
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(paint)}}).observe($('#app'),{childList:true,subtree:true});
})();
