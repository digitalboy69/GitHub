/* ---------- Automate editor: live syntax check (green when OK) and the end of pasted code in view ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/diagnostics.css?v=1'}));
let acornP=null,timer=0,seq=0;
const loadAcorn=()=>acornP||(acornP=new Promise(ok=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/acorn@8.11.3/dist/acorn.js';s.onload=()=>ok(window.acorn||null);s.onerror=()=>ok(null);document.head.append(s)}));
async function check(code){if(!code.trim())return{k:'empty'};const ac=await loadAcorn();
 if(ac){try{ac.parse(code,{ecmaVersion:'latest',allowAwaitOutsideFunction:true,allowReturnOutsideFunction:true,allowHashBang:true});return{k:'ok'}}
  catch(e){const end=e.pos>=code.trimEnd().length;return{k:'err',line:e.loc?.line,col:e.loc?.column+1,msg:end?'The code ends too early. A bracket, quote or ` is probably not closed.':e.message.replace(/\s*\(\d+:\d+\)$/,'')}}}
 try{new(Object.getPrototypeOf(async function(){}).constructor)('gp','console',code);return{k:'ok'}}catch(e){return{k:'err',msg:e.message}}}
const grow=()=>{const sc=$('#sc');if(!sc)return;sc.style.setProperty('height','1px','important');const h=Math.min(Math.max(sc.scrollHeight+6,190),Math.round(innerHeight*.55));sc.style.setProperty('height',h+'px','important')};
function showEnd(){const sc=$('#sc');if(!sc)return;grow();sc.focus({preventScroll:true});sc.setSelectionRange(sc.value.length,sc.value.length);sc.scrollTop=sc.scrollHeight;
 const r=($('.wb-foot')||sc).getBoundingClientRect(),limit=innerHeight-190;if(r.bottom>limit)scrollBy({top:r.bottom-limit,behavior:'smooth'})}
async function run(){const sc=$('#sc'),chip=$('#wb-syn');if(!sc||!chip)return;const my=++seq,r=await check(sc.value);if(my!=seq)return;
 sc.closest('.wb-editor')?.setAttribute('data-syn',r.k);chip.className='wb-syn '+r.k;chip.dataset.line=r.line||'';
 chip.textContent=r.k=='ok'?'✓ Syntax OK':r.k=='err'?`✖ ${r.line?'Line '+r.line+': ':''}${r.msg}`:'Paste a script to check it'}
const schedule=()=>{clearTimeout(timer);timer=setTimeout(run,350)};
const jump=()=>{const sc=$('#sc'),n=+$('#wb-syn').dataset.line;if(!n)return;const lines=sc.value.split('\n'),idx=lines.slice(0,n-1).join('\n').length+(n>1?1:0);sc.focus();sc.setSelectionRange(idx,idx+(lines[n-1]||'').length);sc.scrollTop=Math.max(0,(n-3)*21)};
function setup(){const sc=$('#sc'),editor=sc?.closest('.wb-editor');if(!sc||!editor||$('#wb-syn'))return;
 const foot=document.createElement('div');foot.className='wb-foot';foot.innerHTML='<button type="button" id="wb-syn" class="wb-syn empty"></button><button type="button" id="wb-end" aria-label="Jump to the end of the code">⤓ End</button>';
 (editor.querySelector('.wb-warn')||sc).before(foot);
 $('#wb-syn').onclick=jump;$('#wb-end').onclick=showEnd;
 sc.addEventListener('input',()=>{grow();schedule()});sc.addEventListener('paste',()=>setTimeout(()=>{showEnd();schedule()},0));
 grow();run()}
const oldAuto=auto;auto=function(){oldAuto();setup()};
const oldMeta=alMeta;alMeta=function(){oldMeta();schedule()};
const oldPaste=alPaste;alPaste=async function(){await oldPaste.apply(this,arguments);showEnd()};
const oldReplace=alReplace;alReplace=function(v){oldReplace(v);requestAnimationFrame(()=>{grow();schedule()})};
})();
