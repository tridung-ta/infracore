# Bản sửa thông báo tự ẩn3giây — 3file

Gói `artifacts/ita-dismiss-fix-8047f74/infracore-dismiss-fix-8047f74-3files.zip`,8.810byte; source8047f74, nền38d350c. Cần đã upload gói topbar38d350c-7files trước đó.

Chỉ thay ita-operation-feedback.js, ita-topbar-feedback.css và layout.tpl.html. Thêm timer3000ms, giữ lịch sử, ẩn nguồn success/info; giữ lỗi form/progress. Sửa history nhảy và góc nút Làm mới bịclip.

Sao lưu3file tương ứng trên host; upload nội dung runtime/ vào root web, assets trước/templates sau. Không upload thư mục runtime hay ZIP/tài liệu/metadata. Không SQL/config/PHP/DB. Ctrl+F5 rồi kiểm theo HOST_UAT.md. Rollback bằng backup3file thực tế, không restoreDB/session.

Đã kiểm inventory/UTF-8/CRC/hash/Git bytes/dependency; SHA256 `420ab15c2340a2db1762e5a6f562bf702d983644b8f5af890ad8edef0e94a882`. 141 kiểm tra local đã đạt, gồm đo thời gian thật; không chạy lại browser chỉ để đóng ZIP. Chưa deploy/UAT host thật.
