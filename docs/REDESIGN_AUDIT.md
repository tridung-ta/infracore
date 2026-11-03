# Phase 15 — Khảo sát lớp giao diện

Cập nhật03/11/2026: phần bên dưới là snapshot khảo sát trước BUILD. User sau đó chọn A và yêu cầu triển khai; lớp FE opt-in đã được viết và kiểm bằng fixture, xem PHASE15_BUILD_VERIFY.md. Không hiểu câu “chưa sửa runtime” trong snapshot là trạng thái hiện tại.

Ngày 02/11/2026. Mốc được user chọn: tag `backup/pre-phase15-20261102`, commit `31f89e1`; nhánh `feature/ita-redesign`. Tag là checkpoint source, không phải nghiệm thu host/DB. Các thay đổi chưa commit có trước Phase15 được giữ nguyên, không gom vào phase này.

**Phạm vi hiện tại chỉ đọc source và dựng preview tĩnh.** Không sửa runtime, PHP/DB/API/server/.htaccess, không chạy SQL, không thay assertion bảo mật. Source thực tế là căn cứ, không đồng nhất nhãn phase trong lịch sử với nghiệm thu.

## 1. Bản đồ màn hình

Các đường dẫn partial bên dưới nằm trong `templates/admin/ita/partials/`; CSS/JS nằm dưới `assets/ita/`.

| Màn | Template | CSS chính | JS và motion liên quan |
|---|---|---|---|
| Khung điều hướng | layout.tpl.html; sidebar, topbar, icons | ita-shell, ita-refinements, ita-focus, ita-icons, ita-experience | ita-shell, ita-permissions; motion/ita-core, ita-experience |
| Đăng nhập | login.tpl.html; login-features | ita-login, ita-swiper, ita-motion, ita-experience | ita-login, ita-appearance, ita-swiper; motion/ita-login |
| Tổng quan live | dashboard | ita-dashboard; ita-shell, ita-experience | ita-dashboard; ECharts6.1.0; motion/ita-overview |
| Tổng quan MOCK và danh mục | overview | ita-shell, ita-experience | ita-shell; các route dữ liệu mock tách với live |
| Tài sản và danh mục | overview, asseteditor, dialogs | ita-shell, ita-refinements, ita-tom-select | ita-assets, ita-tom-select; motion/ita-assets, ita-asset-detail |
| Import/Export | import | ita-import-refine, ita-shell | ita-import, ita-import-live, ita-form-guidance |
| Phân bổ/thu hồi | assignments | ita-refinements, ita-shell, ita-tom-select | ita-assignments, ita-assignments-live, ita-tom-select |
| Giấy phép | licenses | ita-licenses, ita-shell | ita-licenses; encryption/reveal vẫn ở BE, không thay |
| Bảo trì/ticket | tickets | ita-tickets, ita-motion, ita-refinements | ita-tickets; motion/ita-tickets |
| Vòng đời | lifecycle | ita-lifecycle | ita-lifecycle; motion/ita-lifecycle, ita-scroll |
| Dự báo/ngân sách | forecast | ita-forecast | ita-forecast; motion/ita-forecast, ita-scroll |
| Tài khoản/phân quyền | access | ita-admin-refine, ita-refinements | ita-admin, ita-permissions, ita-form-guidance |
| Nhật ký | audit | ita-shell, ita-refinements | ita-audit, ita-audit-view |
| Cảnh báo, báo cáo | dashboard; overview ở MOCK | ita-dashboard, ita-shell | ita-dashboard, ita-notifications; motion/ita-alerts |
| Hạ tầng mạng2D/3D | network | ita-network | ita-network, ita-network-live, ita-network-motion, ita-network-3d; Three0.180.0 |
| Hướng dẫn nhanh | quick-guide | ita-swiper | Bootstrap5.3.8 bundle, Swiper11.2.10, ita-swiper |
| Lỗi trang/lỗi tải | error.tpl.html; errors | ita-error-page, ita-errors | ita-errors, dispatcher hiện có (chỉ đọc) |
| Biên bản PDF | handoverpdf.tpl.html | kiểu in riêng trong template/renderer | ita-handoverpdf/rendererPHP, ngoài phạm vi sửa FE hiện tại |

