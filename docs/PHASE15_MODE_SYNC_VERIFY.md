# Đồng bộ Command/Focus — 04/11/2026

Theo bốn chỉnh sửa user duyệt: login lỗi có tiêu đề, nội dung dễ đọc, mã tham chiếu nằm trong details hỗ trợ mặc định đóng; vẫn báo lỗi chung cho sai thông tin/chưa cấp quyền, escape cả nội dung và reference. Không sửa auth/PHP. Dòng giải thích số cảnh báo/nhắc mới bỏ khỏi output, giữ bảng, phân trang và cơ chế viewed. Nhãn chỉ “Hiệu ứng: Command” hoặc “Hiệu ứng: Focus”, không đổi theo reduced-motion. Bỏ các override grid Focus làm dashboard khác cấu trúc Command; giữ màu/kính sáng.

Ngoại lệ mới user yêu cầu: trình chiếu login chạy cả hai mode; không dùng ItaMotion.enabled (task motion Focus vẫn off). Login vẫn dừng khi global UI_MOTION_ENABLED=false, reduced-motion hoặc tab ẩn; hover/focus/pause vẫn giữ. Hướng dẫn modal vẫn dùng điều kiện task motion như trước. Cache key các file đổi sang20261104-sync1 ở mọi template liên quan.

Lệnh thật:

- PHP8.3.36 `.tmp/render-ui.php` và `.tmp/render-login-error.php`: Smarty render đạt, thông tin giả, không DB/auth. Không đổi PHP dự án.
- `node --check` ba JS sửa: đạt.
- `.tools/pw-ui.ps1 -s=sync run-code --filename=tests/ita_redesign_swiper_browser.js`:37 kiểm đạt, bao gồm CSRF, pause, reduced, modal lifecycle, CSP nguồn.
- `tests/ita_redesign_dashboard_browser.js`:9 kiểm đạt.
- `tests/ita_mode_sync_browser.js`:30 kiểm đạt, autoplay thực cả hai mode, reduced/globaloff, nhãn chính xác, lỗi/reference/CSRF, bounds1366/768/390, cùng vị trí grid dashboard và bỏ banner cảnh báo.
- `tests/ita_redesign_alerts_browser.js`:18 kiểm đạt. Chỉ đổi cách chờ dòng “3 kết quả khớp” đã xóa thành kiểm response bộ lọc department10/total3, và cập nhật expected cache key. Không nới quyền/CSRF/version/payload hoặc cơ chế nhắc mới.

Logs `.tmp/sync-{swiper,dashboard,modes,alerts}.log`; ảnh `.tmp/sync-login-*`, `.tmp/sync-final-{Command,Focus}-{1366,390}.png` (ảnh cuối chờ fade hoàn tất). Đã mở xem Command desktop/Focus mobile và Focus desktop. Lần đầu ảnh bắt giữa fade có chồng hình; ảnh xác nhận dùng trạng thái không animating. Một lượt kiểm modes gặp ERR_CONNECTION_REFUSED18767: restart đúng RAM fixture rồi chạy lại; không sửa sản phẩm để né lỗi. Bài cảnh báo cũ timeout vì chờ chữ bỏ, đã sửa contract nêu trên.

Review độc lập source không finding chặn, không chạy browser độc lập. Phạm vi Node/Smarty/RAM mock; chưa Apache/DB/host/Safari/Firefox. Không đóng gói/push/merge/deploy trong lượt sửa này.
