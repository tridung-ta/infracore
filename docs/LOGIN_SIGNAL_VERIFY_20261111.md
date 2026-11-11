# F18.UI7 — Nền đăng nhập nổi bật và có chiều sâu

11/11/2026, user yêu cầu cải tiến nền động đăng nhập chưa đủ nổi bật, tiếp tục đồng bộ Command/Focus. FE-only; không PHP/auth/session/SQL/config/deploy. Áp dụng shared background của trang chào, signin, xác nhận quyền và login cũ.

Ý đồ motion: mạng hạ tầng có luồng dữ liệu và tín hiệu tại hub, giữ foreground ổn định. Thêm lớp mạch bậc thang chuyển động chậm24giây và3vòng tín hiệu6giây lệch pha; giữ6packet8giây hiện có. Chỉ transform/opacity, không animate blur/stroke/layout, không canvas/video/dependency hoặc vòng JS mới. SVG trang trí không phải topology thật.

Nền access desktop tăng opacity từ.62 lên.9, mobile.4 lên.62; network opacity Command/Focus tăng theo cùng token palette. Giữ mask vùng đọc và form surface đặc. Quầng chuột180px nhỏ/ít sáng và parallax32px giữ nguyên theo lựa chọn trước của user. Chuột vẫn làm sáng đoạn mạch gần con trỏ. Trang trí inert/aria-hidden/pointer-events:none; reduced/global/hidden/pagehide/contrast gate giữ nguyên.

## Kiểm thật

Playwright CLI `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/<suite>.js`:

- ita_login_signal_browser.js:34kiểm đạt trên actual app với fake transport18773; Command/Focus ×1366/768/390, có4animation mới, thời gian tăng thật, chỉ transform/opacity, nền đủ rõ, không tràn layout, input phía trên nền, reduced/global dừng đúng.6ảnh `.tmp/login-signal-*`.
- ita_login_background_browser.js:39kiểm hồi quy đạt trên Smarty fixture18768; pointer alignment, circuit reveal, halo nhỏ/ít sáng, node response, form/password/CSRF, touch, reduced/global/visibility/pagehide/BFCache. Visibility/BFCache được giả lập bằng event.
- ita_access_steps_preview_browser.js:76kiểm đạt và18ảnh, ba bước truy cập bình thường ởhai theme/ba viewport, console sạch; quyền xác nhận assigned giữ nguyên.
- Smarty render, node syntax test và diff check liên quan đạt. Impeccable detector3CSS trả[]. Review độc lập không phát hiện defect, đã xem ảnh desktop/tablet/mobile; form đủ đặc và chữ đọc được.

Lượt đầu fixture18773 thiếu bộ tham số temp local đã dùng trước đó, không thấy welcome-login. Khởi lại với session.save_path/sys_temp_dir/error_log trong .tmp, sau đó34kiểm đạt; không sửa PHP, credential hoặc DB. Không tính lượt lỗi môi trường là PASS.

Chỉ loopback/transport giả, không DB/host. Chưa benchmark GPU/thiết bị vật lý, không tuyên bố hiệu năng production. Không tạo ảnh raster vì SVG hình học phù hợp mạch hạ tầng và không cần tải asset mới.

Runtime6file: shared SVG partial, background CSS/motion CSS, access-entry CSS và2template access/login cache20261111-signal1. Hoàn tác cả6file từ commit cha; không dữ liệu. User xem local18773/admin.php?op=ita&act=login, không dùng tài khoản thật cho fixture; không upload test hoặc log.