Tên trong bảng CSS/JS bỏ đuôi `.css`/`.js` để dễ đọc; không phải đề xuất thêm file. Inventory chi tiết ở phụ lục tự sinh cuối tài liệu.

## 2. Thành phần dùng chung và contract cần giữ

| Thành phần | Vị trí/source | Ràng buộc khi dựng lại |
|---|---|---|
| Nút primary/secondary/icon | ita-shell.css, ita-experience.css; nhiều partial | button type, disabled, accessible name, trạng thái đang lưu và chống gửi lặp |
| Input/textarea/validation | ita-form-guidance.js, ita-assets.js, ita-admin.js | label/for, name/value, required, maxlength, native validation/reset; không thay contract server |
| Select thường/Tom Select | ita-tom-select.js/.css, vendor2.4.3 | >8option thật; destroy trước render lại; đồng bộ select gốc và FormData; không áp ticket device picker/server search hoặc mạng |
| Thẻ/KPI | overview, dashboard, lifecycle, forecast | số liệu thật từ response, không counter giả, preserve chữ số/thứ tự đọc |
| Bảng/phân trang | overview/access/audit/dashboard và các bảng màn | wrapper cuộn ngang; total/page server; không animate từng dòng hoặc đổi payload phân trang |
| Badge trạng thái | ita-shell.css, ita-tickets.css, ita-licenses.css | giữ nghĩa trạng thái, có chữ không chỉ màu; label nghiệp vụ không tự đổi |
| Dialog native | dialogs, asseteditor, ticket/license dialogs | focus trap, Escape, trả focus, khóa close khi đang ghi, confirmation trước write |
| Modal Bootstrap | quick-guide | shown→init/update/keyboard; hide→keyboardoff; hidden→destroy |
| Toast/feedback | #toast; .admin-message; ita-components.autoDismiss | thành công4giây hiện có, lỗi không tự ẩn; role status/alert; nội dung textContent |
| Sidebar/topbar | sidebar/topbar, ita-shell.js | aria-current/expanded, menu mobile/backdrop/inert, UI theo quyền không thay quyền server |
| Tab | asset history, import, ticket, network | role tablist/tab/tabpanel, aria-selected/controls, thứ tự bàn phím |
| Skeleton/loading/empty/error | overview/errors, các controller JS | không làm tưởng dữ liệu cũ là mới; lỗi giữ HTTP status; retry không lặp POST |
| ECharts | ita-dashboard.js + vendor6.1.0 | dispose/resize/recolor, dữ liệu và table cùng response; không bọc Swiper |
| Swiper | chỉ login và quick-guide | đúng2vị trí đã duyệt, customBIarrows, không mặc định class iconfont; pausehover/focus/stop/reduced |

## 3. Motion và các điểm cần lưu ý

- `motion/ita-core.js`: `ItaMotion.enabled()` kết hợp `UI_MOTION_ENABLED !== false`, preference `localStorage['ita.motion']`, reduced-motion và tab visibility. `play/animate/cancel/register` giữ các WAAPI hữu hạn; observer/rAF phục vụ render thực. Không phải engine chuyển trang hay routing.
- Command/Focus hiện dùng chung preference: motion on chọn Command tối, off chọn Focus sáng. Không được vô tình đảo quan hệ này khi thêm theme mới; theme và motion mới cần kế hoạch rõ, mặc định không bật vào runtime hiện tại.
- `ita:view` được shell phát sau đổi view; state/live render còn bất đồng bộ. Hook vào KPI MOCK thay vì `#dash-output` live đã từng bỏ sót motion. Theme mới cần kiểm đúng live root ở từng màn.
- `motion/ita-experience.js`: view340ms, KPI/chartcontainer300ms, dialog240ms, feedback220ms, buttonripple420ms, sơ đồlogin480ms; dùng chung cancellation, không thêm vòng lặp nền. Lớp này và các module cũ có thể cùng animate container cha/con; cần tránh double-animation khi tích hợp mới.
- `ita-scroll.js`: IntersectionObserver + rAF, revealmộtlần, hiện chỉ gắn summary lifecycle/forecast. Nội dung mặc định đọc được. Màn mạng có engine riêng, không thay bằng motion chung.
- `ita-network-motion.js`/3D có lifecycle riêng và điều khiển giảm tải; benchmark UI không chứng minh GPU/ThreeJS trên thiết bị yếu.
- Chưa có `document.startViewTransition` trong runtime đang dùng. Không sửa shell thật trong giai đoạn khảo sát.

