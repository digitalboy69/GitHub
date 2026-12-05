function go(v){S.view=v;if(v!='auto')S.repo=null;shell();$('#main').innerHTML='<div class="sk"></div>';({dash,repos,auto,hub,codespaces,vars})[v]()}
const main=h=>$('#main').innerHTML=h,err=e=>main(`<div class="card bad">⚠ ${esc(e.message)}</div>`);
async function load(){if(!R.length)R=await gh('/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member');return R}
