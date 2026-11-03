# Focus Galaxy sáng — source/local, 03/11/2026

User yêu cầu Focus giống tinh thần ảnh tham chiếu nhưng nền sáng và đã chọn “Cho phép nền galaxy chuyển động nhẹ; reduced-motion vẫn tắt”. Giữ một nút Command/Focus, không thêm nút A/kính. Không đổi nghiệp vụ, PHP/DB/API/server/.htaccess hoặc thư viện.

## Kết quả trình bày

Command navy/cyan giữ nguyên. Focus dùng nền ngọc trai/lavender/sky/rose, chữ tím than, chrome kính trắng, panel sáng xuyên nhẹ. Bảng, input, dropdown và dialog nền đủ đặc. Không tạo biểu đồ/số liệu giả trong template thật để giống ảnh: ECharts và số liệu vẫn từ response hiện có.

Hai pseudo-layer body tạo tinh vân/điểm sao bằng CSS, không ảnh/CDN/datafont/canvas. Chỉ transform/opacity, chu kỳ32/46giây; pointer-events:none. ItaMotion.ambientEnabled là ngoại lệ Focus được user duyệt; ItaMotion.enabled vẫn false ở Focus nên view/form/control không tự animate. Reduced-motion, UI_MOTION_ENABLED=false, tabẩn, pagehide và trang mạng dừng ambient; Command không có pseudo-layer Galaxy.

`ita-focus-galaxy.css` nạp sau CSS A, scope Focus; token màu nằm trong ita-tokens.css. Template error cũng nạp core defer để có lifecycle ambient đúng. CSS có fallback nền đặc khi không backdrop-filter và khi contrast cao; reduced-motion tắt animation bằng cả flag và media rule. Cache key token/core/CSS galaxy được đổi. Không khẳng định kính CSS làm cửa sổ browser nhìn xuyên ra desktop.

## Kiểm thực tế

Smarty shell/login render và node --check core đạt. Các lệnh browser đã chạy bằng wrapper giữ profile/cache/log/ảnh trên D:

```powershell
& '.tools/pw-ui.ps1' -s=galaxy run-code --filename=tests/ita_focus_galaxy_browser.js
& '.tools/pw-ui.ps1' -s=galaxy run-code --filename=tests/ita_focus_galaxy_dashboard_browser.js
& '.tools/pw-ui.ps1' -s=galaxy run-code --filename=tests/ita_focus_galaxy_tom_browser.js
& '.tools/pw-ui.ps1' -s=galaxy run-code --filename=tests/ita_focus_galaxy_contrast_browser.js
& '.tools/pw-ui.ps1' -s=galaxy run-code --filename=tests/ita_focus_galaxy_motion_browser.js
& '.tools/pw-ui.ps1' -s=galaxy run-code --filename=tests/ita_focus_galaxy_final_browser.js
& '.tools/pw-ui.ps1' -s=galaxy run-code --filename=tests/ita_redesign_swiper_browser.js
```

| Bộ | Kết quả | Phạm vi |
|---|---:|---|
| Galaxy policy/lifecycle |23/23|Hai layer thật tiến thời gian, đúng thuộc tính/target, globaloff/reduced/network, hidden mô phỏng, collapsed sidebar, input, loginCSRF, khôngPOST/CSPerror|
| Live dashboard |9/9|KPI/series/timestamp và bounds1366/768/390, API mock|
| Tom Select |22/22|required/reset/rerender/FormData/name/value/CSRF/version và bounds hai mode|
| Computed contrast |12/12|body/input/select/error/dialog ≥4.5, mũi tên select vẫn có, hai mode|
| Motion theo contract mới |23/23|Task transform/opacity hữu hạn, cleanup/backdrop, Focus chỉ cho đúng hai ambientname, reduced-motion|
| Matrix Focus |49/49|13view×3viewport, contrast6nền, menu mobile, CPU4× trong khi ambient chạy, không JSerror|
| Swiper/login/guide |37/37|CSRF, autoplay/pause/Focusstatic/reduced, modal keyboard/focus/destroy, không ảnh/woff/CSPerror|
| A chính/Command–Focus |25/25|Một nút chế độ, không A/kính phụ, Command background giữ nguyên, Focus/bounds/reduced vẫn đúng|

