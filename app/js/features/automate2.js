/* ---------- Automate v2: examples, line numbers, status in header, result summary ---------- */
(()=>{
const EX=[
 ['List my repos',`// List your repositories, newest first
const repos = await gp.gh('/user/repos?per_page=100&sort=pushed');
for (const r of repos) gp.log(r.full_name, '★' + r.stargazers_count, r.language || '-');
gp.success('Found ' + repos.length + ' repositories');`],
 ['Open issues report',`// Which repositories have the most open issues?
const repos = await gp.gh('/user/repos?per_page=100');
const busy = repos.filter(r => r.open_issues_count > 0)
  .sort((a, b) => b.open_issues_count - a.open_issues_count);
if (!busy.length) gp.success('No open issues anywhere');
for (const r of busy) (r.open_issues_count > 10 ? gp.warn : gp.log)(r.name + ': ' + r.open_issues_count + ' open');`],
 ['Add a file',`// Adds NOTES.md to the repo chosen at the top
if (!gp.repo) { gp.error('Pick a repo at the top first'); return; }
if (!(await gp.confirm('Add NOTES.md to ' + gp.repo + '?'))) return;
await gp.write(gp.repo, 'NOTES.md', '# Notes\\n', 'Add NOTES.md');
gp.success('Added NOTES.md');`]
];
const HELP=[['Output',[['gp.log(…)','Print a line'],['gp.success(…)','Print a green success line'],['gp.warn(…)','Print a warning'],['gp.error(…)','Print an error'],['gp.progress(done, total)','Move the progress bar']]],
 ['GitHub',[['gp.gh(path, {method, body})','Call any GitHub API route'],['gp.user','Your GitHub profile'],['gp.repo','The repo chosen at the top, or null']]],
 ['Files',[['gp.read(repo, path, branch?)','Read a text file'],['gp.write(repo, path, text, message, branch?)','Create or update one file'],['gp.commit(repo, branch, files, message)','Commit many files at once. files = [{path, text}]'],['gp.tree(repo, branch)','List every file path']]],
 ['Control',[['gp.sleep(ms)','Wait a moment'],['gp.confirm(message)','Ask yes or no before something risky']]]];
const $$=(s,r=document)=>r.querySelector(s);
function gutter(){const sc=$$('#sc'),g=$$('#wb-gut');if(!sc||!g)return;const n=Math.max(1,sc.value.split('\n').length);if(+g.dataset.n!==n){g.dataset.n=n;g.textContent=Array.from({length:n},(_,i)=>i+1).join('\n')}g.scrollTop=sc.scrollTop}
function sum(){const e=$$('#wb-sum');if(!e)return;const n=t=>AL.filter(x=>x.type==t).length,api=n('api'),w=n('warn'),er=n('err'),s=(k,w)=>k+' '+w+(k==1?'':'s');
 if(!AL.length){e.className='wb-sum';e.textContent='Output appears here when you run a script.';return}
 e.className='wb-sum '+(er?'bad':w?'warn':'ok');e.innerHTML=`<b>${esc(alNow[1]||'')}</b><span>${s(api,'API call')}</span><span>${s(w,'warning')}</span><span>${s(er,'error')}</span>`}
function moveSyn(){const syn=$$('#wb-syn'),head=$$('.wb-head');if(!syn||!head||syn.parentNode===head)return;const foot=syn.parentNode;head.insertBefore(syn,$$('#al-meta'));if(foot.classList.contains('wb-foot'))foot.remove()}
function upgrade(){
 const sc=$$('#sc'),editor=sc?.closest('.wb-editor');if(!sc||!editor||$$('#wb-code'))return;
 sc.setAttribute('wrap','off');
 const code=document.createElement('div');code.id='wb-code';code.className='wb-code';
 const gut=document.createElement('div');gut.id='wb-gut';gut.className='wb-gut';gut.setAttribute('aria-hidden','true');
 const empty=editor.querySelector('.wb-empty');
 sc.before(code);code.append(gut,sc);if(empty)code.append(empty);
 sc.addEventListener('scroll',gutter);sc.addEventListener('input',gutter);gutter();
 if(empty&&!empty.querySelector('.wb-ex')){
  const ex=document.createElement('div');ex.className='wb-ex';
  ex.innerHTML='<small>Or try an example</small><div>'+EX.map((e,i)=>`<button type="button" data-ex="${i}">${esc(e[0])}</button>`).join('')+'</div>';
  ex.onclick=e=>{const b=e.target.closest('[data-ex]');if(!b)return;alReplace(EX[+b.dataset.ex][1]);toast('Example loaded. Tap Run script.');sc.dispatchEvent(new Event('input'))};
  empty.append(ex)}
 const log=$$('.wb-log');if(log&&!$$('#wb-sum')){const d=document.createElement('div');d.id='wb-sum';log.prepend(d)}
 const tl=$$('.wb-target small');if(tl)tl.textContent='Target repo (optional)';
 const hp=$$('.wb-panel[data-p=help]');if(hp)hp.innerHTML='<div class="wb-ref"><p>Scripts run in your browser with your token. Top-level <code>await</code> works. Press Ctrl or ⌘ + Enter to run.</p>'+HELP.map(([g,rows])=>`<h4>${g}</h4><dl>${rows.map(([c,d])=>`<dt><code>${esc(c)}</code></dt><dd>${esc(d)}</dd>`).join('')}</dl>`).join('')+'</div>';
 sum();[0,150,500,1200].forEach(t=>setTimeout(moveSyn,t))}
const prevAuto=auto;auto=function(){prevAuto.apply(this,arguments);upgrade()};
const wrap=n=>{const o=window[n];if(typeof o!='function')return;window[n]=function(){const r=o.apply(this,arguments);sum();gutter();return r}};
['alPaint','alState','alAdd','alMeta'].forEach(wrap);
const prevRun=runS;runS=function(){const r=prevRun.apply(this,arguments);innerWidth<1000&&setTimeout(()=>$$('.wb-run')?.scrollIntoView({behavior:'smooth',block:'start'}),80);return r};
})();
