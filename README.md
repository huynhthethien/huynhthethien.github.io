# Quản trị website Thien Huynh-The · HCM-UTE

Website song ngữ trên GitHub Pages. Bản V7 dùng HTML tĩnh cho 8 trang, JavaScript cho tiếng Việt, tìm kiếm và tải trích dẫn. Không cần cài thư viện npm. Chỉ cần Node.js khi cập nhật nội dung. Các trang đã dựng sẵn trong gói ZIP.

## 1. Quy trình cập nhật

1. Làm việc trên nhánh redesign/bilingual hoặc tạo nhánh riêng từ phiên bản đã duyệt. Tránh sửa trực tiếp main.
2. Sửa nguồn theo bảng bên dưới. Giữ bản gốc của ảnh và bài báo ở nơi riêng. Chỉ đưa tài liệu được phép chia sẻ lên kho công khai.
3. Tại thư mục gốc, chạy `node scripts/build.mjs`. Nếu có lỗi, sửa dữ liệu được báo rồi chạy lại. Lệnh này tạo lại 8 tệp HTML, publications.bib, robots.txt và sitemap.xml. Bản V6 ban đầu có 204 bản ghi, trong đó 201 bài báo có DOI và 3 bằng sáng chế có số đăng ký.
4. Chạy `python -m http.server 8000`, mở [trang cục bộ](http://localhost:8000/), kiểm tra tiếng Anh, tiếng Việt, điện thoại và liên kết tới tài liệu. Dừng máy chủ bằng Ctrl+C.
5. Xem `git status` và `git diff`. Đưa cả nguồn và các tệp được tạo lại vào cùng commit. Chỉ hợp nhất vào main sau khi duyệt. Kho đã có nhánh backup/before-redesign lưu phiên bản trước khi thiết kế lại.

## 2. Sửa ở đâu?

| Nội dung | Tệp hoặc hàm |
|---|---|
| Công bố, DOI, hồ sơ thành viên, liên kết, ảnh | data.js |
| Tiểu sử, công tác, giải thưởng | home(), bio(), service(), awards() trong app.js |
| Học phần và bài tập | courses, terms() và teaching() trong app.js |
| Đề tài và hình minh họa | research(), topics() trong app.js và figures trong data.js |
| Bố cục và kiểu chữ | scripts/layout.html và style.css |
| Xuất BibTeX | bib.js |
| Tiêu đề trang, mô tả, địa chỉ chính thức, dữ liệu có cấu trúc | scripts/build.mjs |

Các tệp index.html được tạo tự động. Thay đổi thủ công trong các tệp này sẽ mất sau lần dựng tiếp theo. Các thư mục about, contact và projects giữ đường dẫn cũ. Tệp .nojekyll cho phép GitHub Pages phục vụ nội dung đã dựng sẵn.

## 3. Thêm một công bố

Sao chép một bản ghi cùng loại trong papers. Ví dụ dưới đây là bản ghi đã tồn tại. Không chèn lại bản ghi này.

```json
{
  "type": 0,
  "year": "2026",
  "title": "Pinching-Antenna Systems for Joint Communication, Sensing, and Physical-Layer Security: Principles, Design, and Challenges",
  "authors": "Hang-Uyen Vo-Thi, Dang Van Huynh, Son Nguyen-Ngoc, Thien Huynh-The, Nguyen Cong Luong, Tan Do-Duy",
  "venue": "IEEE Internet of Things Journal (Early Access), 2026.",
  "links": [
    "https://ieeexplore.ieee.org/document/11844584"
  ],
  "id": "ht002",
  "area": 0,
  "doi": "10.1109/jiot.2026.3763980",
  "outlet": "IEEE Internet of Things Journal"
}
```

- Chọn id mới ổn định, ví dụ ht205 nếu chưa dùng. Không đánh số lại các bản ghi cũ. Đối chiếu tác giả theo thứ tự trên bản xuất bản.
- type 0 là tạp chí, 1 là hội nghị, 2 là bằng sáng chế. Năm dùng chuỗi bốn chữ số. Với bài có số báo chính thức, dùng năm của số báo. Với bài Early Access, kiểm tra lại tập, số, trang khi được phân số.
- venue là dòng hiển thị. outlet là tên tạp chí hoặc hội nghị. volume, number, pages là trường riêng cho BibTeX. DOI ghi dạng 10.xxxx/..., không kèm tiền tố URL. Nếu chưa xác nhận, để trống. Bằng sáng chế dùng registration.
- area lần lượt từ 0 đến 5 cho phổ và radar, tín hiệu và kênh, AI và điện toán, ảnh và thị giác, hành vi, mạng và IoT. Mỗi bài có một nhóm chính.
- Thêm URL nhà xuất bản, GitHub hoặc tài liệu công khai vào links. Muốn đưa vào mục tiêu biểu, cập nhật selected trong app.js. Hệ thống tự ghép theo tên đầy đủ và các dạng tên đã xác minh trong people[].authorNames. Nếu trùng tên giữa nhiều người, hệ thống bỏ qua tên đó. Kiểm tra trang lab sau khi dựng.
- Có thể yêu cầu trợ lý “Thêm bài có DOI …, kiểm tra thứ tự tác giả, gắn vào hồ sơ …, tạo lại BibTeX và cập nhật nhánh thử nghiệm”.

## 4. Học liệu và thành viên

- people[].group bằng 0 cho nghiên cứu sinh, 1 cho sinh viên, 2 cho cựu thành viên. major và topic theo thứ tự trong lab(). photo là đường dẫn ảnh hoặc null. thesis chứa tựa đề, PDF nếu có, mã LaTeX và slide.
- Giữ nguyên chỉ số của các danh sách urls, resources, figures. Khi thêm năm mới cho album, cập nhật years trong awards().
- courses gồm mã, tên Anh và Việt, chỉ số học kỳ, chủ đề, câu hỏi và lời giải. Các chỉ số học kỳ cũ tính từ học kỳ 2 năm học 2024–2025 về học kỳ 1 năm học 2022–2023. Khi thêm học kỳ, giữ ổn định ánh xạ chỉ số. Các bài tự luyện được soạn riêng cho website.

## 5. Kiểm tra và bảo trì

- Kiểm tra đường dẫn /publications/, tìm theo DOI và theo tên tác giả. Thử tải một bài và cả kết quả lọc. Tệp publications.bib ở thư mục gốc chứa toàn bộ danh mục. Khóa trích dẫn ví dụ là ht002. Có thể thêm tệp vào Overleaf và dùng `\cite{ht002}`.
- Bản dựng kiểm tra trùng mã và DOI, kiểu dữ liệu cơ bản, tham chiếu bài báo trong hồ sơ và sự tồn tại của ảnh cục bộ. Cần kiểm tra riêng quyền truy cập Drive và tình trạng URL bên ngoài.
- Khi đổi tên miền, sửa hằng site trong scripts/build.mjs và baseURL trong app.js, sau đó dựng lại trang. Kiểm tra sitemap.xml sau khi xuất bản.
- Danh mục gốc lấy từ [Google Sites](https://sites.google.com/site/thienhuynhthe/home). V5 đối chiếu DOI với Crossref và đường dẫn nhà xuất bản. Không tự động ghi đè dữ liệu đã duyệt khi chạy lệnh dựng. CoDeX-Net dùng thứ tự tác giả trên PDF tạp chí. Chưa xác nhận năm bắt đầu làm Editor nên trang chưa ghi mốc này.

## Kiểm định V6

- Mỗi DOI dùng làm liên kết chính đến nhà xuất bản. Mục rev428 giữ DOI theo thông tin trên tạp chí, nhưng dùng đường dẫn trực tiếp trong website và trường URL của BibTeX vì bộ phân giải DOI trả lỗi 404 khi kiểm tra. Chỉ bỏ preferPublisher khi kiểm tra lại thành công.
- Giữ bí danh about, projects và contact để hỗ trợ các liên kết đã lưu. Kiểm tra 8 địa chỉ trong sitemap cùng với bộ lọc và chế độ di động sau mỗi lần triển khai.
- Thử phím Tab để tới liên kết bỏ qua menu. Dùng Escape để đóng menu hoặc ảnh, dùng phím mũi tên để chuyển ảnh trong album.
- Các hình minh họa và hồ sơ được lưu cùng mã nguồn. CV nằm ở Thien-Huynh-The-CV.pdf. Các mẫu LaTeX, video và đồ án trên Google Drive vẫn cần quyền xem phù hợp. Không đưa tài liệu chưa được phép công khai vào kho.

## Cập nhật V7 · 29/12/2026

- 118 bài tạp chí, 84 bài hội nghị, 3 bằng sáng chế. 73 liên kết giữa 22 thành viên và 57 công trình. Xem [RIVF 2025](https://dblp.org/db/conf/rivf/rivf2025.html) trang 510–515 và [Computer Communications](https://doi.org/10.1016/j.comcom.2025.108319).
- Sau khi chỉnh danh mục, chạy thêm `python scripts/cv.py` ở thư mục gốc để tạo PDF tiếng Anh. Cần Python 3, ReportLab và IBM Plex Sans. Biến CV_FONT trỏ đến thư mục chứa IBMPlexSans-Regular.ttf và IBMPlexSans-Bold.ttf (hoặc IBMPlexSans_400Regular.ttf và IBMPlexSans_700Bold.ttf). Cập nhật ngày và ba trang hồ sơ đầu trong scripts/cv.py khi có thay đổi. Phần danh mục, bằng sáng chế và số lượng lấy từ data.js.
- Giữ trường authorNames cho những tên trên bài báo khác với tên trong lab. Không tự suy luận từ họ hoặc chữ cái đầu. Kiểm tra các dạng tên mới trước khi thêm.
