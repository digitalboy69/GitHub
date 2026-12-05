const setTheme=t=>{document.documentElement.dataset.t=t;try{localStorage.setItem('gp.theme',t)}catch{}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t=='light'?'#F3F5FB':'#06080E';const b=document.querySelector('.theme-toggle');if(b)b.setAttribute('aria-pressed',t=='light'?'true':'false')};
const toggleTheme=e=>{
  const btn=e&&e.currentTarget?e.currentTarget:document.querySelector('.theme-toggle');
  if(btn&&e&&typeof e.clientX==='number'){
    const r=btn.getBoundingClientRect();
    const rip=document.createElement('span');
    rip.className='gp-rip';
    rip.style.left=(e.clientX-r.left)+'px';
    rip.style.top=(e.clientY-r.top)+'px';
    btn.appendChild(rip);
    setTimeout(()=>rip.remove(),650);
  }
  setTheme(document.documentElement.dataset.t=='light'?'dark':'light');
};
setTheme(document.documentElement.dataset.t||'dark');


/* 🎨 Nav indicator auto-sync + cursor glow */
(function(){
  const moveInd=()=>{
    const aside=document.querySelector('#sb');
    if(!aside) return;
    const ind=aside.querySelector('.nav-ind');
    const on=aside.querySelector('.nav.on');
    if(!ind||!on) return;
    ind.style.height=on.offsetHeight+'px';
    ind.style.transform='translateY('+on.offsetTop+'px)';
    requestAnimationFrame(()=>ind.classList.add('ready'));
  };
  // Cursor glow tracker for nav buttons
  document.addEventListener('pointermove',(e)=>{
    const b=e.target.closest('#sb .nav');
    if(!b) return;
    const r=b.getBoundingClientRect();
    b.style.setProperty('--nx',(e.clientX-r.left)+'px');
    b.style.setProperty('--ny',(e.clientY-r.top)+'px');
  },{passive:true});
  // Re-sync on DOM changes (view switches / shell re-render)
  new MutationObserver(moveInd).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  addEventListener('load',moveInd);
  addEventListener('resize',moveInd);
})();
