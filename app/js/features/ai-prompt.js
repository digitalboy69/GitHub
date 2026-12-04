/* ---------- Automate: ready-made AI prompt with optional repo link and API access ---------- */
let aiTask='';
const AI_RULES=`Reply with one complete JavaScript code block (never a patch, diff or terminal command) for my GitPilot web app, which runs it in the browser as the body of an async function (top-level await and return work; no import, require or Node.js) with these helpers: gp.repo (selected "owner/name", may be null), await gp.gh(path,{method,body}) for the GitHub REST API (body is an object), await gp.read(repo,path,branch) for file text, await gp.commit(repo,branch,[{path,text}],message) to create or overwrite files in one commit, await gp.confirm(message) before any change, await gp.prompt(message,default) for text input, and gp.log, gp.success, gp.error for output; read existing files before editing, stop if text to replace isn't found exactly once, and never guess code you haven't seen (ask me for it instead).`;
const aiKey=()=>'gp.aitoken.'+(S.user?.login||'');
const aiSaved=()=>{try{return localStorage.getItem(aiKey())||''}catch{return''}};
const aiRepo=()=>$('#lib-repo')?libTarget:S.repo?.full_name||'';
function aiBuild(mask){
 const repo=aiRepo(),link=$('#ai-repo').checked&&repo,api=$('#ai-api').checked,out=[];
 if(link){const branch=(typeof R!='undefined'&&R||[]).find(r=>r.full_name==repo)?.default_branch;out.push(`Repository: https://github.com/${repo}${branch?' (default branch: '+branch+')':''}`)}
 if(api){const token=$('#ai-token').value.trim()||S.token;
  out.push(`GitHub API access: ${link?'https://api.github.com/repos/'+repo:'https://api.github.com'}
Send this header: Authorization: Bearer ${mask?'•••••••• (hidden in preview)':token}
If you can make network requests, do the task directly through this API. Read files before editing, put changes on a new branch and open a pull request unless I say to push to the default branch, ask me before deleting anything or changing workflows, secrets or settings, and never repeat or store the token.
If you cannot make network requests, say so and follow the script rules below.`,'Script rules: '+AI_RULES)}
 else out.push(AI_RULES);
 out.push('My task: '+aiTask);return out.join('\n\n')}
function aiShow(){const v=$('#ai-view');if(v)v.textContent=aiBuild(true)}
async function aiTick(box){
 if(box.id=='ai-repo'&&box.checked&&!aiRepo()){box.checked=false;toast('Choose a repo in "Run on repo" first',1)}
 if(box.id=='ai-api'&&box.checked){const own=$('#ai-token').value.trim();
  box.checked=await uiConfirm(own?'Your AI token will be copied inside the prompt. Anyone who can read that chat can use it. Continue?':'WARNING: no AI token entered, so your LOGIN token will be copied inside the prompt with ALL its permissions. Anyone who can read that chat can use it. A limited AI token is much safer.\n\nUse the login token anyway?')}
 aiShow()}
function aiToken(el){try{el.value.trim()?localStorage.setItem(aiKey(),el.value.trim()):localStorage.removeItem(aiKey())}catch{}$('#ai-api').checked=false;aiShow()}
async function aiCopy(){
 if(($('#ai-repo').checked)&&!aiRepo())return toast('Choose a repo first',1);
 try{await navigator.clipboard.writeText(aiBuild(false));toast($('#ai-api').checked?'Copied WITH your token. Paste only into an AI you trust.':'AI prompt copied')}catch{toast('Copy was blocked by the browser',1)}}
const aiAuto=auto;
auto=function(){aiAuto();
 $('#main .al-box').insertAdjacentHTML('beforebegin',`<details class="card ai" open><summary>🤖 AI prompt</summary>
 <label for="ai-task">Your task</label><textarea id="ai-task" placeholder="Example: add a search box to the home page" oninput="aiTask=this.value;aiShow()">${esc(aiTask)}</textarea>
 <label class="ai-tick"><input type="checkbox" id="ai-repo" onchange="aiTick(this)"><span>Add repo link</span></label>
 <label class="ai-tick"><input type="checkbox" id="ai-api" onchange="aiTick(this)"><span>Add API access (includes a token)</span></label>
 <input type="password" id="ai-token" autocomplete="off" placeholder="Limited AI token (blank = login token)" value="${esc(aiSaved())}" onchange="aiToken(this)">
 <button class="pri" onclick="aiCopy()">📋 Copy AI prompt</button>
 <details><summary>Preview</summary><pre id="ai-view"></pre></details></details>`);
 aiShow()};
addEventListener('change',e=>{if(e.target.id=='lib-repo')aiShow()});
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/ai.css?v=1'}));
