/* ---------- Flight deck: dock, dashboard hero, repo cards ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/deck.css?v=3'}));
const items=[['dash','Home','M3 11l9-8 9 8M5 10v10h14V10'],['repos','Repos','M5 4h14v16H7a2 2 0 010-4h12M5 18V4'],['auto','Automate','M13 2L4 14h7l-1 8 9-12h-7z'],['hub','Hub','M12 3a9 9 0 100 18 9 9 0 000-18zM15.500 8.500l-2 5-5 2 2-5z'],['menu','Menu','M4 7h16M4 12h16M4 17h10']];
const colors={JavaScript:'#f1e05a',TypeScript:'#3178c6',HTML:'#e34c26',CSS:'#8b5cf6',Python:'#4B8BBE',Java:'#b07219',Kotlin:'#A97BFF',Go:'#00ADD8',Rust:'#dea584',PHP:'#777BB4',Shell:'#89e051',Dart:'#00B4AB',Swift:'#F05138',Ruby:'#CC342D','C++':'#f34b7d','C#':'#178600'};
const dock=document.createElement('nav');dock.id='dk-dock';dock.setAttribute('aria-label','Main');
dock.innerHTML='<i></i>'+items.map(([k,label,d])=>`<button data-k="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${label}</button>`).join('');
dock.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k=='menu')return $('#sb')?.classList.toggle('open');go(b.dataset.k);scrollTo(0,0)};
document.body.append(dock);
let queued=false,lastTab='';
function paint(){queued=false;const inside=!!$('#sb');dock.classList.toggle('on',inside);if(!inside)return;
 const view=S.repo&&S.view!='auto'?'repos':S.view,at=items.findIndex(x=>x[0]==view),pill=dock.querySelector('i');
 pill.style.opacity=at<0?0:1;if(at>=0)pill.style.transform=`translateX(${at*100}%)`;
 dock.querySelectorAll('button').forEach(b=>{const on=b.dataset.k==view;b.classList.toggle('sel',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 const h=$('#main>h2');
 if(h&&S.view=='dash'&&!S.repo){const sub=h.nextElementSibling,row=sub?.nextElementSibling;
  if(row?.classList.contains('row')){const hero=document.createElement('section'),img=document.createElement('img');hero.className='dk-hero';img.className='dk-av';img.alt='';img.src=S.user.avatar_url;h.before(hero);hero.append(img,h,sub,row)}}
 document.querySelectorAll('.list .item[onclick^="openRepo"]:not(.dk-repo)').forEach(el=>{const name=el.querySelector('.g b')?.textContent||'',lang=(el.lastElementChild?.textContent||'').split('★')[0].trim(),tile=document.createElement('span');
  tile.className='dk-tile';tile.textContent=(name.split('/').pop()||'?')[0];el.style.setProperty('--lc',colors[lang]||'#7C5CFC');el.classList.add('dk-repo');el.parentElement.classList.add('dk-cards');el.prepend(tile)});
 const tabs=$('.tabs'),on=tabs?.querySelector('.on');if(on&&(on.textContent!=lastTab||!tabs.dataset.dk)){lastTab=on.textContent;tabs.dataset.dk=1;tabs.scrollLeft=on.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-on.offsetWidth)/2}}
new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(paint)}}).observe($('#app'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
