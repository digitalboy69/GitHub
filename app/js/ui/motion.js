/* Motion: touch glow, tap ripple, counting numbers */
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const glow=e=>{const el=e.target.closest&&e.target.closest('.card,.item');if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')};
addEventListener('pointermove',glow,{passive:true});
addEventListener('pointerdown',e=>{glow(e);const el=e.target.closest&&e.target.closest('button,.item');if(!el||calm)return;const r=el.getBoundingClientRect(),s=document.createElement('span');s.className='gp-rip';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';el.append(s);setTimeout(()=>s.remove(),600)});
if(calm)return;
new MutationObserver(()=>document.querySelectorAll('.m:not([data-c])').forEach(el=>{el.dataset.c=1;const text=el.textContent.trim(),n=Number(text);if(!/^\d+$/.test(text)||!n)return;const t0=performance.now();const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/300));el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})).observe(document.getElementById('app'),{childList:true,subtree:true});
})();
