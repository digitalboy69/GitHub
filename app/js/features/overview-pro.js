/* ---------- Overview screen and bottom dock ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/overview-pro.css?v=1'}));
const SV=(p,c='')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const P={plus:'M12 5v14M5 12h14',clone:'M12 4v11m-4-4l4 4 4-4M5 20h14',browse:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',refresh:'M20 11a8 8 0 10-2.300 5.700M20 4v7h-7',repo:'M5 4h14v16H7a2 2 0 010-4h12M5 18V4',star:'M12 3l2.800 5.700 6.200.9-4.500 4.400 1 6.200-5.500-3-5.500 3 1-6.200L3 9.600l6.200-.9z',issue:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 8v5M12 16h.01',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',lock:'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z',globe:'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',chev:'M9 6l6 6-6 6'};
const COL={JavaScript:'#f1e05a',TypeScript:'#3178c6',HTML:'#e34c26',CSS:'#8b5cf6',Python:'#4B8BBE',Java:'#b07219',Kotlin:'#A97BFF',Go:'#00ADD8',Rust:'#dea584',PHP:'#777BB4',Shell:'#89e051',Dart:'#00B4AB',Swift:'#F05138',Ruby:'#CC342D','C++':'#f34b7d','C#':'#178600',Markdown:'#8D95A4'};
const color=l=>COL[l]||'#7F948A';
const row=x=>{const [o,n]=x.full_name.split('/'),c=color(x.language);return `<div class="ov-repo" role="button" tabindex="0" onclick="openRepo('${x.full_name}')" onkeydown="if(event.key=='Enter')openRepo('${x.full_name}')"><i class="ov-mono" style="--lc:${c}">${esc(n[0]||'?')}</i><div class="ov-info"><div class="ov-name"><span><small>${esc(o)}/</small>${esc(n)}</span><em class="ov-vis">${SV(x.private?P.lock:P.globe)}${x.private?'Private':'Public'}</em></div><p>${esc(x.description||'No description')}</p><div class="ov-meta">${x.language?`<span><i class="ov-dot" style="background:${c}"></i>${esc(x.language)}</span>`:''}<span>${SV(P.star)}${x.stargazers_count}</span><span>${ago(x.pushed_at)}</span></div></div>${SV(P.chev,'ov-go')}</div>`};
dash=async function(){try{
 const r=await load(),own=r.filter(x=>x.owner.login==S.user.login),L={};r.forEach(x=>x.language&&(L[x.language]=(L[x.language]||0)+1));
 const langs=Object.entries(L).sort((a,b)=>b[1]-a[1]).slice(0,6),tot=langs.reduce((a,b)=>a+b[1],0)||1,h=new Date().getHours(),hello=h<12?'Good morning':h<18?'Good afternoon':'Good evening',name=S.user.name||S.user.login;
 const acts=[['New repo','plus','newRepo()',1],['Clone URL','clone','typeof cloneUrl==\'function\'?cloneUrl():toast(\'Clone is not installed\',1)'],['Browse','browse',"go('repos')"]];
 const stats=[['Repositories',r.length,'repo'],['Owned by you',own.length,'user'],['Stars',r.reduce((a,x)=>a+x.stargazers_count,0),'star'],['Open issues + PRs',r.reduce((a,x)=>a+x.open_issues_count,0),'issue']];
 main(`<div id="ov"><section class="ov-top"><img class="ov-av" src="${esc(S.user.avatar_url||'')}" alt=""><div class="ov-hi"><h2>${hello}, ${esc(name.split(" ")[0])}</h2></div><button class="ov-sync" onclick="go('dash')" aria-label="Refresh repositories">${SV(P.refresh)}<span>Updated ${new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span></button></section>
 <section class="ov-actions">${acts.map(([l,i,f,pri])=>`<button class="${pri?'pri':''}" onclick="${f}">${SV(P[i])}<span>${l}</span></button>`).join('')}</section>
 <h3>Recently pushed<a class="ov-all" onclick="go('repos')">See all ${r.length} ›</a></h3><div class="ov-list">${r.slice(0,5).map(row).join('')||'<div class="ov-empty">No repositories yet. Tap New repo to create your first one.</div>'}</div>
 <h3>At a glance</h3>
 <section class="ov-stats">${stats.map(([l,v,i])=>`<div class="ov-stat">${SV(P[i])}<div><span class="m">${v}</span><small>${l}</small></div></div>`).join('')}</section>
 ${r.length>=100?'<p class="ov-note">Counts cover your 100 most recently pushed repositories. GitHub counts pull requests as issues.</p>':''}
 <h3>Languages</h3><div class="ov-card"><div class="ov-bar">${langs.map(([k,v])=>`<i title="${esc(k)}" style="width:${v/tot*100}%;background:${color(k)}"></i>`).join('')}</div><div class="ov-legend">${langs.map(([k,v])=>`<span><i style="background:${color(k)}"></i>${esc(k)}<b>${v}</b></span>`).join('')||'<span>No language data yet</span>'}</div></div>
 </div>`)}catch(e){err(e)}};
/* dock: lifted orb that slides to the active tab */
const dock=$('#dk-dock');if(!dock)return;
const orb=document.createElement('b');orb.className='dk-orb';dock.append(orb);let last='';
function place(){const sel=dock.querySelector('button.sel');if(!sel||!dock.classList.contains('on')||!sel.offsetWidth){orb.style.opacity=0;return}
 orb.style.opacity=1;orb.style.transform='translateX('+(sel.offsetLeft+sel.offsetWidth/2-27)+'px)';if(sel.dataset.k!=last){last=sel.dataset.k;orb.innerHTML=sel.querySelector('svg').outerHTML}requestAnimationFrame(()=>orb.classList.add('ready'))}
new MutationObserver(()=>requestAnimationFrame(place)).observe(dock,{attributes:true,subtree:true,attributeFilter:['class']});addEventListener('resize',place);requestAnimationFrame(place);
})();
