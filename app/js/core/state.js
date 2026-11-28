const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S={token:null,user:null,repo:null,branch:null,tab:'files',path:'',view:'dash'},R=[],cache={};
const ago=d=>{if(!d)return'—';const s=(Date.now()-new Date(d))/1e3;return s<3600?Math.max(1,s/60|0)+'m ago':s<86400?(s/3600|0)+'h ago':(s/86400|0)+'d ago'};
