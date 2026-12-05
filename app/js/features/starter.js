/* ---------- Starter screen: guided first-time setup ---------- */
(()=>{
const old=connect;
function build(){
 const c=$('#conn'),token=$('#tk');if(!c||!token||c.dataset.st)return;c.dataset.st=1;
 const form=token.closest('.card'),saved=[...c.children].find(x=>x!==form&&x.classList.contains('card')),title=c.querySelector('h1'),tag=title.nextElementSibling;
 const hero=document.createElement('section');hero.className='st-hero';hero.append(title,tag);
 hero.insertAdjacentHTML('beforeend','<div class="st-chips"><span>📁 Repos</span><span>⚡ Safe push</span><span>▶ Actions</span><span>🤖 AI prompt</span></div>');
 const steps=document.createElement('ol');steps.className='st-steps';
 steps.innerHTML=`<li><i>1</i><div class="st-body"><h3>Create your token</h3><p>It’s your key to GitHub. The choices are filled in for you.</p><button class="pri st-big" id="st-make">⚡ Create my first token</button></div></li>
 <li><i>2</i><div class="st-body"><h3>Generate and copy</h3><p>In the maker, tap <b>Generate on GitHub</b>. There, choose <b>Repository access</b>, tap <b>Generate token</b> and copy it.</p><p class="st-red">⚠️ GitHub shows it only <b>once</b>. Copy it before leaving and keep it safe.</p></div></li>
 <li><i>3</i><div class="st-body" id="st-slot"><h3>Paste and connect</h3></div></li>`;
 const notes=document.createElement('details');notes.innerHTML='<summary>How is my token stored?</summary>';notes.append(...form.querySelectorAll(':scope>p'));
 form.querySelector(':scope>b')?.remove();
 const paste=document.createElement('button');paste.type='button';paste.id='st-paste';paste.textContent='📋 Paste';token.closest('.row').append(paste);
 form.append(notes);
 c.append(hero);
 if(saved){saved.classList.add('st-saved');const more=document.createElement('details');more.className='st-more';more.innerHTML='<summary>➕ Add another account</summary>';more.append(steps);c.append(saved,more)}else c.append(steps);
 steps.querySelector('#st-slot').append(form);
 paste.onclick=async()=>{try{token.value=(await navigator.clipboard.readText()).trim();token.dispatchEvent(new Event('input',{bubbles:true}))}catch{token.focus();toast('Paste was blocked. Long-press the box and choose Paste.',1)}};
 token.addEventListener('input',()=>c.classList.toggle('st-ready',!!token.value.trim()));
 steps.querySelector('#st-make').onclick=()=>{const open=$('#app .tm-open');if(!open)return toast('Token maker is still loading. Tap again.');open.click();
  $('#tm-dlg [data-preset="GitPilot app"]')?.click();$('#tm-dlg [data-day="30"]')?.click();const n=$('#tm-name');if(n){n.value='GitPilot';n.dispatchEvent(new Event('input',{bubbles:true}))}}}
connect=function(){old();build()};
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/starter.css?v=1'}));
})();