## 4. Hard-code, cascade và CSP

- Màu chủ yếu tập trung ở ita-tokens.css; biến `--bs-*` ánh xạ từ ITA. Cần giữ alias các token cũ khi dần thay theme. Các literal còn lại trong SVG/preview/vendor hoặc fallbackJS phải phân loại, không replace tự động.
- Kích thước/font/radius/gap được ghi trực tiếp trong nhiều sheet; runtime minifiedmột dòng làm review và dò cascade khó. Focus, ticket ID selectors và stylesheet nạp sau có thể ghi đè control/KPI dù sheet mới đã nạp cuối.
- Thời lượng không chỉ là motion: còn toast4giây, debounce, timeoutAPI15giây. Không gom các số đó vào tokenanimation chung.
- CSP HTML được khai báo tại `modules/admin/ita.module.php`, có script/font self và style self unsafe-inline. Prototype dùng JS/CSS ngoài, font cục bộ có sẵn; không cần thay CSP hoặc mở đuôiảnh. A dùng glassCSS với nền đủ đục, không dùng datafont/CDN.
- `backdrop-filter` có thể tăng GPU/compositing; directionA có nút Giảm tải và fallback nền đặc. CPU4x là một phép đo máy local, không đại diện GPU thấp cấp.

## 5. Ảnh hưởng kiểm thử và trạng thái phase

Các file browser trong phụ lục là bản đồ ảnh hưởng, **chưa sửa file nào**. Những selector ID như asset-editor, asset-rows, ticket-technician, user-rows, quick-guide-slides và các data-view/role/name là contract đang được test. Nếu đổi DOM phải ghi ledger selector trước/sau và giữ nguyên assertion quyền/403, CSRF, version409, payload/receipt/import/export. `ita_phase02_browser`/localUAT cần DB/fixture riêng, không chạy trongPhase15.

Preview nằm ở `design/phase15/`, không thuộc prefix runtime của builder. Không inject CSS/JS vào template thật và không bật theme mới ở host. Không đóng gói/upload/push/deploy. Những phát hiện secret/nềnlegacy trong công việc Git trước đó không thuộc phạm vi sửa Phase15 này.

## Phụ lục A — Ánh xạ token hiện có (tự đọc source)

