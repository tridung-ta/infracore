# F18.UI36 — Thanh trên bám cuộn và thông báo thao tác

FE-only. Topbar sticky, nền chrome rõ chữ, z24 dưới menu/backdrop và modal; mobile thông báo xuống hàng riêng, không ép breadcrumb/nút. ResizeObserver tính khoảng tránh che control khi scrollIntoView. Giữ menu/chuông/Trung tâm cảnh báo và các API/quyền cũ.

Toast chuyển vào vùng giữa topbar. Bridge nhận role=status/alert hiện có, node mạng và lỗi tải toàn trang; hỗ trợ node/role tạo muộn và dialog ngoài main. Body observer lọc topbar, WeakSet tránh attach lặp. Tất cả thông báo thao tác được ghi tối đa50 mục trong RAM của lần mở trang, không localStorage/server/DB, không phải audit log. Tin lỗi giữ ưu tiên10giây, pending không đè kết quả; nút xem lại, xóa danh sách, Escape và nội dung textContent an toàn. Lỗi form vẫn ở cạnh trường; khi modal mở vẫn có lỗi tại chỗ vì topbar nằm sau modal. Infrastructure alert data không đưa vào history này.

Thông báo đăng nhập: submit xác nhận quyền assigned đặt timestamp trình bày60giây; chỉ consume khi shell có live context user do endpoint hiện có trả về. Không thay auth/session/routing/PHP. Không báo thành công chỉ vì mở lại trang; marker xóa sau consume, storage bị chặn thì bỏ tin chứ không cản đăng nhập. Lỗi ở trang đăng nhập riêng vẫn hiển thị tại trang đó, không dựng workspace topbar trước xác thực.

Verify thực tế:

- node --check ita-operation-feedback.js, ita-access-entry.js, ita-shell.js: đạt.
- Playwright CLI assetday12, tests/ita_topbar_feedback_browser.js: 56 đạt ở Command/Focus1366/768/390. Sticky sau scroll700, success/error, bounds/history/Escape, dynamic/late-role/dialog, repeated outcome, chống duplicate observer, exclude infrastructure, cap50/XSS, one-time/stale refresh behavior, long mobile message/assertive. Login test dùng marker/context fixture, không xác minh đăng nhập production.
- tests/ita_asset_feedback_browser.js: 6 đạt qua UI thật/API route mock: lưu thành công lên inline và history topbar, payload/version nguyên, HTTP409 giữ editor và báo lỗi topbar. Không ghi DB.
- Xem ảnh desktop/mobile hai theme; review độc lập chỉ ra dynamicdialog/duplicate observer, đã sửa và kiểm xác nhận. Tổng62 kiểm tra local.

Giới hạn: không deploy, DB/host/UAT thật; không khẳng định đã thao tác từng nghiệp vụ production. Bridge dựa vào contract feedback DOM hiện có và API show cho nguồn mới; không chặn request hoặc suy thành công từ HTTP đơn thuần. Gói upload cũ chưa chứa UI36.
