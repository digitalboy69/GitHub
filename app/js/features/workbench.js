/* ---------- Automate workbench: target, editor, sticky run bar, tabbed panels ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/workbench.css?v=1'}));
const SVG=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const IC={paste:'M9 4h6v3H9zM7 5H5v15h14V5h-2',copy:'M8 8h11v12H8zM5 16V4h11',open:'M3 7h6l2 2h10v10H3z',save:'M12 4v11m-4-4l4 4 4-4M5 20h14',clear:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',undo:'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3'};
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const TABS=[['log','Log'],['saved','Saved'],['ai','AI prompt'],['help','Help']];
let tab=(()=>{try{return localStorage.getItem('gp.wbtab')||'log'}catch{return'log'}})();
function arrange(){
 const main=$('#main'),sc=$('#sc');if(!main||!sc||$('#wb'))return;
 const q=s=>main.querySelector(s),repo=q('.pf-repo'),editor=sc.closest('.al-box'),actions=q('.al-actions'),prog=$('#al-prog'),warn=q('.al-warn'),logBox=$('#al-logs').closest('.al-box'),lib=q('.lib'),ai=q('.card.ai'),help=[...main.children].find(x=>x.tagName=='DETAILS'&&x.classList.contains('dim'));
 const wb=el('div');wb.id='wb';
 /* target */
 const tgt=el('section','wb-target','<span class="wb-ic">🎯</span><div class="wb-grow"><small>Runs on this repo</small></div>');
 const pick=$('#lib-repo');if(pick)tgt.querySelector('.wb-grow').append(pick);
 /* editor */
 editor.classList.add('wb-editor');
 const bar=editor.querySelector('.al-bar');bar.classList.add('wb-tools');
 const tool=(sel,k,label)=>{const b=bar.querySelector(sel);if(!b)return;const inp=b.querySelector('input');b.textContent='';b.insertAdjacentHTML('afterbegin',SVG(IC[k])+`<span>${label}</span>`);if(inp)b.append(inp);b.title=label};
 tool('[onclick^="alPaste"]','paste','Paste');tool('[onclick^="alCopy"]','copy','Copy');tool('label.btn','open','Open');tool('[onclick^="alSave"]','save','Export');tool('[onclick^="alReplace(\'\')"]','clear','Clear');tool('#al-undo','undo','Undo');
 const head=el('div','wb-head','<span class="wb-file"><i></i>script.js</span>');const meta=$('#al-meta');if(meta)head.append(meta);
 editor.prepend(head);
 const empty=el('div','wb-empty',`<div class="wb-float">${SVG('M8 6l-5 6 5 6M16 6l5 6-5 6M14 4l-4 16')}</div><b>Paste a script to begin</b><span>Copy one from an AI chat or open a saved script.</span><div class="wb-cta"><button class="pri" type="button" data-w="paste">${SVG(IC.paste)}Paste</button><button type="button" data-w="saved">Saved scripts</button></div>`);
 sc.after(empty);
 if(warn){warn.className='wb-warn';warn.innerHTML=SVG('M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z')+'<span>Runs with your token’s full access. Only run code you trust.</span>';editor.append(warn)}
 /* run bar */
 const run=el('div','wb-run');run.append(prog,actions);
 /* tabs and panels */
 const nav=el('nav','wb-tabs');nav.setAttribute('aria-label','Automate sections');nav.innerHTML='<i class="wb-ind"></i>'+TABS.map(([k,l])=>`<button type="button" data-t="${k}">${l}<b class="wb-badge"></b></button>`).join('');
 const panels=el('div','wb-panels');const P={};TABS.forEach(([k])=>{P[k]=el('section','wb-panel');P[k].dataset.p=k;panels.append(P[k])});
 logBox.classList.add('wb-log');P.log.append(logBox);
 if(lib)P.saved.append(lib);
 if(ai){ai.open=true;ai.classList.add('wb-flat');P.ai.append(ai)}
 if(help){help.open=true;help.classList.add('wb-flat');P.help.append(help)}
 wb.append(tgt,editor,run,nav,panels);
 [...main.children].forEach(c=>c.remove());main.append(wb);
 /* behaviour */
 const ind=nav.querySelector('.wb-ind');
 const show=(k,save=true)=>{tab=k;if(save)try{localStorage.setItem('gp.wbtab',k)}catch{}
  nav.querySelectorAll('button').forEach(b=>{const on=b.dataset.t==k;b.classList.toggle('on',on);if(on){ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft}px)`}});
  for(const x in P){const on=x==k;if(on&&P[x].hidden)P[x].hidden=false;if(!on)P[x].hidden=true}};
 nav.onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};
 empty.onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;if(b.dataset.w=='paste')alPaste();else{show('saved');nav.scrollIntoView({behavior:'smooth',block:'center'})}};
 const badges=()=>{const l=nav.querySelector('[data-t=log] .wb-badge'),s=nav.querySelector('[data-t=saved] .wb-badge'),errs=document.querySelectorAll('#al-logs .al-err').length,n=document.querySelectorAll('#al-logs .al-row').length;
  l.textContent=errs?errs:'';l.className='wb-badge'+(errs?' bad':n?' ok':'');if(!errs&&n)l.textContent=n;
  const c=typeof libGet=='function'?libGet().length:0;s.textContent=c||''};
 new MutationObserver(badges).observe(panels,{childList:true,subtree:true});badges();
 requestAnimationFrame(()=>{show(tab,false);ind.classList.add('on')});
 window.wbShow=show}
alMeta=function(){const e=$('#al-meta'),v=cache.sc||'';if(!e)return;e.textContent=(v?v.split('\n').length:0)+' lines · '+v.length+' chars';const u=$('#al-undo');if(u)u.disabled=alPrev==null};
const old=auto;auto=function(){old();arrange()};
const oldRun=runS;runS=function(){window.wbShow?.('log');return oldRun.apply(this,arguments)};
})();