| Token | Command | Focus (hoặc kế thừa) |
|---|---|---|
| `--ita-accent` | `#00d4ff` | `#005f89` |
| `--ita-accent-soft` | `#102e40` | `#e2eff7` |
| `--ita-bg` | `#081425` | `#f1f4f8` |
| `--ita-border` | `#263b55` | `#c5d0dd` |
| `--ita-chrome` | `#0a1626` | `#ffffff` |
| `--ita-control-hover` | `#1c3452` | `#dce7f1` |
| `--ita-danger` | `#ff5c6c` | `#b12c43` |
| `--ita-danger-soft` | `#382331` | `#fce7eb` |
| `--ita-device-blue` | `#79b8ff` | `#326db4` |
| `--ita-device-lime` | `#b5db74` | `#547c1d` |
| `--ita-device-orange` | `#ffa477` | `#b85e17` |
| `--ita-device-pink` | `#f597c4` | `#b94482` |
| `--ita-device-violet` | `#b9a0ff` | `#7854b7` |
| `--ita-elevation` | `0 18px 46px #020b184d` | `0 18px 46px #192d4526` |
| `--ita-feedback-success` | `#153d35` | `#e3f3eb` |
| `--ita-focus-row` | `#f6f8fb` | `#f6f8fb` |
| `--ita-focus-shadow` | `0 2px 10px #020b1814` | `0 2px 12px #192d4510` |
| `--ita-grid` | `#152a41` | `#d7e1eb` |
| `--ita-heading-surface` | `#132740` | `#e8eef5` |
| `--ita-on-accent` | `#041721` | `#ffffff` |
| `--ita-outline` | `#5a7592` | `#71869c` |
| `--ita-scrim` | `#020b18cc` | `#192d4566` |
| `--ita-success` | `#24d6a6` | `#146e50` |
| `--ita-success-soft` | `#10372f` | `#e3f3eb` |
| `--ita-surface` | `#0e1f36` | `#ffffff` |
| `--ita-surface-2` | `#16294a` | `#e8eef5` |
| `--ita-table-heading` | `#13243a` | `#e8eef5` |
| `--ita-text` | `#e6eef8` | `#192d45` |
| `--ita-text-muted` | `#9eb0c8` | `#50657d` |
| `--ita-ticket-shadow` | `0 12px 32px #020b1866` | `0 12px 32px #192d4520` |
| `--ita-transparent` | `transparent` | `transparent` |
| `--ita-warning` | `#ffb547` | `#855000` |
| `--ita-warning-soft` | `#352c1d` | `#fff0d2` |

## Phụ lục B — Inventory và literal cần phân loại

Quét candidate tĩnh, không thực thi file. Số màu có thể gồm SVG/selector trùng mẫu hex; số thời lượng không phải tất cả đều là animation. Vendor không quét/không sửa. Tokenfile được giữ trong inventory để phân biệt nguồn màu hợp lệ.

