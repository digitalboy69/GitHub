/* ---------- Hub redesign: hero search, three sections, category tiles ---------- */
(()=>{
let tab='keys';
const icons={'AI':'✨','Code & hosting':'🚀','Database & login':'🗄️','Payments':'💳','Email & SMS':'✉️','Chat & social':'💬','Maps, media & tools':'🧰','My links':'⭐'};
const hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);
const old=hub;
hub=function(){old();const box=$('#hb'),find=$('#hb-find');if(!box||!find)return;
 const hero=document.createElement('section');hero.className='hd-hero';box.prepend(hero);
 hero.append(box.querySelector(':scope>h2'),box.querySelector(':scope>.dim'),find);
 hero.querySelector('h2').textContent='Your key room';
 hero.querySelector('.dim').textContent='Find any key or settings page in seconds';
 find.placeholder='Search a key, e.g. OpenAI';find.setAttribute('aria-label','Search keys and pages');
 const nav=document.createElement('nav');nav.className='hd-tabs';nav.setAttribute('aria-label','Hub sections');
 nav.innerHTML=[['keys','Get keys'],['pages','Pages'],['sb','Supabase']].map(([k,l])=>`<button data-tab="${k}">${l}</button>`).join('');
 const panel={};for(const k of ['keys','pages','sb']){panel[k]=document.createElement('div');panel[k].dataset.p=k}
 let to='keys';
 for(const el of [...box.children]){if(el===hero)continue;
  if(el.id=='ac')to='keys';else if(el.tagName=='H3')to=/^(Your Supabase|Supabase token|Supabase key)/.test(el.textContent)?'sb':'pages';
  panel[el.id=='ac'?'keys':to].append(el)}
 box.append(nav,panel.keys,panel.pages,panel.sb);
 box.querySelectorAll('[data-cat]').forEach(b=>{const c=b.dataset.cat,n=[...box.querySelectorAll('.ac-card')].filter(x=>x.dataset.c==c).length;
  b.innerHTML=`<i aria-hidden="true">${icons[c]||'🔑'}</i><span>${esc(c)}</span><small>${n}</small>`});
 box.querySelectorAll('.ac-card').forEach(card=>{const name=card.querySelector('b').textContent,m=document.createElement('i');m.className='hd-mono';m.textContent=name[0];m.style.setProperty('--h',hue(name));m.setAttribute('aria-hidden','true');card.prepend(m)});
 const paint=()=>{const searching=!!find.value.trim();nav.hidden=searching;
  for(const k in panel)panel[k].hidden=searching?k=='sb':k!=tab;
  panel.pages.querySelectorAll('.hb-grid').forEach(g=>{const none=![...g.children].some(x=>!x.hidden);g.hidden=none;g.previousElementSibling.hidden=none});
  nav.querySelectorAll('button').forEach(b=>{const on=b.dataset.tab==tab;b.classList.toggle('sel',on);b.setAttribute('aria-current',on)})};
 nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();tab=b.dataset.tab;paint()};
 box.addEventListener('input',e=>{if(e.target===find)paint()});
 box.addEventListener('click',e=>{if(e.target.closest('[data-cat]'))setTimeout(()=>{paint();$('#ac .ac-safe')?.scrollIntoView({behavior:'smooth'})})},true);
 paint()};
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/hub-deluxe.css?v=1'}));
})();
