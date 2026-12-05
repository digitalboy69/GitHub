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
