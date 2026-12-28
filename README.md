# Thien Huynh-The · HCM-UTE

Website song ngữ dùng HTML, CSS và JavaScript thuần. Mở index.html trực tiếp hoặc chạy python3 -m http.server 8000 trong thư mục dự án. Không cần npm. Tệp .nojekyll cho phép dùng nội dung tĩnh trên GitHub Pages.

- app.js quản lý điều hướng và nội dung hai ngôn ngữ. Hàm t(en, vi) chọn ngôn ngữ. Trình duyệt lưu lựa chọn nếu được phép.
- data.js chứa danh sách công bố, thành viên, ảnh, tài liệu và liên kết. Khi thêm công bố, sao chép cấu trúc trong papers, dùng type 0 cho tạp chí, 1 cho hội nghị và 2 cho bằng sáng chế. Năm là chuỗi. Dùng URL HTTPS cho nguồn. Chỉ đưa dữ liệu tin cậy do chủ trang quản lý vào tệp.
- Các thư mục about, contact, awards, projects và publications chuyển người đọc từ đường dẫn trước đây đến vị trí mới.
- Ảnh và dữ liệu từ Google Sites của tác giả. Hồ sơ thành viên chi tiết, lịch học cũ và một số tư liệu vẫn dẫn đến Google Sites. Kiểm tra quyền xem CV và tài liệu Drive trước khi công bố.
- Đối chiếu số lượng công bố, ảnh, liên kết và nội dung ở cả hai ngôn ngữ trước khi cập nhật main. Bản trước khi thiết kế lại nằm ở nhánh backup/before-redesign.

## Dữ liệu và kiểm tra

- Mỗi bản ghi papers có id duy nhất và ổn định. Khi bổ sung bài mới, giữ nguyên id cũ vì hồ sơ thành viên dùng id để tra cứu. area lần lượt là 0 phổ và radar, 1 xử lý tín hiệu và kênh, 2 AI và điện toán, 3 ảnh và thị giác, 4 hành vi, 5 mạng và IoT. Mỗi công trình có một nhóm chính. selected trong app.js là danh sách biên tập.
- people chứa group (0 nghiên cứu sinh, 1 sinh viên, 2 cựu thành viên), major và topic theo thứ tự trong lab(), photo là đường dẫn tệp hoặc null. papers là danh sách id công bố liên quan. thesis chứa tên đồ án rồi đến PDF nếu có, LaTeX và slide. Giữ nguyên thứ tự urls, resources, figures.
- Dùng #publications?mode=selected để mở bài tiêu biểu và #publications?area=0 để mở nhóm phổ và radar. Tệp trích dẫn văn bản gồm toàn bộ kết quả đang lọc. Năm căn cứ vào số báo, có cả số tháng 2 năm 2027.
- Đối chiếu dữ liệu từ các trang publication, imac-lab, research và teaching trên https://sites.google.com/site/thienhuynhthe/. Ba mục REV-JEC bổ sung có DOI 10.21553/rev-jec.451, 10.21553/rev-jec.428, 10.21553/rev-jec.380. Thứ tự tác giả CoDeX-Net theo trang đầu bản PDF của tạp chí.
- Khi kiểm tra bản mới, mở mục nghiên cứu, phóng to ảnh, chuyển sang danh mục đã lọc, tìm tên tác giả, xuất trích dẫn, tra cứu thành viên rồi đổi ngôn ngữ. Kiểm tra cả màn hình nhỏ.

## Hồ sơ, học liệu và hoạt động

- Đường dẫn #bio mở tiểu sử hai ngôn ngữ. #service mở vai trò biên tập, trưởng phân ban và thành viên ban chương trình. Không ghi năm bắt đầu biên tập vì hai mốc trên trang nguồn khác nhau.
- Trong app.js, courses lưu mã nội bộ, tên tiếng Anh và tiếng Việt, các chỉ số học kỳ, chủ đề, câu hỏi và đáp án. Các cặp song ngữ đặt tiếng Anh trước. Thứ tự học kỳ trong terms() bắt đầu từ học kỳ 2 năm học 2024–2025 và lùi đến học kỳ 1 năm học 2022–2023. Khi mở rộng dữ liệu cần giữ các chỉ số cũ ổn định.
- Ví dụ #teaching?course=image mở học phần Xử lý ảnh số. #teaching?term=0 lọc học kỳ 2 năm học 2024–2025. Các bài tự luyện được biên soạn riêng cho website. Mẫu luận văn, thư mục môn học và đồ án tiếp tục dùng liên kết có trên Google Sites.
- Album dùng photos trong data.js. Khi bổ sung năm mới, cập nhật danh sách years ở awards(). Mở ảnh, dùng các phím mũi tên để chuyển và Escape để đóng.
