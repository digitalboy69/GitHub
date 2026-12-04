/* ---------- Custom dialogs (confirm, prompt, alert) and a clipboard that works everywhere ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/modal.css?v=1'}));
const mk=()=>{const e=document.createElement('dialog');e.className='um';document.body.append(e);return e},main=mk(),paste=mk();let chain=Promise.resolve();
function run(el,s){return new Promise(res=>{const f=s.field;
 el.className='um'+(s.danger?' um-danger':'');
 el.innerHTML=`<div class="um-card"><div class="um-icon"></div><h3></h3><p></p>${f?`<div class="um-field">${f.multiline?'<textarea></textarea>':`<input type="${f.type||'text'}" autocomplete="off">`}${f.readonly?'<button type="button" class="um-mini um-copy">Copy</button>':f.nopaste?'':'<button type="button" class="um-mini um-paste">Paste</button>'}</div>`:''}<div class="um-actions">${s.alert||f?.readonly?'':'<button type="button" class="um-cancel"></button>'}<button type="button" class="um-ok"></button></div></div>`;
 const q=x=>el.querySelector(x),ok=q('.um-ok'),no=q('.um-cancel'),input=q('input,textarea');
 q('.um-icon').textContent=s.icon;q('h3').textContent=s.title;q('p').textContent=s.msg;ok.textContent=s.ok;if(no)no.textContent=s.cancel;
 if(input){input.value=f.value||'';input.placeholder=f.placeholder||'';input.readOnly=!!f.readonly}
 let done=false;const finish=v=>{if(done)return;done=true;el.classList.add('um-out');setTimeout(()=>{el.close();res(v)},130)},cancel=()=>finish(input?null:false);
 ok.onclick=()=>finish(input?input.value:true);if(no)no.onclick=cancel;el.oncancel=e=>{e.preventDefault();cancel()};el.onclick=e=>{if(e.target===el)cancel()};
 q('.um-paste')&&(q('.um-paste').onclick=async()=>{const t=await navigator.clipboard.readText();if(t)input.value=t;input.focus()});
 q('.um-copy')&&(q('.um-copy').onclick=async()=>{try{await navigator.clipboard.writeText(input.value);q('.um-copy').textContent='Copied ✔'}catch{input.select()}});
 input&&!f.multiline&&input.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();ok.click()}});
 el.showModal();if(input){input.focus();if(!f.multiline)input.select()}else ok.focus()})}
const risky=/warning|delete|remove|replace|cannot be undone|anyone who can|unsaved|lose/i;
const queue=s=>chain=chain.then(()=>run(main,s));
window.uiConfirm=(msg,o={})=>{const d=o.danger??risky.test(msg);return queue({icon:d?'⚠️':'❓',title:o.title||(d?'Please confirm':'Confirm'),msg,ok:o.ok||(d?'Continue':'OK'),cancel:o.cancel||'Cancel',danger:d})};
window.uiPrompt=(msg,o={})=>queue({icon:o.readonly?'🔗':'✏️',title:o.title||(o.readonly?'Your link':'Enter a value'),msg,ok:o.ok||'OK',cancel:o.cancel||'Cancel',field:{value:o.value,placeholder:o.placeholder,type:o.type,multiline:o.multiline,readonly:o.readonly}});
window.uiAlert=(msg,o={})=>queue({icon:o.icon||'ℹ️',title:o.title||'Notice',msg,ok:o.ok||'OK',alert:true,danger:!!o.danger});
window.hubTick=async el=>{if(el.checked&&!await uiConfirm('Saved Supabase keys and tokens will be copied into the prompt. Anyone who can read that chat can use them. Continue?',{danger:true,title:'Share saved keys?'}))el.checked=false;aiShow()};
/* clipboard: works even when the browser or app blocks direct reading */
const nat=navigator.clipboard;
const legacy=t=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';(document.querySelector('dialog[open]')||document.body).append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok};
const pasteBox=()=>run(paste,{icon:'📋',title:'Paste here',msg:'Tap the box, then long-press and choose Paste. It continues by itself.',ok:'Use text',cancel:'Cancel',field:{multiline:true,nopaste:true,placeholder:'Long-press here, then Paste'}}).then(v=>v||'');
const api={async writeText(t){try{if(nat?.writeText)return await nat.writeText(t)}catch{}if(!legacy(t))throw Error('Copy was blocked')},
 async readText(){let t='';try{if(nat?.readText)t=await nat.readText()}catch{}if(t)return t;const p=pasteBox();paste.querySelector('textarea')?.addEventListener('paste',()=>setTimeout(()=>paste.querySelector('.um-ok')?.click(),0));return p}};
try{Object.defineProperty(navigator,'clipboard',{value:api,configurable:true})}catch{}
})();
