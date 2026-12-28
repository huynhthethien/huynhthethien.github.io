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
function paper(p){
 const links=p.links.map(u=>link(u,u.includes('github')?t('Code','Mã nguồn'):u.includes('drive.google')?t('Slides','Trình chiếu'):t('Source','Nguồn'))).join('');
 return row(p.year+' · '+types()[p.type],escapeText(p.title),`<p>${escapeText(p.authors).replace(/Thien Huynh[- ]The/gi,'<strong>$&</strong>')}</p><p><em>${escapeText(p.venue)}</em></p><div class="links">${links}</div>`)
}
let q='',year='',kind='',limit=12;
function publications(){
 const all=t('All years','Tất cả các năm'),placeholder=t('Search by title, author or venue','Tìm tiêu đề, tác giả, tạp chí hoặc hội nghị');
 return group(names()[2],types().map((n,i)=>db.papers.filter(p=>p.type===i).length+' '+n.toLowerCase()+(vi?'':i===2?'s':' papers')).join(' &nbsp; · &nbsp; ')+`<div class="filters"><input type="search" aria-label="${placeholder}" placeholder="${placeholder}" id="query"><select id="kind" aria-label="${t('Type','Loại')}"><option value="">${t('All types','Tất cả loại')}</option>${types().map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select><select id="year" aria-label="${all}"><option value="">${all}</option>${[...new Set(db.papers.map(p=>p.year))].sort().reverse().map(y=>`<option>${y}</option>`).join('')}</select></div><div id="results"></div>`,link(db.urls[1],'Google Scholar'))
}
function filter(){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d');
 const items=db.papers.filter(p=>(kind===''||+kind===p.type)&&(!year||year===p.year)&&norm(q).trim().split(/\s+/).every(w=>norm(p.title+' '+p.authors+' '+p.venue).includes(w)));
 $('#results').innerHTML=`<p aria-live="polite">${items.length} ${t('results','kết quả')}</p>`+items.slice(0,limit).map(paper).join('')+(items.length>limit?`<br><button id="more">${t('Show more','Xem thêm')} ↓</button>`:'');
 if($('#more'))$('#more').onclick=()=>{limit+=20;filter()}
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
function lab(){
 return group('IMAC Lab','<h3>Intelligent Multimedia &amp; Advanced Computing Lab</h3><p>'+t('Our group studies how neural networks can interpret radio signals, images and video. Student projects range from estimating wireless channels to identifying objects in LiDAR point clouds.','Nhóm nghiên cứu cách mạng nơ-ron xử lý tín hiệu vô tuyến, ảnh và video. Các đề tài của sinh viên trải rộng từ ước lượng kênh vô tuyến đến phát hiện vật thể trong đám mây điểm LiDAR.')+'</p>',link(old+'imac-lab',t('Student profiles','Hồ sơ thành viên')))+
 [[0,4,t('PhD students','Nghiên cứu sinh')],[4,9,t('Undergraduate researchers','Sinh viên nghiên cứu')],[9,22,t('Alumni','Cựu thành viên')]].map(([a,b,n])=>group(n,'<div class="grid">'+db.people.slice(a,b).map(([name,date])=>`<div class="card"><h3>${name}</h3><p>${date}</p></div>`).join('')+'</div>')).join('')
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
function topics(){return ul(t(['Radio signal identification, waveform classification and channel estimation','Spectrum sensing for integrated radar and communication systems','Image processing, object detection and human action recognition','Machine learning and deep learning for wireless communications and computer vision'],['Nhận dạng tín hiệu vô tuyến, phân loại dạng sóng và ước lượng kênh','Cảm biến phổ cho hệ thống tích hợp radar và thông tin','Xử lý ảnh, phát hiện vật thể và nhận dạng hành động','Học máy và học sâu trong truyền thông vô tuyến và thị giác máy tính']))}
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
 section(ids[2],headings[2],topics()+`<a href="#research">${t('Research projects','Đề tài nghiên cứu')}</a> · <a href="#publications">${names()[2]}</a>`)+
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
 const hash=location.hash.slice(1),i=Math.max(0,pages.indexOf(hash));
 const labels=names();
 document.documentElement.lang=t('en','vi');document.title=labels[i]+' · '+nameText()+' | HCM-UTE';
 closeMenus();sidebar();
 $('#brand').textContent=nameText();
 $('#menu').setAttribute('aria-label',t('Navigation','Danh mục'));
 $('nav').innerHTML=[3,1,2,4,5].map(k=>`<a href="#${pages[k]}" ${k===i?'aria-current="page"':''}>${labels[k]}</a>`).join('')+link(db.urls[0],'CV');
 $('#language').textContent=t('Tiếng Việt','English');
 $('main').innerHTML=[home,research,publications,lab,teaching,awards][i]();
 if(i===2){
 $('#query').value=q;$('#kind').value=kind;$('#year').value=year;
 $('.filters').oninput=()=>{q=$('#query').value;kind=$('#kind').value;year=$('#year').value;limit=12;filter()};filter()
 }
 const anchor=i===0&&document.getElementById(hash);
 if(anchor&&$('main').contains(anchor))anchor.scrollIntoView();else scrollTo(0,0)
}
$('#language').onclick=()=>{vi=!vi;try{localStorage.lang=t('en','vi')}catch{}render()};
for(const [id,target] of [['menu','nav'],['follow','social']]){
 $('#'+id).onclick=()=>{const open=!$('#'+target).classList.contains('open');closeMenus();$('#'+target).classList.toggle('open',open);$('#'+id).setAttribute('aria-expanded',open)}
}
$('nav').onclick=closeMenus;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});
window.onhashchange=render;render();
