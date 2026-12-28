# Thien Huynh-The · HCM-UTE

Website song ngữ dùng HTML, CSS và JavaScript thuần. Mở index.html trực tiếp hoặc chạy python3 -m http.server 8000 trong thư mục dự án. Không cần npm. Tệp .nojekyll cho phép dùng nội dung tĩnh trên GitHub Pages.

- app.js quản lý điều hướng và nội dung hai ngôn ngữ. Hàm t(en, vi) chọn ngôn ngữ. Trình duyệt lưu lựa chọn nếu được phép.
- data.js chứa danh sách công bố, thành viên, ảnh, tài liệu và liên kết. Khi thêm công bố, sao chép cấu trúc trong papers, dùng type 0 cho tạp chí, 1 cho hội nghị và 2 cho bằng sáng chế. Năm là chuỗi. Dùng URL HTTPS cho nguồn. Chỉ đưa dữ liệu tin cậy do chủ trang quản lý vào tệp.
- Khi thêm thành viên, cập nhật phạm vi nhóm trong lab(). Giữ nguyên thứ tự các liên kết trong urls và resources.
- Các thư mục about, contact, awards, projects và publications chuyển người đọc từ đường dẫn trước đây đến vị trí mới.
- Ảnh và dữ liệu từ Google Sites của tác giả. Hồ sơ thành viên chi tiết, lịch học cũ và một số tư liệu vẫn dẫn đến Google Sites. Kiểm tra quyền xem CV và tài liệu Drive trước khi công bố.
- Đối chiếu số lượng công bố, ảnh, liên kết và nội dung ở cả hai ngôn ngữ trước khi cập nhật main. Bản trước khi thiết kế lại nằm ở nhánh backup/before-redesign.
