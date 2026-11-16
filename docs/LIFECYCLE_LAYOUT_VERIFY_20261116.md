# Vòng đời tài sản: bố cục dễ đọc — 16/11/2026

F18.LIFECYCLELAYOUT01, FE theo yêu cầu user khi UAT Command/Focus khó đọc. Phạm vi toàn trang vòng đời: tổng quan, bộ lọc, bảng thiết bị, giải thích điểm, dữ liệu gốc, nhóm so sánh, cách tính. Không đổi backend/SQL/công thức/phân loại/giá trị gốc/quyền; không cần BE-GATE.

Vùng dữ liệu dùng surface đặc theo token Command/Focus thay nền chuyển sắc xuyên qua nội dung. Nhãn/nội dung chính 14px, metadata bảng 13px, điểm và tiêu đề phân cấp rõ; phần giải thích tách khỏi bảng, ba thành phần điểm xếp hàng desktop và dọc trên màn hẹp. Dữ liệu gốc theo cặp nhãn/giá trị, nhóm thống kê có data-label tĩnh để đọc trên mobile. Không thêm màu ngoài tokens, không dependency hoặc motion mới. CSS trang tải sau lớp redesign để computed style đúng.

## Kiểm chứng

- Node syntax runtime/test đạt; git diff --check phạm vi đạt.
- Playwright CLI tests/ita_redesign_lifecycle_browser.js: 120 checks đạt (API giả và static mock, ba vai trò, GET-only, filter/reset/group/keyboard/detail/source/missing/empty/error/retry/XSS; Command/Focus chờ theme settled ở 1366/768/390; bounding boxes, font thực tế và contrast nhãn chi tiết >=4.5:1).
- tests/ita_redesign_lifecycle_groups_browser.js: 30 checks đạt, phân trang 41 nhóm và quyền/phạm vi giả.
- Log .tmp/lifecycle-readable-browser-final-20261116.log và lifecycle-readable-groups-final-20261116.log; ảnh .playwright-cli/lifecycle-readable-{on,off}-{1366,768,390}.png.
- Đã xem desktop Command/mobile Focus; vòng kiểm ảnh đầu phát hiện caption nhóm mobile bị ép hẹp và specificity/order ghi đè chữ bảng. Sửa cùng lượt, xác nhận lại computed font/ảnh/kiểm thử.
- Review Agent rà không thấy thay đổi nghiệp vụ/quyền; finding CSS-order đã sửa. Impeccable detect trả [].
- Browser đầu ERR_CONNECTION_REFUSED do fixture tắt; bật Node loopback rồi chạy. Không xem lỗi đó là lỗi sản phẩm, không DB/host. Test API giả không chứng minh backend/DB thật, Apache/host/zoom OS chưa nghiệm thu.

## Upload / rollback / demo

Gói chỉ ba runtime: assets/ita/css/ita-lifecycle.css, assets/ita/js/ita-lifecycle.js, templates/admin/ita/layout.tpl.html; có manifest SHA256. Sao lưu cả ba file host, upload cùng nhau giữ đường dẫn rồi Ctrl+F5. Rollback bằng ba bản cũ cùng nhau. Không SQL/config/dump/session/dữ liệu trong gói.

Để demo ở zoom100% (Ctrl+0): Vòng đời tài sản → tìm TEST26-01 → Áp dụng → Xem lý do → Dữ liệu đối chiếu & điểm gốc → so sánh Loại thiết bị/Bộ phận. Chuyển Command/Focus, kiểm chữ và bảng. Điểm số phải giữ nguyên theo dữ liệu/thời điểm hiện tại; không thanh lý hoặc sửa master tài sản khi chỉ xem đánh giá.