Ảnh/log ở `.tmp/phase15-galaxy`: shell/login1366/768/390, dashboard, Tom và39ảnh `final-*`. Đã xem nhóm desktop/mobile của shell/login/dashboard/tài sản. Lượt đầu phát hiện vệt sidebar margin12px còn lộ khi menu đóng; đã sửa transform và kiểm xác nhận menu nằm ngoài viewport khi đóng, nằm trong viewport khi mở. Không tiếp tục vòng polish vô hạn.

Chữ phụ ban đầu cần đậm hơn trên lavender; đã chỉnh token thành#4b5069. Contrast tính với màu nền cơ sở/tinh vân: bg7.318, surface7.923, surface2 6.710, lavender **4.737**, sky6.108, rose5.955. Sao dùng màu nhạt để không tạo điểm nền tối phía sau chữ. Đây là phép đo computed/token và kiểm control, chưa phải pixel audit toàn bộ compositing hoặc chứng nhận WCAG toàn ứng dụng.

Chrome156.0.8078.80, CDP CPU throttle4× thật:60mẫu rAF trong≈416.7ms khi cả hai layer chạy; median≈6.9ms, p95≈7.1ms, max≈7.1ms. Đây là cửa sổ rAF ngắn trên máy local, không phải FPS ứng dụng, thời gian GPU paint/composite, bài đo pin hoặc chứng minh GPU yếu mượt. Chưa Safari/Firefox, screen reader, high-DPI/GPU yếu hoặc tabẩn thật trên mọi browser.

Lượt matrix đầu không chạy do browser/fixture server đã dừng (không tạo ảnh); mở lại browser rồi nhận ECONNREFUSED cho hai cổng. Đã khởi động lại đúng hai fixture loopback18767/18768, chạy49/49 và đủ39ảnh. Không coi lỗi môi trường này là lỗi sản phẩm. Hidden test dùng mô phỏng thuộc tính document.hidden/sự kiện visibilitychange, không gọi đó là kiểm tab thật.

## Ledger kiểm thử

Không sửa/xóa assertion quyền/CSRF/version/payload. Các suite mới dựa trên bài có sẵn, đổi origin, preference hoặc đường dẫn ảnh; bài gốc giữ nguyên.

| Bài mới | Khác với bài gốc | Lý do |
|---|---|---|
| ita_focus_galaxy_motion_browser.js | Mock thiếu startViewTransition để kiểm fallback engine; zero-running-animation đổi thành zero task animation, chỉ cho đúng ita-galaxy-drift/ita-galaxy-stars | User đã duyệt ngoại lệ ambient Focus; không cho animation tùy ý hoặc trên form/bảng |
| ita_focus_galaxy_dashboard_browser.js | Bật preferenceFocus thay Command, ảnh thư mục riêng | Kiểm cùng dữ liệu/series/KPI trên Focus mới |
| ita_focus_galaxy_tom_browser.js | Chỉ đường dẫn ảnh riêng | Native/payload assertions giữ nguyên |
| ita_focus_galaxy_contrast_browser.js | Origin fixture18768 | Computed style assertions giữ nguyên |

Review source độc lập không có finding chặn; reviewer không chạy browser riêng. Impeccable detector stylesheet mới trả[]. Chưa Apache tài nguyên mới/DB/host, không đóng gói/upload/push/merge/deploy. Test fixture không nghiệm thu backend hoặc dữ liệu thật. Báo cáo PHASE15_BUILD_VERIFY trước ngoại lệ này là lịch sử, không áp dụng kỳ vọng Focus hoàn toàn tĩnh cho bản hiện hành.

Mở shell RAM mock `http://127.0.0.1:18767/#overview`, bấm nút Command/Focus để sang **Focus · Galaxy sáng**. Login có guard không gửi tài khoản: `http://127.0.0.1:18768/assets/ita/mock/login-preview.html`. Không nhập credential thật. Không tự đổi hai theme theo thời gian.
