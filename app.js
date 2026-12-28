const $=s=>document.querySelector(s);
let vi=false;
try{vi=localStorage.lang==='vi'}catch{}
const t=(en,v)=>vi?v:en;
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function link(u,label,cls=''){return `<a class="ext ${cls}" target="_blank" rel="noopener" href="${escapeText(u)}">${label}</a>`}
const group=(title,body,more='')=>`<section class="wrap"><div class="heading"><h2>${title}</h2>${more}</div>${body}</section>`;
const row=(tag,title,body='')=>`<div class="row"><div class="tag">${tag}</div><div><h3>${title}</h3>${body}</div></div>`;
const list=items=>'<div class="list">'+items.join('')+'</div>';
const old='https://sites.google.com/site/thienhuynhthe/';
const git='https://github.com/ThienHuynhThe';
const school=()=>t('Ho Chi Minh City University of Technology and Engineering','Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh');
const types=()=>t(['Journal','Conference','Patent'],['Tạp chí','Hội nghị','Bằng sáng chế']);
const byId=id=>db.papers.find(p=>p.id===id);
const areas=()=>t(['Spectrum sensing & radar','Signal processing & channel estimation','AI, distributed computing & applications','Computer vision & imaging','Human activity & behavior','Wireless networks & IoT'],['Cảm biến phổ và radar','Xử lý tín hiệu và ước lượng kênh','AI, điện toán phân tán và ứng dụng','Thị giác máy tính và xử lý ảnh','Hoạt động và hành vi con người','Mạng vô tuyến và IoT']);
const selected=['ht001','ht025','ht012','ht023','ht098','ht100','ht110','ht136'];
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').replace(/[^\p{L}\d]+/gu,' ').trim();
const citation=p=>p.authors+', “'+p.title+',” '+p.venue;
const source=p=>p.links.find(u=>!u.includes('drive.google')&&!u.includes('github.com'));
function compact(p){
 return `<li>${source(p)?link(source(p),escapeText(p.title)):escapeText(p.title)} <small>· ${p.year}</small></li>`
}
function paper(p){
 const links=p.links.map(u=>link(u,u.includes('github')?t('Code','Mã nguồn'):u.includes('drive.google')?t('Slides','Trình chiếu'):t('Publisher','Nhà xuất bản'))).join('');
 const title=escapeText(p.title);
 return row(`${p.year} · ${types()[p.type]} · ${areas()[p.area]}`,title,`<p>${escapeText(p.authors).replace(/Thien Huynh[- ]The|Huynh-The Thien/gi,'<strong>$&</strong>')}</p><p><em>${escapeText(p.venue)}</em></p><div class="links">${links}<button class="plain" data-copy="${p.id}">${t('Copy citation','Sao chép trích dẫn')}</button></div>`)
}
let q='',year='',kind='',area='',limit=12,mode='',order='recent',matches=[];
const count=typ=>db.papers.filter(p=>p.type===typ).length;
const options=(items,all)=>`<option value="">${all}</option>`+items.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
function publications(){
 const ph=t('Title, author, venue or year','Tên bài, tác giả, nơi công bố hoặc năm');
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
 matches=db.papers.filter(p=>(kind===''||+kind===p.type)&&(!year||year===p.year)&&(area===''||+area===p.area)&&(!mode||(mode==='selected'?selected.includes(p.id):p.links.some(u=>u.includes('github.com'))))&&words.every(w=>norm(citation(p)+' '+p.year).includes(w)));
 matches.sort((a,b)=>order==='az'?a.title.localeCompare(b.title):order==='old'?a.year-b.year:b.year-a.year);
 $('#results').innerHTML=`<div class="status"><span aria-live="polite">${matches.length} ${t('results','kết quả')}</span>${matches.length?'<button class="plain" id="export">'+t('Download citations (.txt)','Tải trích dẫn (.txt)')+'</button>':t('Try another keyword or reset filters.','Thử từ khóa khác hoặc đặt lại bộ lọc.')}</div>`+matches.slice(0,limit).map(paper).join('')+(matches.length>limit?`<br><button id="more">${t('Show more','Xem thêm')} ↓</button>`:'');
 if($('#more'))$('#more').onclick=()=>{limit+=20;filter()};
 if($('#export'))$('#export').onclick=()=>{
 const a=document.createElement('a');a.download='HuynhThe-publications.txt';a.href=URL.createObjectURL(new Blob([matches.map(p=>citation(p)+(source(p)?'\n'+source(p):'')).join('\n\n')],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function initPubs(){
 const params=new URLSearchParams(location.hash.split('?')[1]);
 q=params.get('q')||'';kind=params.get('kind')||'';year=params.get('year')||'';area=params.get('area')||'';mode=params.get('mode')||'';order=params.get('order')||'recent';limit=12;
 for(const [k,v] of Object.entries({query:q,year,kind,area,mode,order}))$('#'+k).value=v;
 $('.filters').oninput=()=>{
 q=$('#query').value;kind=$('#kind').value;year=$('#year').value;area=$('#area').value;mode=$('#mode').value;order=$('#order').value;limit=12;
 const par=new URLSearchParams();for(const [k,v] of Object.entries({q,year,kind,area,mode,order}))if(v&&v!=='recent')par.set(k,v);
 history.replaceState(null,'','#publications'+(par.size?'?'+par:''));filter()
 };
 $('#reset').onclick=()=>{history.replaceState(null,'','#publications');initPubs()};
 $('#results').onclick=async e=>{
 const b=e.target.closest('[data-copy]');if(!b)return;
 const text=citation(byId(b.dataset.copy));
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
 return `<article class="member">${m.photo?`<img loading="lazy" src="${m.photo}" alt="${m.name}">`:`<span class="initial">${initials}</span>`}<div><h3>${m.name}</h3><small>${majors[m.major]} · ${m.year}</small>${m.topic===null?'':`<p>${topics[m.topic]}</p>`}
 ${m.papers.length?`<details><summary>${t('Publications','Công bố')} (${m.papers.length})</summary><ul>${m.papers.map(id=>compact(byId(id))).join('')}</ul></details>`:''}
 ${m.thesis?`<details><summary>${t('Thesis and materials','Đồ án và tài liệu')}</summary><p>${m.thesis[0]}</p><div class="links">${m.thesis.slice(1).map((url,j)=>link(url,['PDF','LaTeX',t('Slides','Trình chiếu')].slice(4-m.thesis.length)[j])).join('')}</div></details>`:''}</div></article>`
 }
 return group('IMAC Lab','<h3>Intelligent Multimedia &amp; Advanced Computing Lab</h3><p>'+t('Our students work on wireless signals, computer vision and learning from multimedia data. Expand a profile to find associated publications and thesis materials.','Nhóm nghiên cứu tín hiệu vô tuyến, thị giác máy tính và học máy trên dữ liệu đa phương tiện. Mở từng mục trong hồ sơ để xem công bố và tài liệu đồ án.')+'</p>'+`<input id="memberQuery" type="search" aria-label="${t('Find a member','Tìm thành viên')}" placeholder="${t('Find a member or topic','Tìm thành viên hoặc chủ đề')}"><span id="memberTotal" aria-live="polite"></span>`,link(old+'imac-lab',t('Lab archive','Tư liệu nhóm')))+groups.map((g,k)=>group(g,db.people.filter(m=>m.group===k).map(member).join(''))).join('')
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
 return group(names()[1],topics(),link(old+'research',t('Research archive','Tư liệu nghiên cứu')))+group(t('Funded projects','Đề tài được tài trợ'),projects.map(([d,id,en,v])=>row(d,t(en,v),'<p>'+id+'</p>')).join(''))+
 group(t('Demos','Video minh họa'),list([link('https://drive.google.com/file/d/1KQ8Qz0WxRIYxYfOUEFXQ7Tgrj0Vv-1Mm/view',t('A virtual classroom','Lớp học ảo')),link('https://drive.google.com/file/d/1rPKH4863Z-pNuggbdYKxsdWmEyh3Ftve/view',t('Controlling IoT devices in VR','Điều khiển thiết bị IoT bằng kính thực tế ảo'))]))
}
function teaching(){
 const courses=t(['AI Foundations and Applications','Machine Learning and AI','Virtual Reality Systems','C Programming','Digital Image Processing','Applied Machine Learning','Advanced Topics in ICC','Blockchain Foundations and Applications','Deep Learning Literature and Applications','Introduction to Embedded Systems and IoT'],['Cơ sở và ứng dụng AI','Học máy và Trí tuệ nhân tạo','Hệ thống thực tế ảo','Lập trình C','Xử lý ảnh số','Học máy ứng dụng','Chuyên đề nâng cao về ICC','Cơ sở và ứng dụng blockchain','Nghiên cứu và ứng dụng học sâu','Nhập môn hệ thống nhúng và IoT']);
 return group(names()[4],[[0,1,5,8],[2,4],[3,9,6,7]].map((ids,i)=>row(['AI & ML',t('Vision & VR','Thị giác & VR'),t('Engineering','Kỹ thuật')][i],'',ids.map(k=>'<p>'+courses[k]+'</p>').join(''))).join(''),link(old+'teaching',t('Semester archive','Lịch sử giảng dạy')))+
 group(t('Student resources','Tài liệu cho sinh viên'),list([courses[3],'OnlineGDB · C',courses[9],t('LaTeX template for projects and theses','Mẫu LaTeX cho đồ án và khóa luận'),t('LaTeX template for master’s theses','Mẫu LaTeX cho luận văn thạc sĩ'),t('Overleaf setup guide','Hướng dẫn sử dụng Overleaf')].map((s,i)=>link(db.resources[i],s))))+
 group(t('Selected graduation projects','Đồ án tốt nghiệp tiêu biểu'),list(db.theses.map(([n,u])=>link(u,n.replace(' [link]','')))))
}
const pages=['home','research','publications','lab','teaching','awards'];
const names=()=>t(['Home','Research','Publications','IMAC Lab','Teaching','Awards'],['Trang chủ','Nghiên cứu','Công bố','IMAC Lab','Giảng dạy','Giải thưởng']);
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
 section('contents',t('Contents','Mục lục'),ul(ids.map((id,i)=>`<a href="#${id}">${headings[i]}</a>`)))+
 section(ids[0],headings[0],ul([
 '<b>2018</b> · '+t('Ph.D. in Computer Science and Engineering, Kyung Hee University, South Korea','Tiến sĩ Khoa học và Kỹ thuật Máy tính, Đại học Kyung Hee, Hàn Quốc'),
 '<b>2013</b> · '+t('M.Sc. in Electronics Engineering','Thạc sĩ Kỹ thuật Điện tử')+', HCM-UTE',
 '<b>2011</b> · '+t('B.Sc. in Electronics and Telecommunication Engineering','Đại học ngành Kỹ thuật Điện tử Viễn thông')+', HCM-UTE']))+
 section(ids[1],headings[1],ul([
 '<b>09/2022 – '+t('present','nay')+'</b> · '+lecturer()+', HCM-UTE',
 '<b>09/2018 – 05/2022</b> · '+post+', ICT Convergence Research Center, Kumoh National Institute of Technology',
 '<b>03/2018 – 08/2018</b> · '+post+', Ubiquitous Computing Laboratory, Kyung Hee University']))+
 section(ids[2],headings[2],ul(t(["Radio and radar signal processing","Machine learning for wireless networks","Vision, human activity recognition and image authentication"],["Xử lý tín hiệu vô tuyến và radar","Học máy cho mạng vô tuyến","Thị giác máy tính, nhận dạng hành động và xác thực ảnh"]))+`<a href="#research">${t('Research projects','Đề tài nghiên cứu')}</a> · <a href="#publications?mode=selected">${t("Selected publications","Công bố tiêu biểu")}</a>`)+
 section(ids[3],headings[3],honors()+`<a href="#awards">${t('Professional service and photos','Hoạt động học thuật và hình ảnh')}</a>`)+
 section(ids[4],headings[4],`<p>${dept()}<br>${school()}<br>${t('Room C401, 1 Vo Van Ngan Street, Ho Chi Minh City, Vietnam','Phòng C401, 1 Võ Văn Ngân, TP. Hồ Chí Minh, Việt Nam')}<br><a href="mailto:thienht@hcmute.edu.vn">thienht@hcmute.edu.vn</a></p>`)
}
function awards(){
 return group(names()[5],honors())+
 group(t('Professional service','Hoạt động học thuật'),row(t('Editor','Biên tập viên'),'IEEE Communications Letters','<p>Exemplary Editor 2025 · Exemplary Reviewer 2023</p>')+row(t('Track chair','Trưởng phân ban'),'ATC 2024–2025 · SoICT 2025 · RIVF 2025')+row('TPC','ACIIDS 2026 · IEEE GLOBECOM 2024–2025 · IEEE ICC 2024 · ISCIT 2025 · LCN 2025 · ICCCI 2025 · SoICT 2024'))+
 group(t('In the press','Báo chí'),list(['VietNamNet · Quả cầu vàng 2020','VietNamNet · Đề tài cấp quốc gia tại Hàn Quốc','Tiền Phong · Ba bằng sáng chế tại Hàn Quốc'].map((s,i)=>link(db.urls[6+i],s))))+
 group(t('Conference gallery','Hình ảnh hội nghị'),'<div class="grid">'+db.photos.map(([src,caption])=>`<a href="${src}" target="_blank" rel="noopener"><img loading="lazy" src="${src}" alt="${caption}">${caption}</a>`).join('')+'</div>',link(old+'photos',t('Original gallery','Album gốc')))
}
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
 const hash=location.hash.slice(1).split("?")[0],i=Math.max(0,pages.indexOf(hash));
 const labels=names();
 document.documentElement.lang=t('en','vi');document.title=labels[i]+' · '+nameText()+' | HCM-UTE';
 closeMenus();sidebar();
 $('#brand').textContent=nameText();
 $('#menu').setAttribute('aria-label',t('Navigation','Danh mục'));
 $('nav').innerHTML=[3,1,2,4,5].map(k=>`<a href="#${pages[k]}" ${k===i?'aria-current="page"':''}>${labels[k]}</a>`).join('')+link(db.urls[0],'CV');
 $('#language').textContent=t('Tiếng Việt','English');
 $('main').innerHTML=[home,research,publications,lab,teaching,awards][i]();
 if(i===2)initPubs();if(i===3)initLab();
 const anchor=i===0&&document.getElementById(hash);
 if(anchor&&$('main').contains(anchor))anchor.scrollIntoView();else scrollTo(0,0)
}
$('#language').onclick=()=>{vi=!vi;try{localStorage.lang=t('en','vi')}catch{}render()};
for(const [id,target] of [['menu','nav'],['follow','social']]){
 $('#'+id).onclick=()=>{const open=!$('#'+target).classList.contains('open');closeMenus();$('#'+target).classList.toggle('open',open);$('#'+id).setAttribute('aria-expanded',open)}
}
$('nav').onclick=closeMenus;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});
$('main').addEventListener('click',event=>{
 const b=event.target.closest('[data-fig]');if(!b)return;
 const viewer=$('dialog');viewer.querySelector('img').src=b.querySelector('img').src;
 viewer.querySelector('img').alt=b.querySelector('img').alt;viewer.querySelector('button').textContent=t('Close ×','Đóng ×');viewer.showModal()
});
$('dialog button').onclick=()=>$('dialog').close();
window.onhashchange=render;render();
