/* ---------- File preview: turns ## headings, **bold**, lists, links, code and tables into a readable page ---------- */
(()=>{
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/preview.css?v=1'}));
const safeUrl=u=>{const x=u.replace(/&amp;/g,'&').replace(/&quot;/g,'"').trim();return /^(https?:\/\/|mailto:|#)/i.test(x)?x.replace(/"/g,'%22'):null};
function inline(t){const codes=[];let s=esc(t).replace(/`([^`]+)`/g,(m,c)=>{codes.push(c);return '\u0000'+(codes.length-1)+'\u0000'});
 s=s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g,(m,a,u)=>{const x=safeUrl(u);return x&&/^https?:/i.test(x)?`<img src="${x}" alt="${a}" loading="lazy">`:`<span class="md-miss">🖼 ${a||'image'}</span>`})
  .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g,(m,a,u)=>{const x=safeUrl(u);return x?`<a href="${x}" target="_blank" rel="noopener noreferrer">${a}</a>`:a})
  .replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g,(m,p,u)=>`${p}<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`)
  .replace(/\*\*(.+?)\*\*|__(.+?)__/g,(m,a,b)=>`<strong>${a||b}</strong>`)
  .replace(/~~(.+?)~~/g,'<del>$1</del>')
  .replace(/\*(?!\s)(.+?)(?<!\s)\*/g,'<em>$1</em>').replace(/(^|[\s(])_(?!\s)(.+?)(?<!\s)_(?=$|[\s).,!?:;])/g,'$1<em>$2</em>');
 return s.replace(/\u0000(\d+)\u0000/g,(m,i)=>`<code>${codes[i]}</code>`)}
function md(src){const L=src.replace(/\r\n?/g,'\n').split('\n'),n=L.length;let out='',i=0;
 const isBlock=l=>/^(#{1,6}\s|```|~~~|>|\s*([-*+]|\d+[.)])\s+|\s*([-*_])(\s*\3){2,}\s*$)/.test(l)||/^\s*\|.*\|/.test(l);
 while(i<n){const l=L[i];
  if(!l.trim()){i++;continue}
  let m;
  if(m=l.match(/^(```|~~~)\s*([\w+-]*)/)){const fence=m[1],buf=[];i++;while(i<n&&!L[i].startsWith(fence)){buf.push(L[i]);i++}i++;out+=`<pre class="md-code"><code>${esc(buf.join('\n'))}</code></pre>`;continue}
  if(m=l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/)){out+=`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;i++;continue}
  if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)){out+='<hr>';i++;continue}
  if(/^\s*>/.test(l)){const b=[];while(i<n&&/^\s*>/.test(L[i])){b.push(L[i].replace(/^\s*>\s?/,''));i++}out+=`<blockquote>${md(b.join('\n'))}</blockquote>`;continue}
  if(/^\s*\|.*\|/.test(l)&&i+1<n&&/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(L[i+1])){const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()),h=cells(l);i+=2;let body='';while(i<n&&/^\s*\|.*\|/.test(L[i])){body+='<tr>'+cells(L[i]).map(c=>`<td>${inline(c)}</td>`).join('')+'</tr>';i++}out+=`<div class="md-tbl"><table><thead><tr>${h.map(c=>`<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;continue}
  if(/^\s*([-*+]|\d+[.)])\s+/.test(l)){const st=[];
   while(i<n){const x=L[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);if(!x)break;const ind=x[1].replace(/\t/g,'  ').length,t=/\d/.test(x[2])?'ol':'ul';
    while(st.length&&ind<st[st.length-1].ind){out+=`</li></${st.pop().t}>`}
    const top=st[st.length-1];if(!top||ind>top.ind){out+=`<${t}>`;st.push({t,ind})}else out+='</li>';
    const task=x[3].match(/^\[( |x|X)\]\s+(.*)$/);out+=task?`<li class="md-task"><input type="checkbox" disabled ${task[1]==' '?'':'checked'}> ${inline(task[2])}`:`<li>${inline(x[3])}`;i++}
   while(st.length)out+=`</li></${st.pop().t}>`;continue}
  const p=[l];i++;while(i<n&&L[i].trim()&&!isBlock(L[i])){p.push(L[i]);i++}out+=`<p>${p.map(inline).join('<br>')}</p>`}
 return out}
window.gpMd=md;
const ext=()=>(S.path.split('.').pop()||'').toLowerCase();
function render(text){const e=ext();
 if(['html','htm'].includes(e))return `<iframe class="pv-frame" sandbox="" srcdoc="${esc(text)}" title="HTML preview"></iframe><p class="dim">Shown safely: scripts are switched off.</p>`;
 if(e=='svg')return `<div class="pv-img"><img alt="SVG preview" src="data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(text)))}"></div>`;
 if(e=='json'){try{const j=JSON.stringify(JSON.parse(text),null,2);return `<pre class="md-code pv-json">${esc(j).replace(/(&quot;[^&]*?&quot;)(\s*:)?|\b(true|false|null)\b|(-?\d+\.?\d*(?:[eE][+-]?\d+)?)/g,(m,s,c,k,num)=>s?`<span class="${c?'k':'s'}">${s}</span>${c||''}`:k?`<span class="b">${m}</span>`:`<span class="n">${m}</span>`)}</pre>`}catch(err){return `<div class="card bad">This JSON has a mistake: ${esc(err.message)}</div>`}}
 return `<div class="md">${md(text)||'<p class="dim">Nothing to show.</p>'}</div>`}
const old=openFile;
openFile=function(f){old(f);const row=$('#tb .row'),ed=$('#ed');if(!row||!ed||$('#pv-btn'))return;
 const e=ext(),label=['html','htm'].includes(e)?'Page':e=='svg'?'Image':e=='json'?'Format':'Preview';
 const b=document.createElement('button');b.id='pv-btn';b.className='pri pv-btn';b.type='button';b.textContent='👁 '+label;row.querySelector('button[onclick*="clipboard"]')?.before(b)||row.append(b);
 const box=document.createElement('div');box.id='pv-box';box.hidden=true;ed.after(box);
 b.onclick=()=>{const on=box.hidden;if(on){box.innerHTML=render(ed.value);box.hidden=false;ed.hidden=true;b.textContent='✎ Edit'}else{box.hidden=true;ed.hidden=false;b.textContent='👁 '+label}}};
})();
