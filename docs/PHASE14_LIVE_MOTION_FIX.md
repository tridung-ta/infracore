# Phase14 — Sửa motion Tổng quan live và bố cục Focus

02/11/2026. User báo đã upload đầy đủ nhưng Tổng quan không có hiệu ứng mới. Ảnh host cho thấy Command bật; không kết luận upload thiếu thư viện.

Rà source: ita-overview.js chỉ đăng ký kpi-grid (màn cũ) và dash-heading, còn KPI/biểu đồ live dựng bất đồng bộ trong dash-output. Đã đăng ký dash-output cho view overview, dùng ItaMotion hiện có (transform/opacity180ms, cờ bật/tắt/reduced-motion/tabẩn/cleanup). Không thêm chuyển động nền vô hạn hoặc animate từng ô bảng; biểu đồ vẫn không autoplay dữ liệu. Khi dữ liệu render lại hoặc quay về màn sẽ có chuyển động xuất hiện ngắn, không chạy liên tục khi đứng yên.

Focus login trước đây hủy Swiper rồi xếp ba thẻ lớn làm cột giới thiệu dài. Đã thu gọn thành danh sách tĩnh có icon nhỏ, vẫn hiển thị đủ nội dung. Bump cache key CSS Swiper và JS overview tại template; không đổi PHP/DB/server.

Verify: Smarty render thật đạt. Browser .tmp/live-motion-check.js bọc nguyên bài ita_phase10_browser.js, ghi nhận WAAPI đích dash-output7lần, giữ nguyên70assertions live-layout/API-mock (quyền/CSRF/export/theme/bounds). Swiper37checks đạt, gồm autoplay thật/hover/focus/stop/reduced-motion/bounds/modal. Không sửa selector hoặc nới assertion cũ. Đây là kiểm local fixture, không HTTP/DBhost.

Host user cung cấp https://infracore.dung.derasoft.com/admin.php?op=ita&act=login: browser context ẩn danh strictTLS bị ERR_CERT_COMMON_NAME_INVALID trước khi nhận trang, chưa xác minh Network/CSP/JS host. Không bỏ kiểm certificate hoặc đăng nhập. Lỗi TLS là điểm chặn đọc host của agent, không bằng chứng nguyên nhân motion. User/hosting cần kiểm certificate khớp hostname riêng.

Sau upload bản sửa: Ctrl+F5, bật Command, mở Tổng quan/Làm mới để thấy chuyển động xuất hiện ngắn; mở Hướng dẫn nhanh bằng nút dấu hỏi để kiểm slide. Nếu vẫn không chạy, cần Console/Network đã lọc hoặc certificate hợp lệ để agent kiểm anonymous assets. Không nói mọi màn đã có hiệu ứng liên tục hoặc đã nghiệm thuhost.

Bài mới tests/ita_motion_login_focus_browser.js:18checks đạt cho Focus/Command/reduced-motion tại1366/768/390, đủ3thẻ và khôngoverflow; đã mở xem screenshotFocus1366. Review lại không phát hiện blocker trong diff này. Gói mới phải dựng từ commitfix mới, không dùng lại checksum4de5b06.

Theo yêu cầu user tiếp theo, autoplaylogin giảm thời gian mỗi thẻ6→5giây, fade350→300ms. Modalgiữ200ms. Cachekey adapterSwiper đổi ở layout/login; bản template cũng mang cachekeyfixassetđể đồng bộ khi bàn giao. Hồi quySwiper37checks chạy lại đạt (hover/focus/pause/reduced-motion/modal/bounds), không thay assertion. Đây là điều chỉnh tốc độ, không phải kết luận nguyên nhân autoplay từng dừng trên host.
