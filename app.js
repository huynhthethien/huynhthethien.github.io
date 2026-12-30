const $=s=>document.querySelector(s);
let vi=false;
try{vi=localStorage.lang==='vi'}catch{}
const t=(en,v)=>vi?v:en;
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function link(u,label,cls=''){return `<a class="ext ${cls}" target="_blank" rel="noopener" href="${escapeText(u)}">${label}</a>`}
const group=(title,body,more='')=>`<section class="wrap"><div class="heading"><h2>${title}</h2>${more}</div>${body}</section>`;
const row=(tag,title,body='',tagName='h3')=>`<div class="row"><div class="tag">${tag}</div><div><${tagName}>${title}</${tagName}>${body}</div></div>`;
const list=items=>'<div class="list">'+items.join('')+'</div>';

const git='https://github.com/ThienHuynhThe';
const school=()=>t('Ho Chi Minh City University of Technology and Engineering','Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh');
const types=()=>t(['Journal','Conference','Patent'],['Tạp chí','Hội nghị','Bằng sáng chế']);
const byId=id=>db.papers.find(p=>p.id===id);
const areas=()=>t(['Spectrum sensing & radar','Signal processing & channel estimation','AI, distributed computing & applications','Computer vision & imaging','Human activity & behavior','Wireless networks & IoT'],['Cảm biến phổ và radar','Xử lý tín hiệu và ước lượng kênh','AI, điện toán phân tán và ứng dụng','Thị giác máy tính và xử lý ảnh','Hoạt động và hành vi con người','Mạng vô tuyến và IoT']);
const selected=['ht001','ht025','ht012','ht023','ht098','ht100','ht110','ht136'];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').replace(/[^\p{L}\d]+/gu,' ').trim();
// Match complete author names only. Nonstandard bylines are curated in data.js.
function indexMembers(people,papers){
 const owners=new Map();
 for(const m of people){
  m.papers=[];
  for(const name of [m.name.replace(/^\(.*?\)\s*/,''),...(m.authorNames||[])]){
   const key=norm(name);
   owners.set(key,owners.has(key)&&owners.get(key)!==m?null:m);
  }
 }
 for(const p of [...papers].sort((a,b)=>b.year-a.year)){
  const authors=p.authors.split(/,\s*(?:and\s+)?|\s+and\s+/i);
  for(const m of new Set(authors.map(a=>owners.get(norm(a)))))if(m)m.papers.push(p.id);
 }
}
indexMembers(db.people,db.papers);
const citation=p=>p.authors+', “'+p.title+',” '+p.venue;
const source=p=>p.doi&&!p.preferPublisher?'https://doi.org/'+p.doi:p.links.find(u=>!u.includes('drive.google')&&!u.includes('github.com'));
function compact(p){
 return `<li>${source(p)?link(source(p),escapeText(p.title)):escapeText(p.title)} <small>· ${p.year}</small></li>`
}
function paper(p){
 const links=p.links.filter(u=>!p.doi||p.preferPublisher||u.includes('github.com')||u.includes('drive.google')).map(u=>link(u,u.includes('github')?t('Code','Mã nguồn'):u.includes('drive.google')?t('Slides','Trình chiếu'):t('Publisher','Nhà xuất bản'))).join('');
 const title=escapeText(p.title);
 const bib='<details class="bib"><summary>BibTeX</summary><pre>'+escapeText(bibEntry(p))+'</pre><div class="links"><button class="plain" data-bib="'+p.id+'">'+t('Copy BibTeX','Sao chép BibTeX')+'</button><button class="plain" data-save="'+p.id+'">'+t('Download .bib','Tải .bib')+'</button></div></details>';
 const doi=p.doi&&!p.preferPublisher?link('https://doi.org/'+p.doi,'DOI · '+p.doi):'';

 return row(`${p.year}${Number(p.year)>new Date().getFullYear()?t(' (issue year)',' (năm của số báo)'):''} · ${types()[p.type]} · ${areas()[p.area]}`,title,`<p>${escapeText(p.authors).replace(/Thien Huynh[- ]The|Huynh-The Thien/gi,'<strong>$&</strong>')}</p><p><em>${escapeText(p.venue)}</em></p><div class="links">${doi}${p.links.length===1&&p.links[0].includes("doi.org/")?"":links}<button class="plain" data-copy="${p.id}">${t('Copy citation','Sao chép trích dẫn')}</button></div>${bib}`,'h2')
}
let q='',year='',kind='',area='',limit=25,current=1,mode='',order='recent',matches=[];
const count=typ=>db.papers.filter(p=>p.type===typ).length;
const options=(items,all)=>`<option value="">${all}</option>`+items.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
function publications(){
 const ph=t('Title, author, venue, DOI or year','Tên bài, tác giả, DOI hoặc năm');
 return group(names()[2],`<p>${t(count(0)+' journal papers · '+count(1)+' conference papers · '+count(2)+' patents',count(0)+' bài tạp chí · '+count(1)+' bài hội nghị · '+count(2)+' bằng sáng chế')}</p>
 <div class="filters"><input type="search" aria-label="${ph}" placeholder="${ph}" id="query">
 <select id="mode" aria-label="${t('Collection','Danh mục')}"><option value="">${t('All works','Tất cả công trình')}</option><option value="selected">${t('Selected works','Công trình tiêu biểu')}</option><option value="code">${t('With code','Có mã nguồn')}</option></select>
 <select id="area" aria-label="${t('Topic','Chủ đề')}">${options(areas(),t('All topics','Tất cả chủ đề'))}</select>
 <select id="kind" aria-label="${t('Type','Loại')}">${options(types(),t('All types','Tất cả loại'))}</select>
 <select id="year" aria-label="${t('Year','Năm')}"><option value="">${t('All years','Tất cả các năm')}</option>${[...new Set(db.papers.map(p=>p.year))].sort().reverse().map(y=>`<option>${y}</option>`).join('')}</select>
 <select id="order" aria-label="${t('Order','Thứ tự')}"><option value="recent">${t('Newest first','Mới nhất')}</option><option value="old">${t('Oldest first','Cũ nhất')}</option><option value="az">A–Z</option></select>
 <button id="reset" class="plain">${t('Reset','Đặt lại')}</button></div><div id="results"></div>`,link(db.urls[1],'Google Scholar'))
}
function filter(){
 const words=norm(q).split(' ');
 matches=db.papers.filter(p=>(kind===''||+kind===p.type)&&(!year||year===p.year)&&(area===''||+area===p.area)&&(!mode||(mode==='selected'?selected.includes(p.id):p.links.some(u=>u.includes('github.com'))))&&words.every(w=>norm(citation(p)+' '+p.year+' '+(p.doi||'')).includes(w)));
 matches.sort((a,b)=>order==='az'?a.title.localeCompare(b.title):order==='old'?a.year-b.year:b.year-a.year);
 const last=Math.max(1,Math.ceil(matches.length/limit));
 current=Math.min(current,last);
 const start=current===1?0:(current-1)*limit,end=Math.min(matches.length,current*limit);
 const pages=last>1?'<div class="paging" role="group" aria-label="'+t('Pages','Trang')+'">'+
   Array.from({length:last+2},(_,i)=>{
    const dest=i===0?current-1:i===last+1?current+1:i;
    const label=i===0?'←':i===last+1?'→':i;
    const active=i===current?' aria-current="page"':'';
    const disabled=dest<1||dest>last?' disabled':'';
    return '<button data-page="'+dest+'" aria-label="'+t('Page ','Trang ')+dest+'"'+active+disabled+'>'+label+'</button>'
   }).join('')+'</div>':'';
 const range=(matches.length? (start+1)+'–'+end+' / ':'')+matches.length+' '+t('results','kết quả');
 const size='<div class="pubsize"><label>'+t('Per page','Mỗi trang')+' <select id="size">'+
 [25,50,100,Infinity].map(n=>'<option value="'+n+'"'+(n===limit?' selected':'')+'>'+(isFinite(n)?n:t('All','Tất cả'))+'</option>').join('')+
 '</select></label><button id="showAll"'+(limit===Infinity?' disabled':'')+'>'+t('Show All','Xem tất cả')+'</button></div>';
 $('#results').innerHTML=`<div class="status"><span aria-live="polite">${range}</span>${matches.length?'<button class="plain" id="exportBib">'+t('Export results (.bib)','Xuất kết quả (.bib)')+'</button><button class="plain" id="export">'+t('Download citations (.txt)','Tải trích dẫn (.txt)')+'</button>':t('Try another keyword or reset filters.','Thử từ khóa khác hoặc đặt lại bộ lọc.')}</div>`+size+pages+matches.slice(start,end).map(paper).join('')+pages;
 const update=(n,per)=>{
  current=n;limit=per;
  const par=new URLSearchParams(location.hash.split('?')[1]);
  if(n>1)par.set('page',n);else par.delete('page');
  if(per===25)par.delete('size');else par.set('size',isFinite(per)?per:'all');
  history.replaceState(null,'',(location.protocol==='file:'?'':location.pathname)+'#publications'+(par.size?'?'+par:''));
  filter();
  $('#results').focus({preventScroll:true});
  $('#results').scrollIntoView({block:'start'});
 };
 $('#size').onchange=e=>update(1,Number(e.target.value));
 $('#showAll').onclick=()=>update(1,Infinity);
 for(const btn of document.querySelectorAll('.paging button'))btn.onclick=()=>update(Number(btn.dataset.page),limit);
 if($('#exportBib'))$('#exportBib').onclick=()=>downloadBib(matches,'ThienHuynhThe');
 if($('#export'))$('#export').onclick=()=>{
 const a=document.createElement('a');a.download='HuynhThe-publications.txt';a.href=URL.createObjectURL(new Blob([matches.map(p=>citation(p)+(source(p)?'\n'+source(p):'')).join('\n\n')],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function initPubs(){
 const params=new URLSearchParams(location.hash.split('?')[1]);
 q=params.get('q')||'';kind=params.get('kind')||'';year=params.get('year')||'';area=params.get('area')||'';mode=params.get('mode')||'';order=params.get('order')||'recent';
 $('#results').tabIndex=-1;
 const size=params.get('size');
 limit=size==='all'?Infinity:['50','100'].includes(size)?Number(size):25;
 current=Math.max(1,parseInt(params.get('page'),10)||1);
 for(const [k,v] of Object.entries({query:q,year,kind,area,mode,order}))$('#'+k).value=v;
 $('.filters').oninput=()=>{
 q=$('#query').value;kind=$('#kind').value;year=$('#year').value;area=$('#area').value;mode=$('#mode').value;order=$('#order').value;current=1;
 const par=new URLSearchParams();for(const [k,v] of Object.entries({q,year,kind,area,mode,order}))if(v&&v!=='recent')par.set(k,v);
 if(limit!==25)par.set('size',isFinite(limit)?limit:'all');
 history.replaceState(null,'',(location.protocol==='file:'?'':location.pathname)+'#publications'+(par.size?'?'+par:''));filter()
 };
 $('#reset').onclick=()=>{history.replaceState(null,'',(location.protocol==='file:'?'':location.pathname)+'#publications');initPubs()};
 $('#results').onclick=async e=>{
 const save=e.target.closest('[data-save]');
 if(save){downloadBib([byId(save.dataset.save)],save.dataset.save);return}
 const b=e.target.closest('[data-copy],[data-bib]');if(!b)return;
 const text=b.dataset.bib?bibEntry(byId(b.dataset.bib)):citation(byId(b.dataset.copy));
 try{await navigator.clipboard.writeText(text);b.textContent=t('Copied','Đã sao chép')}
 catch{const box=document.createElement('textarea');box.value=text;box.readOnly=true;box.setAttribute('aria-label',t('Citation','Trích dẫn'));b.replaceWith(box);box.select()}
 };filter()
}
function topics(){
 const themes=[
 ['Radar waveforms and spectrum sensing','Dạng sóng radar và cảm biến phổ','When radar and communication signals overlap, a receiver must locate occupied frequency bands and distinguish the waveforms. We study time–frequency representations and neural networks that classify short observations or segment a spectrogram.','Khi tín hiệu radar và thông tin chồng lấn, máy thu cần xác định vùng phổ bị chiếm dụng và phân biệt các dạng sóng. Nhóm nghiên cứu biểu diễn thời gian – tần số và mạng nơ-ron để phân loại đoạn tín hiệu ngắn hoặc phân đoạn phổ đồ.',0,[0,1],[1,25,86]],
 ['Modulation recognition and channel estimation','Nhận dạng điều chế và ước lượng kênh','How much can a receiver infer from a short sequence of samples? MCNet uses several convolutional blocks to recognize modulation. Related work studies channel estimation from pilot signals in MIMO systems.','Máy thu có thể suy ra những gì từ một chuỗi mẫu ngắn? MCNet dùng nhiều khối tích chập để nhận dạng điều chế. Một hướng liên quan là ước lượng kênh từ tín hiệu hoa tiêu trong hệ thống MIMO.',1,[2,3],[98,33,12]],
 ['AI and semantic communications','AI và truyền thông ngữ nghĩa','We study which features of an image to transmit when bandwidth is limited, how to reconstruct an image at the receiver and how to train models across distributed devices.','Nhóm nghiên cứu cách chọn đặc trưng ảnh cần truyền khi băng thông hạn chế, tái tạo ảnh ở máy thu và huấn luyện mô hình trên nhiều thiết bị phân tán.',2,[],[23,4,24]],
 ['Human activity recognition','Nhận dạng hoạt động của con người','A sequence of 3D joints describes both posture and movement. We encode changes in posture as images and study the distances and angles between joints when two people interact.','Chuỗi tọa độ khớp 3D mô tả tư thế và chuyển động. Nhóm mã hóa sự thay đổi tư thế thành ảnh, đồng thời nghiên cứu khoảng cách và góc giữa các khớp khi hai người tương tác.',4,[4,6],[99,100,112]],
 ['Scene understanding and image authentication','Phân tích cảnh và xác thực ảnh','We examine how to separate moving objects from a changing background, label points in road scenes and embed a watermark that can later be recovered to verify image content.','Nhóm nghiên cứu cách tách vật thể chuyển động khi nền thay đổi, gán nhãn từng điểm trong cảnh giao thông và nhúng thủy vân có thể trích xuất để xác thực nội dung ảnh.',3,[5,7,8],[110,136,108]],
 ['Wireless networks and IoT','Mạng vô tuyến và IoT','These studies examine how transmission reliability, delay and energy use change with radio conditions and with the allocation of computing resources.','Các nghiên cứu xem xét độ tin cậy, độ trễ và năng lượng tiêu thụ thay đổi ra sao theo điều kiện truyền sóng và cách phân bổ tài nguyên tính toán.',5,[],[31,54,56]]];
 const caps=t(['LPI radar recognition system','LPI-Net architecture','MCNet architecture','MCNet convolutional blocks','3D joint sequences for action recognition','NIC foreground detection','Features for human interaction recognition','Watermark embedding','Watermark embedding and extraction'],['Hệ thống nhận dạng radar LPI','Kiến trúc LPI-Net','Kiến trúc MCNet','Các khối tích chập của MCNet','Chuỗi khớp 3D cho nhận dạng hành động','Phát hiện tiền cảnh bằng NIC','Đặc trưng nhận dạng tương tác giữa người với người','Quy trình nhúng thủy vân','Nhúng và trích xuất thủy vân']);
 return themes.map(([en,v,body,bvi,k,figs,ids],i)=>`<details class="theme" ${i===0?'open':''}><summary>${t(en,v)}</summary><p>${t(body,bvi)}</p>${figs.map(j=>`<figure><button data-fig="${j}" aria-label="${caps[j]}"><img loading="lazy" src="${db.figures[j]}" alt="${caps[j]}"></button><figcaption>${caps[j]}</figcaption></figure>`).join('')}<b>${t('Related papers','Bài báo liên quan')}</b><ul>${ids.map(n=>compact(byId('ht'+String(n).padStart(3,'0')))).join('')}</ul><a href="#publications?area=${k}">${t('Browse this topic','Xem theo chủ đề')} →</a></details>`).join('')
}
function lab(){
 const groups=t(['PhD students','Undergraduate researchers','Alumni'],['Nghiên cứu sinh','Sinh viên nghiên cứu','Cựu thành viên']);
 const majors=t(['Electronics and Telecommunications','Embedded Systems and IoT','Computer Engineering','Computer Science and Engineering'],['Điện tử viễn thông','Hệ thống nhúng và IoT','Kỹ thuật máy tính','Khoa học và Kỹ thuật máy tính']);
 const topics=t(['Channel estimation with deep learning','Signal classification and spectrum sensing','Video processing and object detection','Wireless communications and networking','Signal processing, spectrum sensing and deep learning','Intrusion detection and spectrum sensing','Spectrum sensing with deep learning','Road scene segmentation from 3D LiDAR','Intrusion detection and remote sensing','Indoor positioning','Semantic segmentation of aerial LiDAR','Identification of 5G signals','Object detection in LiDAR point clouds','Semantic segmentation of LiDAR point clouds'],['Ước lượng kênh bằng học sâu','Phân loại tín hiệu và cảm biến phổ','Xử lý video và phát hiện vật thể','Truyền thông và mạng vô tuyến','Xử lý tín hiệu, cảm biến phổ và học sâu','Phát hiện xâm nhập và cảm biến phổ','Cảm biến phổ bằng học sâu','Phân đoạn cảnh giao thông từ LiDAR 3D','Phát hiện xâm nhập và viễn thám','Định vị trong nhà','Phân đoạn ngữ nghĩa dữ liệu LiDAR trên không','Nhận dạng tín hiệu 5G','Phát hiện vật thể trong đám mây điểm LiDAR','Phân đoạn ngữ nghĩa đám mây điểm LiDAR']);
 function member(m){
 const initials=m.name.replace(/\(.*?\) /,'').split(' ').map(w=>w[0]).slice(-2).join('');
 return `<article class="member">${m.photo?`<img loading="lazy" src="${m.photo}" alt="">`:`<span class="initial" aria-hidden="true">${initials}</span>`}<div><h3>${m.name}</h3><small>${majors[m.major]} · ${m.year}</small>${m.topic===null?'':`<p>${topics[m.topic]}</p>`}
 ${m.papers.length?`<details><summary>${t('Publications','Công bố')} (${m.papers.length})</summary><ul>${m.papers.map(id=>compact(byId(id))).join('')}</ul></details>`:''}
 ${m.thesis?`<details><summary>${t('Thesis and materials','Đồ án và tài liệu')}</summary><p>${m.thesis[0]}</p><div class="links">${m.thesis.slice(1).map((url,j)=>link(url,['PDF','LaTeX',t('Slides','Trình chiếu')].slice(4-m.thesis.length)[j])).join('')}</div></details>`:''}</div></article>`
 }
 return group('IMAC Lab','<div class="lab-intro"><img src="media/logo_imaclab.webp" alt="IMAC Lab" width="148" height="148"><div><p><strong>Intelligent Multimedia &amp; Advanced Computing Laboratory</strong></p><p>'+t('Our students work on wireless signals, computer vision and learning from multimedia data. Expand a profile to find associated publications and thesis materials.','Nhóm nghiên cứu tín hiệu vô tuyến, thị giác máy tính và học máy trên dữ liệu đa phương tiện. Mở từng mục trong hồ sơ để xem công bố và tài liệu đồ án.')+'</p>'+`<input id="memberQuery" type="search" aria-label="${t('Find a member','Tìm thành viên')}" placeholder="${t('Find a member or topic','Tìm thành viên hoặc chủ đề')}"><span id="memberTotal" aria-live="polite"></span></div></div>`)+groups.map((g,k)=>group(g,db.people.filter(m=>m.group===k).map(member).join(''))).join('')
}
function initLab(){
 const search=$('#memberQuery');
 search.oninput=()=>{
 let total=0;
 for(const el of document.querySelectorAll('.member')){
 const txt=norm(el.textContent);el.hidden=!norm(search.value).split(' ').every(w=>txt.includes(w));if(!el.hidden)total++
 }
 for(const el of document.querySelectorAll('main section:not(:first-child)'))el.hidden=!el.querySelector('.member:not([hidden])');
 $('#memberTotal').textContent=' '+total+' / '+db.people.length
 };search.oninput()
}
function research(){
 const projects=[
 ['05/2025 – 04/2028','NAFOSTED · 102.02-2024.21','Deep learning for spectrum sensing and waveform classification in integrated radar and communication systems','Cảm biến phổ và phân loại dạng sóng bằng học sâu trong hệ thống tích hợp radar và thông tin'],
 ['01/2025 – 12/2026',t('Ministry of Education and Training','Bộ Giáo dục và Đào tạo')+' · B2025-SPK-03','Deep learning for radio signal identification in next-generation networks','Nhận dạng tín hiệu vô tuyến bằng học sâu trong mạng thông tin thế hệ mới'],
 ['2025','T2025-176','Wireless signal identification from spectrograms','Nhận dạng tín hiệu vô tuyến từ phổ đồ'],
 ['2025','T2025-181','Spectrum sensing in integrated radar and wireless systems','Cảm biến phổ trong hệ thống tích hợp radar và truyền thông vô tuyến'],
 ['2024','T2024-119','Semantic segmentation of 3D point clouds','Phân đoạn ngữ nghĩa đám mây điểm 3D'],
 ['2024','T2024-150','Urban image segmentation for remote sensing','Phân đoạn ảnh đô thị trong viễn thám'],
 ['2024','T2024-114','Spectrum sensing for 5G and LTE classification','Cảm biến phổ để phân loại tín hiệu 5G và LTE'],
 ['2023','T2023-61','Waveform classification for integrated radar and communications','Phân loại dạng sóng trong hệ thống tích hợp radar và thông tin']];
 return group(names()[1],topics())+group(t('Funded projects','Đề tài được tài trợ'),projects.map(([d,id,en,v])=>row(d,t(en,v),'<p>'+id+'</p>')).join(''))+
 group(t('Demos','Video minh họa'),list([link('https://drive.google.com/file/d/1KQ8Qz0WxRIYxYfOUEFXQ7Tgrj0Vv-1Mm/view',t('A virtual classroom','Lớp học ảo')),link('https://drive.google.com/file/d/1rPKH4863Z-pNuggbdYKxsdWmEyh3Ftve/view',t('Controlling IoT devices in VR','Điều khiển thiết bị IoT bằng kính thực tế ảo'))]))
}
const courses=[
 ['ai','AI Foundations and Applications','Cơ sở và ứng dụng AI',[0,2,3,4],['How should we evaluate a rare-event detector?','Đánh giá hệ thống phát hiện sự kiện hiếm như thế nào?'],['Only 5 of 100 signals contain a fault. What happens if a classifier always predicts normal?','Trong 100 tín hiệu có 5 tín hiệu lỗi. Điều gì xảy ra nếu bộ phân loại luôn dự đoán bình thường?'],['It scores 95% accuracy but detects none of the five faults. Recall for faults is 0%.','Độ chính xác đạt 95% nhưng bỏ sót cả 5 lỗi. Độ thu hồi của lớp lỗi bằng 0%.']],
 ['ml','Machine Learning and AI','Học máy và Trí tuệ nhân tạo',[0],['Training and evaluation','Huấn luyện và đánh giá'],['A detector raises 12 alarms. Nine are correct and three real events are missed. Find precision and recall.','Bộ phát hiện báo 12 lần, trong đó 9 lần đúng. Có 3 sự kiện thật bị bỏ sót. Tính precision và recall.'],['Precision = 9/12 = 75%. Recall = 9/(9 + 3) = 75%. The denominators count alarms and actual events respectively.','Precision = 9/12 = 75%. Recall = 9/(9 + 3) = 75%. Hai mẫu số lần lượt đếm số lần báo và số sự kiện thật.']],
 ['vr','Virtual Reality Systems','Hệ thống thực tế ảo',[0,2,4],['Real-time rendering','Kết xuất thời gian thực'],['At 90 Hz, how long can a frame take? Can a 14 ms rendering time sustain this rate?','Ở 90 Hz, mỗi khung hình có bao nhiêu thời gian? Kết xuất mất 14 ms có theo kịp không?'],['Each frame has 1,000/90 ≈ 11.11 ms. At 14 ms per frame the renderer can produce only about 71 frames per second.','Mỗi khung có 1.000/90 ≈ 11,11 ms. Với 14 ms mỗi khung, bộ kết xuất chỉ đạt khoảng 71 khung hình mỗi giây.']],
 ['c','C Programming','Lập trình C',[0,1,5],['Types and expressions','Kiểu dữ liệu và biểu thức'],['In C, what value does double x = 7 / 2; store? How would you obtain 3.5?','Trong C, double x = 7 / 2; lưu giá trị nào? Sửa thế nào để có 3,5?'],['The integer division yields 3 before conversion to double. Use 7.0 / 2 to obtain 3.5.','Hai toán hạng nguyên cho thương 3 trước khi chuyển sang double. Dùng 7.0 / 2 để nhận 3,5.']],
 ['image','Digital Image Processing','Xử lý ảnh số',[0],['Spatial filtering','Lọc trong miền không gian'],['A 3 × 3 window contains eight zeros and one 255. Compare its mean and median.','Cửa sổ 3 × 3 có tám điểm ảnh bằng 0 và một điểm bằng 255. So sánh trung bình và trung vị.'],['The mean is 255/9 ≈ 28.33. The median is 0, so the single bright pixel does not affect the median.','Trung bình là 255/9 ≈ 28,33. Trung vị bằng 0 nên điểm sáng đơn lẻ không làm thay đổi trung vị.']],
 ['icc','Advanced Topics in ICC','Chuyên đề nâng cao về ICC',[1],['Wireless links','Đường truyền vô tuyến'],['A link has a bandwidth of 1 MHz and a linear signal-to-noise ratio of 15. Find the Shannon capacity for an AWGN channel.','Đường truyền có băng thông 1 MHz và tỷ số tín hiệu trên nhiễu dạng tuyến tính bằng 15. Tính dung lượng Shannon của kênh AWGN.'],['C = B log₂(1 + SNR) = 10⁶ × 4 = 4 Mbit/s.','C = B log₂(1 + SNR) = 10⁶ × 4 = 4 Mbit/s.']],
 ['applied','Applied Machine Learning','Học máy ứng dụng',[1,3],['Generalization to new devices','Khả năng tổng quát hóa trên thiết bị mới'],['Vibration data come from ten motors. How should you test performance on unseen motors?','Dữ liệu rung đến từ mười động cơ. Chia dữ liệu thế nào để đánh giá trên động cơ chưa gặp?'],['Split by motor before preparing windows. Reserve entire motors for testing and fit preprocessing only on training data.','Chia theo động cơ trước khi cắt cửa sổ. Giữ riêng toàn bộ dữ liệu của một số động cơ để kiểm thử và chỉ học tham số tiền xử lý từ tập huấn luyện.']],
 ['blockchain','Blockchain Foundations and Applications','Cơ sở và ứng dụng blockchain',[1],['Distributed records','Lưu trữ phân tán'],['If each of four nodes stores the full 2 GB ledger, how much storage do the copies use together, ignoring overhead?','Bốn nút đều lưu toàn bộ sổ cái 2 GB. Tổng dung lượng các bản sao là bao nhiêu nếu bỏ qua chi phí phụ?'],['The four copies use 8 GB in total. The distinct ledger content remains 2 GB.','Bốn bản sao dùng tổng cộng 8 GB. Dung lượng nội dung riêng biệt của sổ cái vẫn là 2 GB.']],
 ['dl','Deep Learning Literature and Applications','Nghiên cứu và ứng dụng học sâu',[3],['Reading an ablation study','Đọc thí nghiệm loại bỏ thành phần'],['A model changes its encoder and its loss at the same time. What experiment isolates their effects?','Một mô hình thay cả bộ mã hóa và hàm mất mát. Cần thí nghiệm nào để tách tác động của từng thay đổi?'],['Test all four combinations on the same split with a fixed training budget. Repeat across seeds and compare means and variability.','Thử đủ bốn tổ hợp trên cùng cách chia dữ liệu và ngân sách huấn luyện. Lặp với nhiều hạt giống ngẫu nhiên, so sánh trung bình và độ biến thiên.']],
 ['iot','Introduction to Embedded Systems and IoT','Nhập môn hệ thống nhúng và IoT',[5],['Sensor telemetry','Truyền dữ liệu cảm biến'],['A sensor sends a 16-byte payload every 5 seconds. How many payload bytes are sent in one hour?','Cảm biến gửi 16 byte dữ liệu mỗi 5 giây. Trong một giờ, tổng số byte dữ liệu là bao nhiêu?'],['720 messages × 16 bytes = 11,520 bytes, excluding headers and retransmissions.','720 bản tin × 16 byte = 11.520 byte, chưa tính tiêu đề và truyền lại.']]
];
const terms=()=>[2024,2023,2022].flatMap(y=>[2,1].map(s=>t('Semester ','Học kỳ ')+s+' · '+y+'–'+(y+1)));
function teaching(){
 const label=t('Search courses','Tìm học phần'),term=t('All semesters','Tất cả học kỳ');
 const courseList=courses.map(([key,en,v,sem,topic,question,answer])=>{
 const refs=key==='c'?[link(db.resources[0],t('Course folder','Thư mục học liệu')),link(db.resources[1],'OnlineGDB')]:key==='iot'?[link(db.resources[2],t('Course folder','Thư mục học liệu'))]:[];
 const area={ml:2,ai:2,image:3,icc:1,applied:2,dl:2,iot:5};
 if(key in area)refs.push(`<a href="#publications?area=${area[key]}">${t('Related reading','Bài báo liên quan')}</a>`);
 return `<details class="course" data-key="${key}"><summary>${t(en,v)}</summary><div class="coursebody"><small>${sem.map(j=>terms()[j]).join(' / ')}</small>
 ${refs.length?'<div class="links">'+refs.join('')+'</div>':''}
 <h2 class="practice">${t('Practice','Tự luyện')} · ${t(...topic)}</h2><p>${t(...question)}</p><details><summary>${t('Show solution','Xem lời giải')}</summary><p>${t(...answer)}</p></details></div></details>`
 }).join('');
 return group(names()[4],`<p>${t('Course archive for 2022–2025. Open a course to see its teaching history, a practice question and a worked answer.','Danh mục học phần giai đoạn 2022–2025. Mở từng học phần để xem các học kỳ đã dạy, bài tự luyện và lời giải.')}</p><div class="filters"><input type="search" id="courseSearch" placeholder="${label}" aria-label="${label}"><select id="term" aria-label="${term}">${options(terms(),term)}</select><button id="clearCourses" class="plain">${t('Reset','Đặt lại')}</button></div><p id="courseCount" role="status"></p>${courseList}`)+
 group(t('Thesis templates and tools','Mẫu đồ án và công cụ'),list([t('LaTeX · Undergraduate projects and theses','LaTeX · Đồ án và khóa luận tốt nghiệp'),t('LaTeX · Master’s thesis','LaTeX · Luận văn thạc sĩ'),t('Overleaf setup guide','Hướng dẫn sử dụng Overleaf')].map((s,i)=>link(db.resources[i+3],s))))+
 group(t('Selected graduation projects','Đồ án tốt nghiệp tiêu biểu'),list(db.theses.map(([n,u])=>link(u,n.replace(' [link]','')))))
}
function initTeaching(){
 const term=$('#term'),input=$('#courseSearch'),params=new URLSearchParams(location.hash.split('?')[1]);
 input.value=params.get('q')||'';term.value=params.get('term')||'';
 const entries=[...document.querySelectorAll('.course')];
 function update(){
 let n=0;
 entries.forEach((e,i)=>{
 const [,en,v,sem]=courses[i];
 e.hidden=(term.value!==''&&!sem.includes(+term.value))||!norm(en+' '+v+' '+e.dataset.key).includes(norm(input.value));
 if(!e.hidden)n++
 });
 $('#courseCount').textContent=n?n+' / '+courses.length+' '+t('courses','học phần'):t('No courses found. Try another semester.','Không có học phần phù hợp. Hãy thử học kỳ khác.');
 const params=new URLSearchParams();
 if(input.value)params.set('q',input.value);
 if(term.value)params.set('term',term.value);
 const opened=entries.find(e=>!e.hidden&&e.open);if(opened)params.set('course',opened.dataset.key);
 history.replaceState(null,'',(location.protocol==='file:'?'':location.pathname)+'#teaching'+(params.size?'?'+params:''))
 }
 entries.forEach(e=>{
 e.open=e.dataset.key===params.get('course');
 e.ontoggle=()=>{if(!e.isConnected)return;if(e.open)entries.forEach(other=>{if(e!==other)other.open=false});update()}
 });
 input.oninput=term.onchange=update;
 $('#clearCourses').onclick=()=>{term.value=input.value='';entries.forEach(e=>e.open=false);update()};update()
}
const pages=['home','research','publications','lab','teaching','awards','bio','service'];
const names=()=>t(['Home','Research','Publications','IMAC Lab','Teaching','Awards','Biography','Service'],['Trang chủ','Nghiên cứu','Công bố','IMAC Lab','Giảng dạy','Giải thưởng','Tiểu sử','Hoạt động']);
const nameText=()=>t('Thien Huynh-The','Huỳnh Thế Thiện');
const dept=()=>t('Department of Electronics and Information Engineering','Bộ môn Kỹ thuật Điện tử - Thông tin');
const lecturer=()=>t('Lecturer','Giảng viên');
const ul=a=>'<ul>'+a.map(s=>'<li>'+s+'</li>').join('')+'</ul>';
const section=(id,title,body)=>`<div id="${id}">${group(title,body)}</div>`;
function honors(){return ul([
 '2025 · '+t('Exemplary Editor','Biên tập viên tiêu biểu')+', <em>IEEE Communications Letters</em>',
 '2023, 2024, 2025 · '+t('Best Paper Awards','Giải bài báo xuất sắc')+', ATC',
 '2023 · '+t('Exemplary Reviewer','Phản biện tiêu biểu')+', <em>IEEE Communications Letters</em>',
 '2020 · '+t('Golden Globe Award for Vietnamese Young Scientists','Giải thưởng Quả cầu vàng'),
 '2018 · Superior Thesis Prize, Kyung Hee University'])}
function home(){
 const headings=t(['Education','Experience','Research','Awards','Contact'],['Đào tạo','Công tác','Nghiên cứu','Giải thưởng','Liên hệ']);
 const ids=['education','experience','interests','honors','contact'];
 const post=t('Postdoctoral Researcher','Nghiên cứu sau tiến sĩ');
 return '<h1>'+nameText()+'</h1>'+
 section('about',t('About','Giới thiệu'),ul([
 `<b>${lecturer()}</b>${t(' in the ', ' tại ')}${dept()}, ${school()} (HCM-UTE).`,
 `<b>${t('Research interests','Hướng nghiên cứu')}</b> · ${t('Wireless communications, radio signal processing, computer vision and deep learning.','Truyền thông vô tuyến, xử lý tín hiệu vô tuyến, thị giác máy tính và học sâu.')}`]))+
 '<div class="quick"><a href="#bio">'+t('Full biography','Tiểu sử chi tiết')+'</a> · <a href="#lab">IMAC Lab</a> · <a href="#teaching">'+t('Course archive','Học liệu')+'</a></div>'+
 section('contents',t('Contents','Mục lục'),ul(ids.map((id,i)=>`<a href="#${id}">${headings[i]}</a>`)))+
 section(ids[0],headings[0],ul([
 '<b>2018</b> · '+t('Ph.D. in Computer Science and Engineering, Kyung Hee University, South Korea','Tiến sĩ Khoa học và Kỹ thuật Máy tính, Đại học Kyung Hee, Hàn Quốc'),
 '<b>2013</b> · '+t('M.Sc. in Electronics Engineering','Thạc sĩ Kỹ thuật Điện tử')+', HCM-UTE',
 '<b>2011</b> · '+t('B.Sc. in Electronics and Telecommunication Engineering','Đại học ngành Kỹ thuật Điện tử Viễn thông')+', HCM-UTE']))+
 section(ids[1],headings[1],ul([
 '<b>2022 – '+t('present','nay')+'</b> · '+lecturer()+', HCM-UTE',
 '<b>09/2018 – 05/2022</b> · '+post+', ICT Convergence Research Center, Kumoh National Institute of Technology',
 '<b>03/2018 – 08/2018</b> · '+post+', Ubiquitous Computing Laboratory, Kyung Hee University']))+
 section(ids[2],headings[2],ul(t(["Radio and radar signal processing","Machine learning for wireless networks","Vision, human activity recognition and image authentication"],["Xử lý tín hiệu vô tuyến và radar","Học máy cho mạng vô tuyến","Thị giác máy tính, nhận dạng hành động và xác thực ảnh"]))+`<a href="#research">${t('Research projects','Đề tài nghiên cứu')}</a> · <a href="#publications?mode=selected">${t("Selected publications","Công bố tiêu biểu")}</a>`)+
 group(t('Selected work','Công trình tiêu biểu'),'<ul>'+['ht025','ht012','ht100'].map(id=>compact(byId(id))).join('')+'</ul>', '<a href="#publications">'+t('All works','Toàn bộ công bố')+' →</a>')+
 section(ids[3],headings[3],honors()+`<a href="#awards">${t('Awards and photos','Giải thưởng và hình ảnh')}</a>`)+
 section(ids[4],headings[4],`<p>${dept()}<br>${school()}<br>${t('Room C401, HCM-UTE, No. 1 Vo Van Ngan, Thu Duc, Ho Chi Minh City, 71319, Vietnam','Phòng C401, HCM-UTE, số 1 Võ Văn Ngân, Thủ Đức, TP. Hồ Chí Minh, 71319, Việt Nam')}<br><a href="mailto:thienht@hcmute.edu.vn">thienht@hcmute.edu.vn</a> · <a href="mailto:thienht@ieee.org">thienht@ieee.org</a></p>`)
}
function bio(){
 const intro=t('Thien Huynh-The is a lecturer in the Department of Electronics and Information Engineering at Ho Chi Minh City University of Technology and Engineering (HCM-UTE), Vietnam. His research connects signal processing, machine learning and computer vision. He studies how receivers distinguish radar and communication signals that share spectrum, and how learning algorithms interpret motion in video.','TS. Huỳnh Thế Thiện là giảng viên Bộ môn Kỹ thuật Điện tử - Thông tin, Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh (HCM-UTE). Các nghiên cứu của ông kết hợp xử lý tín hiệu, học máy và thị giác máy tính để phân biệt tín hiệu radar và truyền thông dùng chung phổ tần, cũng như nhận dạng chuyển động trong video.');
 const career=t('He earned his bachelor’s and master’s degrees at HCM-UTE in 2011 and 2013. In 2018 he received his Ph.D. in Computer Science and Engineering from Kyung Hee University, South Korea, where he was awarded the Superior Thesis Prize. He held postdoctoral positions at Kyung Hee University and Kumoh National Institute of Technology before joining HCM-UTE in 2022. He is a Senior Member of IEEE and an editor of IEEE Communications Letters.','Ông tốt nghiệp đại học năm 2011 và nhận bằng thạc sĩ năm 2013 tại HCM-UTE. Năm 2018, ông nhận bằng tiến sĩ ngành Khoa học và Kỹ thuật Máy tính cùng giải thưởng luận án xuất sắc tại Đại học Kyung Hee, Hàn Quốc. Ông làm nghiên cứu sau tiến sĩ tại Đại học Kyung Hee và Viện Công nghệ Quốc gia Kumoh trước khi về công tác tại HCM-UTE vào năm 2022. Ông là thành viên cấp cao của IEEE và biên tập viên của IEEE Communications Letters.');
 const projects=[
 ['2019–2022','Hierarchical Visual Deep Framework for High-Risk Physical Behavior Attention',t('Principal investigator','Chủ nhiệm đề tài')+' · NRF Korea · 2019R1I1A1A01063781'],
 ['2017–2025','Lean UX core technology and platform for any digital artifacts UX evaluation','Institute for Information & Communications Technology Promotion'],
 ['2017–2020','Intelligent Medical Platform Global Bridge Research Center','ITRC · Ministry of Science, ICT and Future Planning'],
 ['2014–2018','Mining Minds Core Technology Exploiting Personal Big Data','Ministry of Trade, Industry & Energy'],
 ['2013–2020','SW Research Institute for Global and Creative Human Resource Incubation','NRF Korea · Brain Korea 21 PLUS']];
 return group(names()[6],`<div id="bioText"><p>${intro}</p><p>${career}</p></div><button id="copyBio" class="plain">${t('Copy biography','Sao chép tiểu sử')}</button>`,link(db.urls[0],t('View CV','Xem CV')))+
 group(t('Research projects in South Korea','Các đề tài tại Hàn Quốc'),ul(projects.map(([years,title,org])=>`<strong>${years}</strong> · ${escapeText(title)}<br><small>${escapeText(org)}</small>`)))+
 group(t('Academic profile','Hồ sơ học thuật'),ul([`<a href="#education">${t('Education','Đào tạo')}</a> · <a href="#experience">${t('Experience','Công tác')}</a>`,`<a href="#research">${t('Research projects in Vietnam','Đề tài tại Việt Nam')}</a> · <a href="#service">${names()[7]}</a>`,`<a href="#contact">${t('Contact information','Thông tin liên hệ')}</a>`]))
}
function service(){
 const chairs=[
 ['2025','SoICT',t('Networking and Communication Technologies','Mạng và công nghệ truyền thông')],
 ['2025','RIVF',t('Communications, Networking, Internet of Things, Cloud Computing','Truyền thông, mạng, Internet vạn vật và điện toán đám mây')],
 ['2024, 2025','ATC',t('Signal Processing','Xử lý tín hiệu')]];
 const committees=[['2026','ACIIDS'],['2025','IEEE GLOBECOM · ISCIT · LCN (LLMN) · ICCCI'],['2024','IEEE GLOBECOM · IEEE ICC · SoICT']];
 return group(names()[7],ul([`${t('Editor','Biên tập viên')} · <em>IEEE Communications Letters</em>`,t('Senior Member, IEEE','Thành viên cấp cao IEEE')]),`<a href="#awards">${names()[5]}</a>`)+
 group(t('Technical track chair','Trưởng phân ban chuyên môn'),ul(chairs.map(([y,c,topic])=>`<b>${c} ${y}</b> · ${topic}`)))+
 group(t('Technical program committee member','Thành viên ban chương trình kỹ thuật'),ul(committees.map(([y,c])=>`<b>${y}</b> · ${c}`)))
}
function awards(){
 const years=['2025','2024','2023'];
 const photos=db.photos.map(([src,caption],i)=>`<button type="button" class="photo" data-fig="${i}"><img loading="lazy" src="${src}" alt=""><span>${escapeText(caption)}</span></button>`);
 return group(names()[5],honors()+`<p>${t('Doctoral scholarship','Học bổng tiến sĩ')} · ${t('Full scholarship, Kyung Hee University','Học bổng toàn phần tại Đại học Kyung Hee')}</p>`,`<a href="#service">${names()[7]} →</a>`)+
 group(t('In the press','Báo chí'),list(['VietNamNet · Quả cầu vàng 2020','VietNamNet · Đề tài cấp quốc gia tại Hàn Quốc','Tiền Phong · Ba bằng sáng chế tại Hàn Quốc'].map((s,i)=>link(db.urls[6+i],s))))+
 group(t('Conference gallery','Hình ảnh hội nghị'),years.map(y=>`<h3 class="galleryYear">${y}</h3><div class="grid">${photos.filter((_,i)=>db.photos[i][1].includes(y)).join('')}</div>`).join(''))
}
function pageBody(i){
 const body=[home,research,publications,lab,teaching,awards,bio,service][i]();
 return i?body.replace('<h2>', '<h1>').replace('</h2>', '</h1>'):body
}
const viewer=$('dialog');
let photoIndex=-1;
function changePhoto(delta){
 photoIndex=(photoIndex+delta+db.photos.length)%db.photos.length;
 const [src,caption]=db.photos[photoIndex];
 viewer.querySelector('img').src=src;viewer.querySelector('img').alt=caption;
 $('#caption').textContent=(photoIndex+1)+' / '+db.photos.length+' · '+caption
}
function showFigure(b){
 const photo=b.classList.contains('photo');
 $('#galleryControls').hidden=!photo;
 $('#close').textContent=t('Close ×','Đóng ×');
 $('#prev').setAttribute('aria-label',t('Previous photo','Ảnh trước'));
 $('#next').setAttribute('aria-label',t('Next photo','Ảnh sau'));
 if(photo){photoIndex=Number(b.dataset.fig);changePhoto(0)}
 else{photoIndex=-1;const img=b.querySelector('img');viewer.querySelector('img').src=img.src;viewer.querySelector('img').alt=img.alt;$('#caption').textContent=img.alt}
 viewer.showModal()
}
$('#prev').onclick=()=>changePhoto(-1);
$('#next').onclick=()=>changePhoto(1);
$('#close').onclick=()=>viewer.close();
viewer.onkeydown=e=>{if(photoIndex>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changePhoto(e.key==='ArrowRight'?1:-1)}};

function sidebar(){
 const symbols=['M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM12 6a3 3 0 1 0 .01 0','M2 21h20M4 18V9h16v9M2 7l10-5 10 5H2M9 10v8m6-8v8','M2 5h20v14H2zM2 5l10 8L22 5','M2 9l10-6 10 6-10 6zM6 12v5q6 5 12 0v-5M22 9v8','M12 1a11 11 0 1 0 .01 0M7 11v6m0-10v1m4 0v9h2a4.5 4.5 0 0 0 0-9z','M4 3l7 3v15l-7-3zM13 6l7-3v15l-7 3z','M3 19V9m6 10V4m6 15v-7m6 7V7','M4 20L19 5M7 5h12v12','M8 5l-7 7 7 7M16 5l7 7-7 7M14 3l-4 18','M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h7'];
 $('#person').innerHTML=`<strong>${nameText()}</strong>${lecturer()} · IEEE Senior Member<p class="interest">${t('Wireless communications, AI and computer vision','Truyền thông vô tuyến, AI và thị giác máy tính')}</p>`;
 const urls=[null,null,'mailto:thienht@hcmute.edu.vn',db.urls[1],db.urls[3],db.urls[2],db.urls[5],db.urls[4],git,db.urls[0]];
 $('#social').innerHTML=[t('Ho Chi Minh City, Vietnam','TP. Hồ Chí Minh, Việt Nam'),'HCM-UTE','Email','Google Scholar','ORCID','DBLP','Scopus','Web of Science','GitHub','CV'].map((n,i)=>{
 const label=`<svg viewBox="0 0 24 24" fill="none" stroke="${['#555','#555','#555','#3971bb','#729908','#326b9f','#d56410','#605395','#222','#555'][i]}" stroke-width="2" aria-hidden="true"><path d="${symbols[i]}"/></svg>${n}`;
 return i<2?'<div>'+label+'</div>':link(urls[i],label)
 }).join('');
 $('#follow').textContent=t('Links','Liên kết')
}
function closeMenus(){
 for(const [id,target] of [['menu','nav'],['follow','social']]){
 $('#'+id).setAttribute('aria-expanded','false');$('#'+target).classList.remove('open')
 }
}
function render(){
 const hash=location.hash.slice(1).split("?")[0]||document.body.dataset.page||'home',i=Math.max(0,pages.indexOf(hash));
 const labels=names();
 const online=/^https?:$/.test(location.protocol);
 const baseURL='https://huynhthethien.github.io/';
 const canonical=baseURL+(i?pages[i]+'/':'');
 document.querySelector('link[rel="canonical"]')?.setAttribute('href',canonical);
 document.documentElement.lang=t('en','vi');document.title=labels[i]+' · '+nameText()+' | HCM-UTE';
 closeMenus();sidebar();
 $('#brand').textContent=nameText();
 $('#visitorTitle').textContent=t('Visitors by country ↗','Khách theo quốc gia ↗');
 const badge=$('#counter');
 const unavailable=()=>{badge.hidden=true;$('#visitorTitle').textContent=t('View visitor statistics ↗','Xem thống kê truy cập ↗')};
 badge.onerror=unavailable;
 if(badge.complete&&!badge.naturalWidth)unavailable();
 $('#counter').alt=t('Visitors by country · Flag Counter','Khách truy cập theo quốc gia · Flag Counter');
 $('#counterPrivacy').textContent=t('Visitors by country · Flag Counter privacy','Khách theo quốc gia · Quyền riêng tư của Flag Counter');
 $('#menu').setAttribute('aria-label',t('Navigation','Danh mục'));
 $('nav').innerHTML=[6,3,1,2,4,5,7].map(k=>`<a href="${online?pages[k]+'/':'#'+pages[k]}" ${k===i?'aria-current="page"':''}>${labels[k]}</a>`).join('')+link(db.urls[0],'CV');
 $('#language').textContent=t('Tiếng Việt','English');
 $('main').innerHTML=pageBody(i);
 $('#skip').textContent=t('Skip to content','Đến nội dung chính');
 $('#skip').onclick=e=>{e.preventDefault();$('main').focus();$('main').scrollIntoView()};
 $('#language').lang=t('vi','en');
 if(online)for(const a of document.querySelectorAll('main a[href^="#"]')){
  const k=a.getAttribute('href').slice(1).split('?')[0];
  if(pages.includes(k))a.href=k==='home'?'./':k+'/'+(a.hash.includes('?')?a.hash:'')
 }
 if(i===2)initPubs();if(i===3)initLab();if(i===4)initTeaching();
 if(i===6)$('#copyBio').onclick=async()=>{
 const el=$('#bioText');
 try{await navigator.clipboard.writeText(el.innerText);$('#copyBio').textContent=t('Copied','Đã sao chép')}
 catch{const r=document.createRange();r.selectNodeContents(el);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);$('#copyBio').textContent=t('Text selected. Use Copy.','Đã chọn văn bản. Hãy dùng lệnh sao chép.')}
 };
 const anchor=i===0&&document.getElementById(hash);
 if(anchor&&$('main').contains(anchor))anchor.scrollIntoView();else scrollTo(0,0)
}
$('#language').onclick=()=>{
 const state=[...document.querySelectorAll('main details')].map(el=>el.open);
 const search=$('#memberQuery')?.value;
 const top=scrollY;
 vi=!vi;try{localStorage.lang=t('en','vi')}catch{}render();

 if(search&&$('#memberQuery')){$('#memberQuery').value=search;$('#memberQuery').oninput()}
 document.querySelectorAll('main details').forEach((el,i)=>{if(state[i]!==undefined)el.open=state[i]});
 scrollTo(0,top)
};
for(const [id,target] of [['menu','nav'],['follow','social']]){
 $('#'+id).onclick=()=>{const open=!$('#'+target).classList.contains('open');closeMenus();$('#'+target).classList.toggle('open',open);$('#'+id).setAttribute('aria-expanded',open);if(open)$('#'+target).querySelector('a')?.focus()}
}
$('nav').onclick=closeMenus;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!viewer.open){
 const active=$('#menu').getAttribute('aria-expanded')==='true'?$('#menu'):$('#follow').getAttribute('aria-expanded')==='true'?$('#follow'):null;
 closeMenus();active?.focus()
 }
});
document.addEventListener('click',e=>{if(!e.target.closest('header,aside'))closeMenus()});
$('main').addEventListener('click',event=>{
 const b=event.target.closest('[data-fig]');if(!b)return;
 showFigure(b)
});
window.onhashchange=()=>{if(viewer.open)viewer.close();render()};render();
