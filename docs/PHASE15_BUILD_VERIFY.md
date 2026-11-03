# Phase 15 A — triển khai theo màn

## 03/11/2026 — Dashboard A

CSS riêng cho dashboard live: nhóm KPI 2×2 cạnh biểu đồ chính ở desktop, bảng đối chiếu giữ toàn bộ cột và cuộn trong vùng, hai biểu đồ phụ chia cột, mobile xếp một cột. Nền sáng chỉ ở card biểu đồ chính; không thay số/định nghĩa/series hoặc API. Chart recolor lắng nghe ita:redesign để nút theme cập nhật màu ngay.

Smarty render đạt; `ita_redesign_dashboard_browser.js` **9/9**, `ita_redesign_dashboard_tables_browser.js` **44/44** trên API mock cho ba vai trò. Bản mới giữ toàn bộ assertion gốc về dữ liệu, scope, paging/no extra read, lỗi/race/escaping; chỉ đổi origin18766→18768, bật preference A và thêm ảnh. Không sửa selector cũ. Ảnh dashboard1366/768/390 tại `.tmp/phase15-build`; đã xem desktop/mobile, chỉnh padding bộ lọc. Chưa DB/host hoặc dữ liệu thật.

## 03/11/2026 — Chuyển view trong shell

Đã hoàn thiện phần còn dở: bọc callback trình bày changeView bằng View Transitions khi theme A/motion bật, loại mạng/modal mở/password có giá trị. Fallback dùng luồng render cũ; generation bỏ callback cũ khi đổi nhanh. Chỉ snapshot cùng document, không opt-in MPA login/logout. Lớp experience không chạy entrance trùng vùng đang transition.

`ita_redesign_transition_browser.js`: **6/6 đạt** native transition, đổi nhanh, modal nhạy cảm, reduced-motion, thiếu API và không pageerror. Lượt đầu tái hiện Promise `ready` reject khi skipTransition; đã bắt trường hợp skip dự kiến và chạy lại đạt, không bỏ assertion. Smarty fixture render đạt. Chưa Safari/Firefox/host/DB. Cache key JS đổi a2. Không đổi selector cũ.

Ngày 02/11/2026. User đã yêu cầu BUILD sau khi chọn A. Nhánh `feature/ita-redesign`; mốc `backup/pre-phase15-20261102`. Chỉ FE; không PHP/DB/API/server/.htaccess, không push/merge/gói/deploy.

## Khung và thành phần chung

Theme A opt-in bằng nút **Giao diện A** trong sidebar. Mặc định tắt; preference riêng `ita.redesign=a`, không chứa dữ liệu hay quyền. Nút Kính mờ tắt blur; reduced-motion cũng dùng nền đặc. Command/Focus vẫn do công tắc hiệu ứng hiện có điều khiển. Tắt theme A trả lại CSS/token cũ; không xóa file cũ.

File: ita-redesign.js (head, khôi phục preference trước paint, bind sau DOMContentLoaded), ita-redesign.css (mọi rule scope html[data-ita-theme=a]), token A trong ita-tokens.css, hai nút sidebar, references layout. Giữ ID/form/name/value và điều khiển nghiệp vụ hiện có.

Lệnh thực:

```powershell
& 'D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.exe' -d sys_temp_dir=D:/InfraCore/.tmp/process .tmp/render-ui.php
node --check assets/ita/js/ita-redesign.js
& '.tools/pw-ui.ps1' -s=redesign run-code --filename=tests/ita_redesign_browser.js
```

Smarty thật render shell/login với dữ liệu giả, không DB: đạt. Browser **19/19** theme default off/on/persistence/rollback, Command/Focus tại1366/768/390 không overflow, input44px, blur off, không pageerror. Ảnh `.tmp/phase15-build/shell-*.png`; đã xem desktop Command và mobile Focus. Đây là fixture Node18768, không chứng minh Apache/host/session quyền. Test cũ không sửa selector/assertion.

Hồi quy `tests/ita_experience_browser.js` chạy nguyên bản: **23/23 đạt**, gồm backdrop mobile, cancellation, reduced-motion và bounds. Review phát hiện selector input quá rộng; đã loại checkbox/radio/hidden/input nội bộ Tom Select khỏi rule chiều cao field. Chạy lại bộ theme: **19/19 đạt**. Chưa kiểm đủ form có select dài sau thay đổi này; ghi ở lượt kiểm màn tương ứng.

Các màn cụ thể và hồi quy cuối ghi bổ sung khi thực hiện; chưa gọi toàn Phase15 hoàn tất.

## Đăng nhập A

CSS riêng scoped theme A; vùng giới thiệu có ánh sáng tĩnh, chữ lớn, card form nền đặc, responsive đưa form lên trước ở mobile. Thêm nút theme/giảm kính; không thay nội dung đã duyệt, action/method, field name, CSRF, autocomplete hoặc Swiper initializer. Cache key token đồng bộ layout/login.

Smarty render thật đạt. `tests/ita_redesign_swiper_browser.js` là bản test mới từ bộ Swiper hiện có, chỉ thêm preference A và đường dẫn ảnh riêng; **37/37 đạt**: autoplay/pause hover/focus/stop, bounds1366/768/390, reduced-motion, CSRF, modal keyboard/update/destroy/focus, không Swiper ở mạng/biểu đồ, không CSP/error. Test gốc không đổi. Ảnh `.tmp/phase15-build/a-swiper-*`; đã xem desktop/mobile. Có ảnh chụp giữa fade, không dùng ảnh đó để suy lỗi chữ nhân đôi. Chưa POST đăng nhập/DB/host.