| File | Dòng | Hex candidate | Literal px | Timing candidate |
|---|---:|---:|---:|---:|
| `assets/ita/css/ita-admin-refine.css` | 28 | 0 | 59 | 0 |
| `assets/ita/css/ita-dashboard-preview.css` | 5 | 0 | 118 | 0 |
| `assets/ita/css/ita-dashboard.css` | 3 | 0 | 31 | 0 |
| `assets/ita/css/ita-error-page.css` | 1 | 0 | 20 | 0 |
| `assets/ita/css/ita-errors.css` | 1 | 0 | 21 | 0 |
| `assets/ita/css/ita-experience.css` | 110 | 0 | 195 | 2 |
| `assets/ita/css/ita-focus.css` | 19 | 0 | 10 | 0 |
| `assets/ita/css/ita-forecast.css` | 1 | 0 | 29 | 0 |
| `assets/ita/css/ita-icons.css` | 5 | 0 | 4 | 0 |
| `assets/ita/css/ita-import-refine.css` | 9 | 0 | 34 | 0 |
| `assets/ita/css/ita-licenses.css` | 21 | 0 | 3 | 0 |
| `assets/ita/css/ita-lifecycle.css` | 102 | 0 | 153 | 0 |
| `assets/ita/css/ita-login.css` | 30 | 0 | 63 | 0 |
| `assets/ita/css/ita-motion.css` | 13 | 0 | 9 | 3 |
| `assets/ita/css/ita-network.css` | 7 | 0 | 41 | 0 |
| `assets/ita/css/ita-refinements.css` | 50 | 0 | 72 | 0 |
| `assets/ita/css/ita-reports-preview.css` | 3 | 0 | 34 | 0 |
| `assets/ita/css/ita-shell.css` | 68 | 0 | 551 | 0 |
| `assets/ita/css/ita-swiper.css` | 23 | 0 | 31 | 1 |
| `assets/ita/css/ita-tickets.css` | 156 | 0 | 219 | 0 |
| `assets/ita/css/ita-tokens.css` | 33 | 64 | 12 | 0 |
| `assets/ita/css/ita-tom-select.css` | 13 | 0 | 1 | 0 |
| `assets/ita/js/ita-admin.js` | 227 | 0 | 0 | 0 |
| `assets/ita/js/ita-appearance.js` | 6 | 0 | 0 | 0 |
| `assets/ita/js/ita-assets.js` | 191 | 0 | 0 | 0 |
| `assets/ita/js/ita-assignments-live.js` | 115 | 0 | 0 | 0 |
| `assets/ita/js/ita-assignments.js` | 54 | 0 | 0 | 0 |
| `assets/ita/js/ita-audit-view.js` | 24 | 0 | 0 | 0 |
| `assets/ita/js/ita-audit.js` | 51 | 0 | 0 | 0 |
| `assets/ita/js/ita-components.js` | 30 | 0 | 0 | 0 |
| `assets/ita/js/ita-dashboard-preview.js` | 100 | 0 | 0 | 0 |
| `assets/ita/js/ita-dashboard.js` | 273 | 0 | 0 | 0 |
| `assets/ita/js/ita-errors.js` | 32 | 0 | 0 | 0 |
| `assets/ita/js/ita-forecast.js` | 76 | 0 | 0 | 0 |
| `assets/ita/js/ita-form-guidance.js` | 72 | 0 | 0 | 0 |
| `assets/ita/js/ita-import-live.js` | 108 | 0 | 0 | 0 |
| `assets/ita/js/ita-import.js` | 56 | 0 | 0 | 0 |
| `assets/ita/js/ita-licenses.js` | 101 | 0 | 0 | 0 |
| `assets/ita/js/ita-lifecycle.js` | 133 | 0 | 0 | 0 |
| `assets/ita/js/ita-login.js` | 14 | 0 | 0 | 0 |
| `assets/ita/js/ita-network-3d.js` | 25 | 0 | 0 | 0 |
| `assets/ita/js/ita-network-live.js` | 104 | 0 | 0 | 0 |
| `assets/ita/js/ita-network-motion.js` | 21 | 0 | 0 | 2 |
| `assets/ita/js/ita-network-scene.js` | 97 | 0 | 0 | 0 |
| `assets/ita/js/ita-network.js` | 55 | 0 | 0 | 0 |
| `assets/ita/js/ita-notifications.js` | 26 | 0 | 0 | 0 |
| `assets/ita/js/ita-permissions-preview.js` | 14 | 0 | 0 | 0 |
| `assets/ita/js/ita-permissions.js` | 52 | 0 | 0 | 0 |
| `assets/ita/js/ita-reports-preview.js` | 69 | 0 | 0 | 0 |
| `assets/ita/js/ita-shell.js` | 260 | 0 | 0 | 0 |
| `assets/ita/js/ita-swiper.js` | 54 | 0 | 0 | 2 |
| `assets/ita/js/ita-tickets.js` | 198 | 0 | 0 | 0 |
| `assets/ita/js/ita-tom-select.js` | 45 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-alerts.js` | 5 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-asset-detail.js` | 1 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-assets.js` | 1 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-core.js` | 54 | 0 | 0 | 1 |
| `assets/ita/js/motion/ita-experience.js` | 71 | 0 | 0 | 7 |
| `assets/ita/js/motion/ita-forecast.js` | 2 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-lifecycle.js` | 1 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-login.js` | 1 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-overview.js` | 8 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-scroll.js` | 27 | 0 | 0 | 0 |
| `assets/ita/js/motion/ita-tickets.js` | 5 | 0 | 0 | 0 |
| `templates/admin/ita/error.tpl.html` | 5 | 0 | 0 | 0 |
| `templates/admin/ita/handoverpdf.tpl.html` | 13 | 0 | 0 | 0 |
| `templates/admin/ita/layout.tpl.html` | 99 | 0 | 0 | 0 |
| `templates/admin/ita/login.tpl.html` | 41 | 0 | 0 | 0 |
| `templates/admin/ita/partials/access.tpl.html` | 52 | 4 | 0 | 0 |
| `templates/admin/ita/partials/asseteditor.tpl.html` | 20 | 0 | 0 | 0 |
| `templates/admin/ita/partials/assignments.tpl.html` | 35 | 0 | 0 | 0 |
| `templates/admin/ita/partials/audit.tpl.html` | 14 | 0 | 0 | 0 |
| `templates/admin/ita/partials/dashboard.tpl.html` | 9 | 0 | 0 | 0 |
| `templates/admin/ita/partials/dialogs.tpl.html` | 2 | 0 | 0 | 0 |
| `templates/admin/ita/partials/errors.tpl.html` | 4 | 0 | 0 | 0 |
| `templates/admin/ita/partials/forecast.tpl.html` | 17 | 6 | 0 | 0 |
| `templates/admin/ita/partials/icons.tpl.html` | 23 | 0 | 0 | 0 |
| `templates/admin/ita/partials/import.tpl.html` | 26 | 0 | 0 | 0 |
| `templates/admin/ita/partials/licenses.tpl.html` | 34 | 0 | 0 | 0 |
| `templates/admin/ita/partials/lifecycle.tpl.html` | 19 | 7 | 0 | 0 |
| `templates/admin/ita/partials/login-features.tpl.html` | 8 | 0 | 0 | 0 |
| `templates/admin/ita/partials/network.tpl.html` | 32 | 0 | 0 | 0 |
| `templates/admin/ita/partials/overview.tpl.html` | 20 | 0 | 0 | 0 |
| `templates/admin/ita/partials/quick-guide.tpl.html` | 11 | 0 | 0 | 0 |
| `templates/admin/ita/partials/sidebar.tpl.html` | 23 | 0 | 0 | 0 |
| `templates/admin/ita/partials/tickets.tpl.html` | 28 | 5 | 0 | 0 |
| `templates/admin/ita/partials/topbar.tpl.html` | 4 | 0 | 0 | 0 |

