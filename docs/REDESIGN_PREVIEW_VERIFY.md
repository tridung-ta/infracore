# Phase 15 — kiểm chứng bản xem trước tĩnh

Ngày 02/11/2026. Nhánh `feature/ita-redesign`, baseline local `backup/pre-phase15-20261102` → `31f89e1`. Chỉ MOCK, chưa đổi giao diện thật, không DB/API/PHP/server. Không đóng gói, push, merge hoặc deploy.

## Kết quả browser thực

Server Node tĩnh loopback `127.0.0.1:18770`, root `design/phase15`, CSP `connect-src 'none'`, `form-action 'none'`, script/font cùng origin. Font Inter dùng file đã có, không tải thư viện mới. Chrome 156.0.8078.74, Playwright CLI qua `.tools/pw-ui.ps1`; helper local ignored, không thuộc runtime.

```powershell
node --check design/phase15/preview.js
node --check design/phase15/serve.cjs
& '.tools/pw-ui.ps1' -s=phase15 run-code --filename=design/phase15/verify.browser.js
& '.tools/pw-ui.ps1' -s=phase15 run-code --filename=design/phase15/verify-extra.browser.js
```

- Syntax JS/server đạt. Browser chính **66/66 kiểm đạt**: 3 hướng × 4 màn × 3 kích thước không tràn ngang trang, motion off/reduced-motion/global flag, lọc rỗng/reset 6 dòng giả, modal/Escape/save toast giả, tab bằng bàn phím, login giả, fallback khi không có startViewTransition, chỉ GET cùng origin, không fetch/XHR/API, không Console warning/error/pageerror.
- 36 screenshot full-page ở `.tmp/phase15/{a|b|c}-{login|dashboard|assets|tickets}-{1366|768|390}.png`. Đã mở xem mẫu desktop/mobile cả ba hướng và xác nhận lại ảnh assets mobile sau sửa. Không tuyên bố đã soi riêng từng pixel của 36 ảnh.
- Lượt đầu phát hiện 6 trường hợp assets tràn ngang ở 768/390. Header ẩn truy cập nằm ngoài containing block; thêm `position:relative` ở scroll container giữ nội dung trong vùng cuộn. Bảng vẫn cuộn ngang cục bộ, không giấu cột nghiệp vụ.
- Review độc lập phát hiện ripple tab thiếu containing block/clipping và bị selector badge áp style. Đã định vị/clip tab, thu hẹp selector badge. Bài bổ sung xác nhận ripple thật xuất hiện bên trong host `position:relative; overflow:hidden` của A/B/C.
- Bài bổ sung đầu bị ảnh hưởng override API/global motion của bài trước; chạy lại trên page mới để loại override. Kết quả cuối: chuyển document C→B giữ màn ticket, API native hiện hữu. Chưa đo riêng tiến trình cross-document animation ở Safari/Firefox.

Log thật: `.tmp/phase15/verify.log` (lượt đầu), `verify-final.log` (66/66), `extra.log` (override), `extra-final.log` (trang độc lập). Không sửa selector hoặc assertion bài test cũ; các test mới chỉ dành cho preview, không thay auth/CSRF/version/payload E2E.

## Tương phản và hiệu năng

Tính WCAG từ computed CSS tokens: 11 cặp/hướng, gồm chữ chính/phụ trên nền/surface/raised/chrome, chữ nút, accent và success/warning/danger badge. Tổng 33 cặp đều ≥4.5:1; nhỏ nhất **5.255:1** ở B muted/raised. Đây là kiểm cặp màu, chưa phải audit pixel compositing mọi gradient/glass, mọi trạng thái disabled hoặc chứng nhận WCAG toàn bộ ứng dụng. Placeholder kế thừa muted; vùng kính A có nền gần đục để giữ độ đọc.

CPU throttle thật bằng CDP `Emulation.setCPUThrottlingRate` rate 4, sau đó trả rate 1:

| Hướng | Bấm chuyển login → dashboard tới DOM màn mới |
|---|---:|
| A |183 ms|
| B |167 ms|
| C |164 ms|

Mỗi hướng một mẫu, gồm độ trễ automation; không phải p95, FPS hoặc thời điểm kết thúc animation. Chưa mô phỏng GPU/RAM yếu. Kính/backdrop-filter của A vẫn là rủi ro trên thiết bị yếu; có nút Giảm tải bỏ blur. CPU 4× không chứng minh blur mượt trên GPU yếu.

## Impeccable và giới hạn

Đã chạy detector thủ công `impeccable.cmd detect --json design/phase15`, log `.tmp/phase15/detector.json`: 51 undersized-ui-text, 33 tiny-text, 2 thin-border/wide-shadow, 4 overused-font, 1 cramped-padding, 1 flat-type-hierarchy. Có đếm lặp template/ba entry. Detector còn cảnh báo đường dẫn CSS tương đối của template nguồn không resolve (entry A/B/C thật resolve đúng qua browser). Không coi detector là PASS sạch.

Giữ Inter hiện có, kính A và viền HUD C theo brief; chữ metadata 10–12px là hạn chế cần cân nhắc khi chốt hướng. Chưa kiểm screen reader, Firefox/Safari, Windows forced-colors hoặc mọi accessible name bằng accessibility engine. Prototype native select không chứng minh Tom Select thực; chart CSS không thay ECharts; không nối Swiper trong prototype này. Không chạy test nghiệp vụ cần session/DB.

## Cách mở và rủi ro tích hợp

- A: http://127.0.0.1:18770/a/index.html
- B: http://127.0.0.1:18770/b/index.html
- C: http://127.0.0.1:18770/c/index.html

Lệnh mở lại server xem `design/phase15/README.md`. Server hiện chỉ phục vụ preview; không phục vụ source root. Theme production mặc định chưa bật, chưa có code integration. Khi chọn hướng phải kiểm lại specificity/Command–Focus, CSP thật, lifecycle Tom Select/Bootstrap modal, chart resize, selector và payload. Checklist/ma trận test chi tiết ở REDESIGN_AUDIT và REDESIGN_PLAN. Không xem kết quả MOCK là nghiệm thu host hoặc quyền ứng dụng.
