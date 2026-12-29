// Run with Node.js. Only local repository data is read.
import {readFileSync as read, writeFileSync as write, mkdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const load=f=>read(f,'utf8');
const site='https://huynhthethien.github.io/';
const layout=load('scripts/layout.html');
const script=load('app.js');
const code=[load('data.js'),load('bib.js'),script.split("const viewer=$('dialog')")[0]].join('\n');
const context=vm.createContext({});
const run=s=>vm.runInContext(s,context);
run(code);
const data=run('db'),papers=data.papers,ids=new Set(),dois=new Set();
for(const p of papers){
 if(!/^[a-zA-Z][\w-]*$/.test(p.id)||ids.has(p.id))throw Error('Missing/duplicate ID '+p.id);
 ids.add(p.id);
 if(!p.title||!p.venue||!p.authors||!/^20\d\d$/.test(p.year)||![0,1,2].includes(p.type)||!Number.isInteger(p.area)||p.area<0||p.area>5)throw Error(p.id);
 if(p.doi){
  if(!/^10\.\d{4,9}\/[^{}\s]+$/i.test(p.doi)||dois.has(p.doi.toLowerCase()))throw Error('Check DOI '+p.id);
  dois.add(p.doi.toLowerCase());
 }
 if(p.links.some(u=>!/^https:\/\//.test(u)))throw Error('Invalid URL '+p.id);
}
for(const id of [...run('selected'),...data.people.flatMap(m=>m.papers)])if(!ids.has(id))throw Error('Unknown paper '+id);
for(const f of ['portrait.webp',...data.figures,...data.people.map(m=>m.photo).filter(Boolean),...data.photos.map(a=>a[0])])if(!existsSync(f))throw Error('Missing '+f);
const names=run('names()'),pages=run('pages');
const descriptions=[
 'Thien Huynh-The (Huỳnh Thế Thiện), HCM-UTE, Vietnam. Wireless communications, signal processing, machine learning and computer vision.',
 'Research projects on spectrum sensing, radio signal processing, computer vision and wireless networks at HCM-UTE.',
 'Browse journal articles, conference papers and patents by Thien Huynh-The. Filter by year, topic or venue and export BibTeX.',
 'Meet the researchers, students and alumni of the Intelligent Multimedia and Advanced Computing Lab at HCM-UTE.',
 'Teaching archive, practice exercises and thesis resources for HCM-UTE students in AI, programming, computer vision and IoT.',
 'Awards, media coverage and conference photographs of Thien Huynh-The.',
 'Biography, education and academic appointments of Thien Huynh-The, Senior Member of IEEE.',
 'Editorial roles, conference track chair appointments and program committee service of Thien Huynh-The.'
];
const profile={'@type':'Person','@id':site+'#person',name:'Thien Huynh-The',alternateName:'Huỳnh Thế Thiện',url:site,image:site+'portrait.webp',jobTitle:'Lecturer',affiliation:{'@type':'CollegeOrUniversity',name:run('school()')},sameAs:data.urls.slice(1,6).concat(run('git')),knowsAbout:run('areas()')};
const nav=[6,3,1,2,4,5,7];
const paths=pages.map((p,i)=>i?p+'/':'');
const sitemap=[];
for(let i=0;i<pages.length;i++){
 const dir=paths[i],url=site+dir,title=(i?names[i]+' | ':'')+'Thien Huynh-The | HCM-UTE';
 const ld={'@context':'https://schema.org','@type':i===0||i===6?'ProfilePage':'CollectionPage',url,name:title,description:descriptions[i],inLanguage:'en',[i===0||i===6?'mainEntity':'about']:profile};
 let html=layout.replace(/<title>.*?<\/title><meta name="description"[^>]+>/,`${i?'<base href="../">':''}<title>${title}</title>
<meta name="description" content="${descriptions[i]}">
<link rel="canonical" href="${url}"><link rel="alternate" type="application/x-bibtex" href="publications.bib" title="BibTeX">
<meta property="og:title" content="${title}"><meta property="og:description" content="${descriptions[i]}">
<meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${site}portrait.webp">
<meta name="twitter:card" content="summary"><script type="application/ld+json">${JSON.stringify(ld).replaceAll('<','\\u003c')}</script>`);
 const body=run('pageBody('+i+')');
 const doc=body.replace('<div id="results"></div>',()=>'<div id="results">'+papers.map(p=>'<p><b>'+run('escapeText')(p.title)+'</b><br>'+run('escapeText')(p.authors+' · '+p.venue)+(p.preferPublisher?' · <a href="'+p.links[0]+'">Publisher</a>':p.doi?' · <a href="https://doi.org/'+p.doi+'">DOI</a>':'')+'</p>').join('')+'</div>');
 html=html.replace('<body>','<body data-page="'+pages[i]+'">').replace('<nav id="nav"></nav>',()=>'<nav id="nav">'+nav.map(k=>'<a href="'+paths[k]+'">'+names[k]+'</a>').join('')+'</nav>').replace(/<main[^>]*>.*?<\/main>/s,()=>'<main id="content" tabindex="-1">'+doc+'</main>');
 if(i)mkdirSync(dir,{recursive:true});
 // Invalidate stale scripts and styles together with their generated pages.
 html=html.replace(/(src|href)="(style\.css|(?:app|data|bib)\.js)"/g,(_,attr,file)=>
   attr+'="'+file+'?v='+createHash('sha256').update(load(file)).digest('hex').slice(0,12)+'"');
 write(dir+'index.html',html);
 sitemap.push('<url><loc>'+url+'</loc></url>');
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap.join('\n')+'\n</urlset>\n');
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n');
write('publications.bib',run('bibliography(db.papers)'));
console.log(papers.length+' works, '+dois.size+' DOIs, '+pages.length+' pages');
