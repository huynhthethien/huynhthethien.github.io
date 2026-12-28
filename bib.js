// Shared by the website and the offline builder. IDs remain stable across edits.
function tex(s){
 return String(s).replace(/[–—]/g,'--').replace(/\s+/g,' ').replace(/([#$%&_{}])/g,'\\$1')
}
function bibEntry(p){
 const type=['article','inproceedings','misc'][p.type];
 const authors=p.authors.split(/,\s*(?:and\s+)?|\s+and\s+/i).map(a=>a.trim()).filter(Boolean);
 const names=authors.map(a=>a==='others'?a:tex(a)).join(' and ');
 const fields={title:'{'+tex(p.title)+'}',author:names,year:p.year};
 if(p.type!==2){
  fields[p.type===0?'journal':'booktitle']=tex(p.outlet||p.venue.split(',')[0]);
  for(const k of ['volume','number','pages'])if(p[k])fields[k]=tex(p[k]).replace(/(\d)-(\d)/g,'$1--$2');
  if(!p.pages&&/Early Access/i.test(p.venue))fields.note='Early access';
 }else{
  fields.howpublished='Republic of Korea, Patent No. '+p.registration;
 }
 if(p.doi)fields.doi=p.doi;
 const url=p.doi&&!p.preferPublisher?'https://doi.org/'+p.doi:p.links.find(u=>!u.includes('drive.google')&&!u.includes('github.com'));
 if(url)fields.url=url;
 return '@'+type+'{'+p.id+',\n'+Object.entries(fields).map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
}
function bibliography(items){return items.map(bibEntry).join('\n\n')+'\n'}
function downloadBib(items,name){
 const a=document.createElement('a');a.download=name+'.bib';
 a.href=URL.createObjectURL(new Blob([bibliography(items)],{type:'application/x-bibtex;charset=utf-8'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
