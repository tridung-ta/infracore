# Chọn thiết bị khi tạo phiếu — 16/11/2026

F18.TICKETPICKER01: FE được user yêu cầu triển khai trong luồng demo. Bỏ nhập ID/default; tìm mã/tên/seri rồi chọn. Hiện mã/tên/trạng thái và Đổi thiết bị. Đổi giữ nội dung nháp, xóa lựa chọn, khóa tạo. Handler không POST khi chưa chọn; payload lấy ID từ đối tượng đã chọn. Sau thành công xóa lựa chọn/nội dung. Dùng textContent; thiết bị thanh lý không chọn được. Liên kết lịch sử từ hồ sơ không tự điền ID. Hiện rõ việc thiết bị chuyển sang bảo trì.

Không đổi PHP/API/SQL/CSRF/quyền server, không cần BE-GATE mới. Bộ lọc danh sách theo ID ngoài form tạo phiếu giữ nguyên.

## Verify

- Node syntax JS và test đạt; git diff --check các file liên quan đạt.
- Playwright CLI run-code tests/ita_redesign_tickets_browser.js: 101 checks đạt, API giả local, ba vai trò, Command/Focus chờ theme settled, 1366/768/390px; chọn/đổi/reset/payload/empty/403/XSS text và hồi quy phiếu/chi phí/thống kê; không JS runtime error. Log .tmp/ticket-picker-browser-20261116.log.
- Ảnh .playwright-cli/ticket-selected-{on,off}-{1366,768,390}.png; đã xem desktop Command/mobile Focus, không tràn nhãn, trường hai cột desktop/một cột mobile.
- Impeccable detect template/CSS/JS: []. Review Agent không thấy runtime defect; đã bỏ BOM test và thêm chờ theme settled theo review.
- Browser sandbox ban đầu Session closed; mở browser local với quyền phù hợp thành công. Lần test đầu muốn tạo phiếu tiếp mà chưa chọn lại nên dừng; cập nhật test theo contract mới, giữ khóa sản phẩm.
- DB/Apache/host UAT chưa chạy; không thao tác DB/host.

## Upload và demo

Gói gồm bốn file runtime giữ đường dẫn, manifest SHA256 và hướng dẫn. Sao lưu bốn file host trước để rollback bằng bản cũ cùng nhau; không config/SQL/dữ liệu. Upload ghi đè rồi Ctrl+F5. Nếu compiled Smarty vẫn cũ, làm mới compiled cache bằng quy trình hosting, không xóa source.

Tạo phiếu mới → tìm DEMO-1611-01 → chọn → kiểm mã/tên/trạng thái → Sửa chữa/Vừa → nhập mô tả demo → Tạo phiếu một lần. Nếu đã có pending, mở phiếu đó thay vì tạo thêm.
