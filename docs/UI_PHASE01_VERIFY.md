# Kiểm chứng giao diện Phase 1

Ngày 16/10/2026. Phạm vi F1.6–F1.9, bản xem thử MOCK.

- node --check assets/ita/js/ita-shell.js: đạt.
- node --check assets/ita/preview/serve-preview.cjs: đạt.
- node assets/ita/preview/build-preview.cjs: tạo HTML từ layout/partial Smarty mới.
- Playwright CLI: verify-ui.js đạt tìm kiếm mã, lọc trạng thái và bộ phận kết hợp, phân trang, không kết quả, reset, modal chi tiết, đóng Escape, điều hướng cảnh báo và xem thiết bị.
- Đã tái hiện lỗi reset đọc trước default action. Sửa bằng đợi task tiếp theo; chạy lại toàn kịch bản đạt.
- 1366 px: sidebar 244 px, main 1122 px; scrollWidth 1366.
- 768 px: sidebar 76 px, main 692 px; scrollWidth 768.
- 390 px: main 390 px, sidebar nằm ngoài màn hình khi đóng; scrollWidth 390. Menu mở/đóng và Escape đạt.
- Select còn background-image mũi tên ở cả ba kích thước.
- Đã chụp và nhìn ảnh desktop/mobile; không thấy cắt nội dung hoặc tràn ngang.
- Đã mô phỏng HTTP 503 tải JSON: hiện lỗi, ẩn nội dung; Thử lại phục hồi sau bỏ mock lỗi. Console có lỗi failed resource 503 chủ động tạo; không tính là lỗi runtime JS.
- Reduced-motion: giao diện tiếp tục hoạt động, không có animation tự chạy trong bản này.

## Giới hạn

Phân trang/lọc đang ở trình duyệt trên 18 tài sản MOCK. Chưa có DB pagination, auth, phân quyền, SQL, ghi dữ liệu, EXPLAIN hoặc production E2E. Các mục trong kế hoạch ở sidebar là chữ, không giả làm chức năng đã hoạt động. Modal hiện tại dùng xem chi tiết; modal xác nhận nghiệp vụ sẽ nối cùng hành động ghi khi được duyệt BE. Không công bố Phase 1 hoàn tất.