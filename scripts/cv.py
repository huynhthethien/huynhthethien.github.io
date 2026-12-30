"""Run from repo root with Python 3, reportlab and IBM Plex Sans installed."""
import json,os
from pathlib import Path
from xml.sax.saxutils import escape as esc
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
d=json.loads(Path('data.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
fonts=Path(os.getenv('CV_FONT','/usr/share/fonts/truetype/artifacts/ibm-plex-sans'))
for key,f in [('L','Regular'),('B','Bold')]:
 weight='400' if key=='L' else '700'
 candidates=[fonts/('IBMPlexSans_'+weight+f+'.ttf'),fonts/('IBMPlexSans-'+f+'.ttf')]
 font=next((p for p in candidates if p.is_file()),None)
 if not font:raise FileNotFoundError('Set CV_FONT to the IBM Plex Sans static TTF directory')
 pdfmetrics.registerFont(TTFont(key,str(font)))
pdfmetrics.registerFontFamily('L',normal='L',bold='B')
w,h=A4
c=Canvas(d['urls'][0],pagesize=A4,invariant=True)
c.setAuthor('Thien Huynh-The')
c.setTitle('Thien Huynh-The | Curriculum Vitae | December 2026')
navy='#18324a'
blue='#086b70'
gray='#435569'
site='https://huynhthethien.github.io/'
n=0
def line(t,x,y,size=10,font='L',color=navy):
 c.setFillColor(color);c.setFont(font,size);c.drawString(x,y,t)
def rule(y):
 c.setStrokeColor('#c6d6db');c.line(44,y,w-44,y)
def link(url,t):
 return '<link href="'+esc(url)+'" color="'+blue+'">'+t+'</link>'
def para(s,size=10.5,after=5,x=44,lead=None,measure=False):
 global y
 p=Paragraph(s,ParagraphStyle('text',fontName='L',fontSize=size,textColor=navy,leading=lead or size*1.32))
 a,b=p.wrap(w-44-x,800)
 if measure:return b
 y-=b;p.drawOn(c,x,y);y-=after
def page(title,mark=True):
 global n,y
 if n:print(n,round(y));c.showPage()
 n+=1
 if mark:c.bookmarkPage(str(n));c.addOutlineEntry(title,str(n))
 line('THIEN HUYNH-THE    /    CURRICULUM VITAE',44,h-39,9,'B',blue)
 line('HCM-UTE    /    VIETNAM',w-150,h-39,8.5,'B',gray)
 rule(h-51);rule(44)
 line('huynhthethien.github.io',44,27,9,'L',blue);c.linkURL(site,(44,22,149,39))
 line('30 December 2026',w/2-40,27,9,'L',gray);line('%02d'%n,w-58,27,10,'B',blue)
 line(title,44,h-85,23 if n==1 else 19,'B')
 y=h-98
def section(s):
 global y
 y-=21;line(s,44,y,13,'B',blue);y-=8
def entry(date,s,after=9):
 line(date,44,y-11,9.3,'B',gray);para(s,10.4,after,151)
def works(t):return sorted([p for p in d['papers'] if p['type']==t],key=lambda p:-int(p['year']))
page('Thien Huynh-The, Ph.D.')
para('<b>Huỳnh Thế Thiện</b>   ·   Lecturer   ·   Senior Member, IEEE',12,9)
para('Department of Electronics and Information Engineering<br/>Ho Chi Minh City University of Technology and Engineering (HCM-UTE)<br/>Room C401, HCM-UTE, No. 1 Vo Van Ngan, Thu Duc, Ho Chi Minh City, 71319, Vietnam')
para(' &nbsp; / &nbsp; '.join([link('mailto:'+a,a) for a in ['thienht@hcmute.edu.vn','thienht@ieee.org']]+[link(site,'Website')]))
para(' &nbsp; / &nbsp; '.join(link(u,t) for u,t in zip(d['urls'][1:6],['Google Scholar','DBLP','ORCID 0000-0002-9172-2935','Web of Science','Scopus'])),10)
section('Research interests')
para('I study how wireless receivers identify signals, estimate channels and distinguish radar from communication waveforms in shared spectrum. My work in computer vision covers background estimation, human activity recognition, and segmentation of aerial imagery and 3D point clouds.')
section('Academic appointments')
entry('2022–present','<b>Lecturer</b> · HCM-UTE, Vietnam')
entry('Sep 2018–May 2022','<b>Postdoctoral Researcher</b> · ICT Convergence Research Center, Kumoh National Institute of Technology, South Korea')
entry('Mar–Aug 2018','<b>Postdoctoral Researcher</b> · Ubiquitous Computing Laboratory, Kyung Hee University, South Korea')
entry('2012–2013','<b>Contract Lecturer</b> · Van Hien University, Vietnam')
section('Education')
entry('2014–2018','<b>Ph.D. in Computer Science and Engineering</b> · Kyung Hee University, South Korea<br/>Neighbor-Based Intensity Correction: A Robust Background Estimation Algorithm for Foreground Detection<br/>Supervisor · Prof. Sungyoung Lee')
entry('2011–2013','<b>M.Sc. in Electronics Engineering</b> · HCM-UTE, Vietnam<br/>A Robust Digital Watermarking Technique for Color Images under Different Attacks<br/>Supervisor · Prof. Thuong Le-Tien')
entry('2006–2011','<b>B.Sc. in Electronics and Telecommunication Engineering</b> · HCM-UTE, Vietnam<br/>Dynamic Bandwidth Allocation in Ethernet Passive Optical Network<br/>Supervisor · Prof. Tan-Dung Huynh')
section('Research record')
para(link(site+'publications/','%s journal articles    /    %s conference papers    /    %s Korean patents'%tuple(len(works(i)) for i in range(3))),11)
section('Contents')
para(' &nbsp; / &nbsp; '.join('<link color="'+blue+'" href="#'+str(k)+'">'+name+'</link>' for k,name in [(2,'Projects and patents'),(3,'Teaching and service'),('journals','Journal articles'),('conferences','Conference papers')]),10)
page('Research projects and patents')
section('Vietnam')
for date,code,title in [
('May 2025–Apr 2028','NAFOSTED · 102.02-2024.21','Deep learning for spectrum sensing and waveform classification in integrated radar and communication systems'),
('Jan 2025–Dec 2026','Ministry of Education and Training · B2025-SPK-03','Deep learning for radio signal identification in next-generation networks'),
('2025','T2025-176','Wireless signal identification from spectrograms'),
('2025','T2025-181','Spectrum sensing in integrated radar and wireless systems'),
('2024','T2024-119','Semantic segmentation of 3D point clouds'),
('2024','T2024-150','Urban image segmentation for remote sensing'),
('2024','T2024-114','Spectrum sensing for 5G and LTE classification'),
('2023','T2023-61','Waveform classification for integrated radar and communications')]:
 entry(date,'<b>'+code+'</b>'+('<br/>' if len(code)>15 else ' · ')+title)
section('South Korea')
entry('2019–2022','<b>Principal Investigator</b> · National Research Foundation of Korea, 2019R1I1A1A01063781<br/>Hierarchical Visual Deep Framework for High-Risk Physical Behavior Attention')
entry('2017–2018','<b>Team Leader</b> · Lean UX. Led development of the emotion metrics layer for evaluating digital products.')
entry('2016–2018','<b>Team Leader</b> · Intelligent Medical Support Service. Developed context recognition and knowledge acquisition components for clinical data.')
entry('2014–2018','<b>Team Member</b> · Mining Minds. Integrated sensor data from smart devices to detect activities and context.')
entry('Other programs','Intelligent Medical Platform Global Bridge Research Center (2017–2020) and Brain Korea 21 PLUS, SW Research Institute (2013–2020).')
section('Patents registered in the Republic of Korea')
for p in works(2):
 entry(p['year'],'<b>'+esc(p['title'])+'</b><br/>'+p['authors']+' · KR '+p['registration'])
page('Teaching and professional service')
section('Teaching and mentoring')
entry('HCM-UTE','<b>Computing and systems</b> · C/C++ Programming, Virtual Reality Systems, Introduction to Embedded Systems and IoT, Internet of Things Foundations and Applications Lab, Blockchain Foundations and Applications, Advanced Topics in ICC.')
entry('HCM-UTE','<b>Machine learning and vision</b> · AI Foundations and Applications, Machine Learning and Artificial Intelligence, Applied Machine Learning, Deep Learning Literature and Applications, Digital Image Processing.')
entry('Van Hien University','Digital Signal Processing, Basic Programming and Information Systems.')
entry('Research training',link(site+'lab/','Intelligent Multimedia &amp; Advanced Computing Lab (IMAC)')+' · Student projects in spectrum sensing, channel estimation, wireless communications and computer vision. '+link(site+'teaching/','Teaching materials'))
section('Honors and awards')
for a,b in [('2025','Exemplary Editor · IEEE Communications Letters'),('2023, 2024, 2025','Best Paper Awards · International Conference on Advanced Technologies for Communications (ATC)'),('2023','Exemplary Reviewer · IEEE Communications Letters'),('2020','Golden Globe Award for Vietnamese Young Scientists'),('2018','Superior Thesis Prize · Kyung Hee University'),('2014','Full doctoral scholarship · Kyung Hee University')]:entry(a,b,6)
section('Editorial and conference service')
entry('Editor','IEEE Communications Letters')
entry('Guest Editor','Remote Sensing · '+link('https://www.mdpi.com/journal/remotesensing/special_issues/semantic_image','Semantic Segmentation of High-Resolution Images with Deep Learning'))
entry('Track Chair','SoICT 2025 · Networking and Communication Technologies<br/>RIVF 2025 · Communications, Networking, Internet of Things, Cloud Computing<br/>ATC 2024 and 2025 · Signal Processing')
entry('Program committees','2026 · ACIIDS<br/>2025 · IEEE GLOBECOM, ISCIT, LCN (LLMN), ICCCI<br/>2024 · IEEE GLOBECOM, IEEE ICC, SoICT')
entry('Peer review','IEEE Transactions on Cybernetics, IEEE Wireless Communications Letters, IEEE Transactions on Vehicular Technology, IEEE Internet of Things Journal, Information Sciences, Computer Vision and Image Understanding, and other journals.')
section('Languages and technical skills')
para('Vietnamese and English    /    MATLAB, Python, C/C++ and LaTeX')
for typ,title,prefix in [(0,'Journal articles','J'),(1,'Conference papers','C')]:
 records=[]
 for i,p in enumerate(works(typ),1):
  url=p['links'][0] if p.get('preferPublisher') else 'https://doi.org/'+p['doi']
  txt='<b>'+link(url,esc(p['title']))+'</b><br/>'+esc(p['authors']).replace('Thien Huynh-The','<b>Thien Huynh-The</b>')+'<br/>'+esc(p['venue'])+' &nbsp; '+link(url,'doi:'+p['doi'])
  records.append((prefix+str(i).zfill(2),txt,para(txt,9.5,0,80,11.8,True)))
 groups=[[]]
 for rec in records:
  if sum(a[2]+8 for a in groups[-1])+rec[2]>680:groups.append([])
  groups[-1].append(rec)
 for j in range(len(groups)-1,0,-1):
  while sum(r[2]+8 for r in groups[j])+groups[j-1][-1][2]<sum(r[2]+8 for r in groups[j-1]):
   groups[j].insert(0,groups[j-1].pop())
 for j,group in enumerate(groups):
  page(title,j==0)
  if j==0:c.bookmarkPage(['journals','conferences'][typ])
  line(group[0][0]+' – '+group[-1][0],w-115,h-84,11,'B',blue)
  gap=min(15,(y-56-sum(r[2] for r in group))/(len(group)-1))
  for key,txt,_ in group:
   line(key,44,y-10,9,'B',gray);para(txt,9.5,gap,80,11.8)
print(n,round(y))
c.save()
