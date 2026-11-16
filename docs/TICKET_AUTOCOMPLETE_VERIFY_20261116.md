# Danh sách và tự lọc thiết bị — 16/11/2026

F18.TICKETPICKER02, FE theo yêu cầu user: chọn trực tiếp danh sách hoặc gõ từ khóa. Mở form tạo phiếu tải trang đầu danh sách trong scope; nhập từ một ký tự tự tìm sau 250ms, giữ nút tìm/Enter để tìm ngay. Xóa từ khóa hoặc Tất cả thiết bị trở về danh sách. Dùng API data sẵn có, tìm chứa từ khóa theo mã/tên/seri (không phải chỉ tên bắt đầu bằng ký tự). Có phân trang, không tải vô hạn tất cả vào trình duyệt.

Lookup không khóa ô gõ trong khi chờ mạng; revision bỏ phản hồi cũ, input mới xóa kết quả cũ ngay. Hỗ trợ composition tiếng Việt, lỗi/empty inline và thử lại. Chọn/đổi/khóa tạo/payload/CSRF và server scope giữ nguyên. Không đổi PHP/SQL/config hoặc cấp quyền mới, không cần BE-GATE.

Verify: Node syntax JS/test đạt; Playwright CLI với API giả local 107 checks đạt, 3 vai trò, list ban đầu/1 ký tự/Show all/race chậm/empty/403/phân trang, hồi quy create/chi phí/xử lý/thống kê; Command/Focus/1366/768/390. Log .tmp/ticket-autocomplete-browser-20261116.log. Impeccable detect []; git diff --check các file liên quan đạt. Ảnh picker mobile được xem lại, không tràn ngang. Chưa DB/Apache/host UAT. Cổng fixture đã chạy nên lần thử mở server mới EADDRINUSE; browser dùng fixture hiện hữu, không process kill/DB.

Ảnh host user có tóm tắt trống chưa tái hiện local, chưa kết luận nguyên nhân cache/phiên bản. Upload đủ bốn file runtime trong gói cùng lúc và Ctrl+F5; nếu còn lỗi cần kiểm Response/console và mã nguồn thực host, không sửa dữ liệu để chữa UI. Gói gồm cả CSS từ bản picker trước để đồng bộ.

Demo lại: mở Tạo phiếu mới → chọn trực tiếp danh sách; hoặc gõ DEMO/chữ D, đợi kết quả rồi Chọn thiết bị → kiểm mã/tên/trạng thái → nhập mô tả → Tạo phiếu. Chưa chọn thì không tạo được. Tất cả thiết bị chỉ gồm dữ liệu server cho phép và có phân trang. Không chạy migration.