## Phụ lục C — Browser test có thể bị ảnh hưởng bởi DOM

Danh sách tất cả harness browser JS hiện có được phát hiện từ tham số `page`; không phải kết quả chạy test ở Phase15. File preview/mock cũng được liệt kê vì có selector phụ thuộc. Chưa sửa bất kỳ file test cũ nào.

| Test | Rủi ro selector/luồng |
|---|---|
| `tests/ita_access_feedback.js` | role/tên truy cập, DOM locator, native select, payload (giữ assertion) |
| `tests/ita_access_race_browser.js` | role/tên truy cập, DOM locator |
| `tests/ita_access_remove_browser.js` | role/tên truy cập, DOM locator, CSRF (giữ assertion), version (giữ assertion) |
| `tests/ita_account_feedback_browser.js` | role/tên truy cập, DOM locator |
| `tests/ita_admin_readability_browser.js` | DOM locator, native select |
| `tests/ita_alert_session_browser.js` | DOM locator, native select, version (giữ assertion) |
| `tests/ita_asset_feedback_browser.js` | role/tên truy cập, DOM locator, version (giữ assertion), payload (giữ assertion) |
| `tests/ita_audit_formatter_browser.js` | navigation/JS state |
| `tests/ita_experience_browser.js` | DOM locator |
| `tests/ita_local_concurrency_browser.js` | DOM locator, CSRF (giữ assertion), version (giữ assertion) |
| `tests/ita_manual_review_browser.js` | role/tên truy cập, DOM locator, native select |
| `tests/ita_motion_login_focus_browser.js` | DOM locator |
| `tests/ita_permission_layout_browser.js` | role/tên truy cập, DOM locator |
| `tests/ita_phase02_browser.js` | role/tên truy cập, DOM locator, CSRF (giữ assertion) |
| `tests/ita_phase03_browser.js` | role/tên truy cập, DOM locator, native select, version (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase04_browser.js` | DOM locator, native select, CSRF (giữ assertion) |
| `tests/ita_phase04_preview.js` | role/tên truy cập, DOM locator, native select |
| `tests/ita_phase05_browser.js` | DOM locator, native select, CSRF (giữ assertion), version (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase05_pdf_browser.js` | role/tên truy cập, DOM locator, native select, version (giữ assertion) |
| `tests/ita_phase05_preview.js` | role/tên truy cập, DOM locator, native select |
| `tests/ita_phase06_browser.js` | DOM locator, CSRF (giữ assertion), version (giữ assertion) |
| `tests/ita_phase07_browser.js` | DOM locator, CSRF (giữ assertion), version (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase08_browser.js` | DOM locator, native select |
| `tests/ita_phase09_browser.js` | DOM locator, native select, CSRF (giữ assertion), version (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase10_alerts_browser.js` | DOM locator, native select |
| `tests/ita_phase10_browser.js` | DOM locator, native select, CSRF (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase10_dashboard_browser.js` | DOM locator |
| `tests/ita_phase10_preview_browser.js` | DOM locator, native select, version (giữ assertion) |
| `tests/ita_phase10_report_browser.js` | DOM locator, CSRF (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase10_reports_browser.js` | DOM locator, native select |
| `tests/ita_phase11_admin_browser.js` | DOM locator |
| `tests/ita_phase11_asset_history_browser.js` | DOM locator, version (giữ assertion) |
| `tests/ita_phase11_category_pagination_browser.js` | role/tên truy cập, DOM locator, CSRF (giữ assertion), version (giữ assertion) |
| `tests/ita_phase11_dashboard_tables_browser.js` | DOM locator |
| `tests/ita_phase11_error_page_browser.js` | DOM locator |
| `tests/ita_phase11_errors_browser.js` | DOM locator |
| `tests/ita_phase11_forecast_rows_browser.js` | DOM locator, native select, version (giữ assertion) |
| `tests/ita_phase11_lifecycle_groups_browser.js` | DOM locator |
| `tests/ita_phase11_responsive_browser.js` | DOM locator |
| `tests/ita_phase11_ticket_statistics_browser.js` | DOM locator |
| `tests/ita_phase12_login_motion_browser.js` | DOM locator |
| `tests/ita_phase12_motion_browser.js` | DOM locator |
| `tests/ita_phase12_screens_browser.js` | DOM locator |
| `tests/ita_phase13_3d_browser.js` | DOM locator, native select |
| `tests/ita_phase13_flow_browser.js` | DOM locator |
| `tests/ita_phase13_fullscreen_browser.js` | DOM locator, native select |
| `tests/ita_phase13_live_browser.js` | role/tên truy cập, DOM locator, native select, CSRF (giữ assertion), version (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase13_network_browser.js` | DOM locator, native select |
| `tests/ita_phase13_orbit_browser.js` | DOM locator |
| `tests/ita_phase13_pointer_browser.js` | DOM locator |
| `tests/ita_phase14_approved_copy_browser.js` | role/tên truy cập, DOM locator |
| `tests/ita_phase14_browser.js` | role/tên truy cập, DOM locator, version (giữ assertion), payload (giữ assertion) |
| `tests/ita_phase14_user_create_browser.js` | role/tên truy cập, DOM locator, CSRF (giữ assertion) |
| `tests/ita_theme_contrast_browser.js` | DOM locator |
| `tests/ita_theme_login_browser.js` | DOM locator, CSRF (giữ assertion) |
| `tests/ita_ui_icons_browser.js` | DOM locator, CSRF (giữ assertion) |
| `tests/ita_ui_manual_preview_browser.js` | DOM locator |
| `tests/ita_ui_refine_20261030_browser.js` | DOM locator, native select |
| `tests/ita_ui_refinements_browser.js` | DOM locator |
| `tests/ita_ui_scroll_browser.js` | DOM locator |
| `tests/ita_ui_swiper_browser.js` | DOM locator, CSRF (giữ assertion) |
| `tests/ita_ui_tom_browser.js` | DOM locator, CSRF (giữ assertion), version (giữ assertion), payload (giữ assertion) |
| `tests/ita_ui_tom_filters_browser.js` | DOM locator |
| `tests/ita_user_filters_browser.js` | DOM locator, native select |
| `tests/ita_user_profile_browser.js` | role/tên truy cập, DOM locator |
