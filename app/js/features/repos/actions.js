async function wf(k,a){try{await gh(`${rp()}/actions/runs/${cache.w[k].id}/${a}`,{method:'POST'});toast(a+' requested');setTimeout(T.actions,1500)}catch(e){toast(e.message,1)}}
