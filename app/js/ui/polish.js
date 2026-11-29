/* ---------- Final polish: editor first on Automate ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/polish.css?v=1'}));
const old=auto;
auto=function(){old();
 const main=$('#main'),editor=$('#sc')?.closest('.al-box'),log=$('#al-logs')?.closest('.al-box');if(!editor||!log)return;
 const pick=$('#lib-repo'),lib=main.querySelector('.lib'),ai=main.querySelector('.card.ai');
 if(pick){const bar=document.createElement('div');bar.className='pf-repo';bar.append(main.querySelector('label[for="lib-repo"]'),pick);editor.before(bar)}
 let last=log;
 for(const block of [lib,ai])if(block){last.after(block);last=block}
 if(ai)ai.open=false;
 const warn=main.querySelector('.al-warn');if(warn)$('#al-prog')?.after(warn)}
})();
