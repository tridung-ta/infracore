# Phase 15 A — triển khai theo màn

## 03/11/2026 — Focus Galaxy sáng (quyết định mới nhất)

User yêu cầu Focus sáng theo ảnh và duyệt riêng nền chuyển động nhẹ, reduced-motion vẫn tắt. Command giữ nguyên. Đã triển khai và kiểm: galaxy23, dashboard9, Tom22, contrast12, motion23, matrix49/39ảnh và Swiper37 đạt. Chi tiết/các lệnh/giới hạn/ledger ở PHASE15_FOCUS_GALAXY_VERIFY.md. Ngoại lệ chỉ cho hai lớp nền CSS; không áp kỳ vọng “Focus không có bất kỳ animation nào” của bản trước cho bản này. Không thêm nút, không thay quyền/CSRF/version/payload hoặc DB/host.

## 03/11/2026 — Chốt A làm giao diện chính, chỉ giữ Command/Focus

User yêu cầu bỏ đúng hai nút Giao diện A/Kính mờ. Đã bỏ markup và handler/preference tương ứng; A khai báo trực tiếp trên HTML layout/login/error, áp dụng cả trước JS. Bỏ đọc ita.redesign/ita.redesign.low nên trạng thái off/low cũ không làm giao diện sai. Không tự luân phiên theme; Command/Focus/ItaMotion giữ nguyên logic hiện có. Cache key JS/base CSS/login CSS a4.

Smarty render shell/login đạt; node --check ita-redesign.js đạt. Bài ita_redesign_browser.js cập nhật contract trình bày (không assertion bảo mật): **25/25 đạt**, A mặc định dù preference cũ off/low, không còn nút phụ, chỉ một Command/Focus ở shell/login, chuyển qua lại hai chế độ, bounds1366/768/390 và reduced-motion. Transition **8/8**, Swiper/login/guide **37/37** chạy lại đạt, giữ CSRF/keyboard/focus/lifecycle/CSP checks. Review độc lập không finding chặn. Chưa DB/Apache/host mới. Các đoạn default-off/rollback bằng nút bên dưới là lịch sử trước quyết định này, không phải hướng dẫn hiện hành.

## Tổng kiểm BUILD — 03/11/2026

**Lớp FE A đã có source cho các màn đã liệt kê; mặc định tắt. Chưa đóng phase theo nghiệm thu Apache/DB/host.** Mỗi màn một commit trên feature/ita-redesign; không merge/push/ZIP/upload/deploy. Không sửa PHP/SQL/API/server/.htaccess trong các commit Phase15. Các thay đổi cũ ngoài phạm vi vẫn giữ nguyên.

Lệnh tổng kiểm thực:

```powershell
& '.tools/pw-ui.ps1' -s=redesign run-code --filename=tests/ita_redesign_final_browser.js
& '.tools/pw-ui.ps1' -s=redesign run-code --filename=tests/ita_redesign_confirmation_browser.js
& '.tools/pw-ui.ps1' -s=redesign run-code --filename=tests/ita_redesign_transition_browser.js
& '.tools/pw-ui.ps1' -s=redesign run-code --filename=tests/ita_redesign_browser.js
& '.tools/pw-ui.ps1' -s=redesign run-code --filename=tests/ita_experience_browser.js
```

- Matrix **98/98 đạt**, gồm 13view × Command/Focus ×1366/768/390 không tràn ngang trang,16 cặp màu ≥4.5, reduced-motion, không POST/request ngoài origin hoặc lỗi Console/page. 78 ảnh viewport tại `.tmp/phase15-build/final`. Không phải 78 ảnh đã soi từng pixel: đã xem nhóm ảnh đại diện desktop/mobile và mẫu riêng của các suite từng màn.
- Tương phản computed token nhỏ nhất **5.255:1** (Focus muted/surface2). Chưa audit compositing mọi gradient/glass/disabled hoặc screen reader; không coi là chứng nhận WCAG toàn ứng dụng.
- CPU4× thật qua CDP: click tới hết transition **523ms**, 30 mẫu rAF ở cửa sổ sau chuyển màn median7ms/p95≈8.37ms/max≈13.8ms. Một mẫu trên Chrome156.0.8078.80, không phải FPS ứng dụng/p95 nhiều lượt hoặc đại diện GPU yếu; không ngoại suy sang Three.js.
- Lượt xem ảnh phát hiện nhãn chuông bị ép quá nhiều dòng trong header mobile. Đã giữ text trong cây truy cập bằng clip1px và sửa flex layout. **12/12 kiểm xác nhận đạt**,9ảnh `confirm-*` sau thu gọn toolbar của fixture (không thay UI production). Snapshot98/78 thuộc trước chỉnh header;12/9 là lượt xác nhận sau chỉnh.
- Impeccable detector đầu có5 cảnh báo thick accent border. Đã bỏ các viền trang trí này theo một batch sửa; detector xác nhận **[]** trên8stylesheet A. Đây là detector cơ học, không thay review accessibility/UX.
- Transition bổ sung guard key giấy phép hiện và nguồn/đích mạng; storage tắt A cũng skip. **8/8 đạt** gồm key/modal, rapid navigation, motion off giữa transition, reduced và thiếu API. Không MPA auth.
- Theme default-off/rollback **19/19** sau cache key cuối; suite motion cũ nguyên bản **23/23** vẫn đạt. Review source độc lập hai lượt không còn finding chặn commit; reviewer không chạy browser riêng. JS syntax và Smarty render shell/login/error đạt.

### Giới hạn còn lại

Chưa Firefox/Safari, background tab thật ở mọi browser, GPU yếu, screen reader, forced-colors hoặc session/role/CSRF/version trên server thật. Browser nghiệp vụ dùng API/RAM mock nên không chứng minh backend/DB. Chưa kiểm tài nguyên Phase15 mới trên Apache/host; kết quả Apache Phase14 cũ không tự bao phủ file mới. Print/PDF/template biên bản không đổi. Các giá trị ngân sách dài có thể xuống dòng ở summary; bảng giữ tiền chính xác, cần user UAT mức độ đọc.

Cảnh báo uncertain của tài khoản hiện chỉ ở Set trong memory: rời view/quay lại giữ được, hard reload không giữ. Lượt test đầu đã tái hiện giới hạn này và được ghi riêng; không thay sản phẩm hoặc xóa assertion để che. Test mới chỉ kiểm same-shell navigation đúng contract có thật. Đây là rủi ro hiện hữu cần xử lý ở nhiệm vụ riêng nếu user yêu cầu.

### Mở bản local để xem

- Shell các màn với dữ liệu giả/RAM: `http://127.0.0.1:18767/#overview` — mở sidebar, bấm **Giao diện A: Tắt** để bật A. Nếu đang Focus, nút hiệu ứng chọn Command để xem navy/kính. Toolbar LOCAL MOCK chỉ là helper phát triển.
- Login Smarty với guard không gửi tài khoản: `http://127.0.0.1:18768/assets/ita/mock/login-preview.html` — cùng nút Giao diện A. Không nhập credential thật.
- Hai server chỉ loopback, helper `.tmp/phase14-preview18767.cjs` và `.tmp/serve-ui.cjs`, mọi output trên D. Browser QA dùng profile riêng trên D. Preview có thể cần khởi động lại helper khi máy reboot; không phải dependency deploy.

Theme off là hoàn tác FE ngay trong UI. Tag `backup/pre-phase15-20261102` là mốc source tracked, không thay backup config/uploads/vendor untracked hoặc DB. Chưa tạo gói rollback hoặc runtime F11.5; manifest17file delta của Phase15 chỉ phục vụ review, không upload độc lập.

## 03/11/2026 — Trang lỗi A

Template error chỉ thêm JS preference/CSS ngoài; giữ status/title/message/reference escape và links hiện có. CSS error riêng opt-in A, nền đặc, control44px, focus rõ. `.tmp/render-redesign-errors.php` render Smarty với dữ liệu giả cho403/404/500/503; `.tmp/make-redesign-errors.py` đưa output vào bản chạy của ita_phase11_error_page_browser (giữ assertion gốc, thêm preference A/origin/ảnh). **41/41 đạt** heading/escaping/reference/bounds/target/focus, ảnh `.tmp/phase15-build/error-*`. Không sửa PHP dự án hoặc HTTP error handler, chưa kiểm status thật Apache/host. Helper/output test chỉ trong .tmp, ngoài Git/deploy.

## 03/11/2026 — Hướng dẫn nhanh A

Modal/card/icon/typography theo A, giữ nguyên chữ đã duyệt và Bootstrap/Swiper lifecycle. Chạy lại nguyên `ita_redesign_swiper_browser.js` **37/37 đạt** sau thay đổi: keyboard/focus/cleanup, ba viewport, reduced-motion/login/CSRF/CSP source fixture. Không sửa selector/assertion. Chưa session/DB/host thật.

## 03/11/2026 — Khung mạng A

Chỉ thay khung/filter/controls/table; không thay tọa độ node/canvas/Three.js, không Swiper/Tom Select. Bản mới network-live **35/35**, 2D **12/12**, 3D **23/23 đạt**: lazy modules, canvas bounds1366/768/390, dispose, context loss/import/render/WebGL failures fallback và quyền/CSRF/version live mock. Đây là topology giả, không scan mạng hoặc DB/host. GPU local không đại diện GPU yếu.

## 03/11/2026 — Báo cáo A

Bảng báo cáo có điểm nhấn riêng, vùng xuất tách rõ và responsive. `ita_redesign_reports_browser.js` **15/15 đạt** API mock: text, token/CSRF, HTML200 bị từ chối, ba viewport cho Admin/Manager, Support direct URL bị chặn. Không tạo workbook thật/DB; không sửa test cũ.

## 03/11/2026 — Cảnh báo A

Phạm vi view hiện hành được ghi bằng data-ita-view để style cảnh báo riêng; không đổi state/filter hoặc số bell. `ita_redesign_alerts_browser.js` lấy suite live ita_alert_session_browser, **17/17 đạt**, gồm count/identity/account isolation/storage fallback/no POST. Expected cache URL trong bài mới cập nhật shell→20261102-a2 và dashboard→20261103-a1 theo source; không nới assertion. Lượt gọi nhầm suite prototype dashboard.html không thuộc runtime dừng do MIME/download, không dùng làm kết quả theme. Source test cũ không đổi.

## 03/11/2026 — Nhật ký A

Filter/date shortcuts và bảng audit có nhịp rõ; disclosure nội dung đổi giữ nguyên formatter/masking. Audit formatter **8/8**, admin/audit/login responsive **14/14 đạt** trong bài mới bật A. Lượt đầu helper login mock thiếu nhãn MOCK trước submit; đã thêm banner vào `.tmp/login-mock-bridge.js` ignored, chạy lại giữ nguyên assertion đạt. Không đổi runtime login/formatter hoặc bài gốc; chưa auth/DB/host.

## 03/11/2026 — Tài khoản/quyền A

Bộ lọc/list/form và nhóm quyền cùng token/spacing A, checkbox18px, label44px, nhóm disclosure không kéo giãn nhóm bên cạnh. Fixture RAM loopback18767 (`.tmp/phase14-preview18767.cjs`), không PHP/DB; CSP fixture này dễ hơn source, không dùng để nghiệm thu CSP host.

Bản mới giữ kiểm quyền/CSRF/version/payload: permissions **15**, tạo user **28**, profile/reset **21**, filters **12** kiểm đạt. Không tạo tài khoản/credential DB thật. Test cũ không sửa. Profile test đầu timeout ở assertion cảnh báo uncertain sau hard reload: controller `profileUncertain` là Set trong memory, reload khởi tạo lại. Bài mới kiểm đúng rời view rồi quay lại trong cùng document; assertion khóa retry giữ nguyên. **Cảnh báo uncertain không bền qua hard reload là giới hạn hiện hữu, chưa sửa/không nghiệm thu.** Log chẩn đoán giữ ở `.tmp/phase15-build`.

| Bài mới | Thao tác cũ | Thao tác mới | Contract và giới hạn |
|---|---|---|---|
| ita_redesign_user_profile_browser.js | p.goto(origin/#assets) sau uncertain | đổi hash #assets, chờ page-title, rồi #users | Kiểm giữ cảnh báo/chặn retry khi quay lại view; chưa chứng minh giữ qua reload. Assertion quyền/password clear/POST count giữ nguyên |

## 03/11/2026 — Dự báo A

Bộ lọc/nguồn số liệu/bảng và form kế hoạch/cấu hình cùng nhịp A; checkbox xác nhận vẫn kích thước native. `ita_redesign_forecast_browser.js` **42/42**, `ita_redesign_forecast_rows_browser.js` **24/24 đạt** API mock/static: exact DECIMAL, snapshot source/id, không gửi client money, confirmation/version/CSRF, lỗi tải/PDF signature và scope. Test cũ/assertion/selector giữ nguyên. Chưa DB/export thật/host.

## 03/11/2026 — Vòng đời A

Summary thành dải metric, filter nâng cao và bảng nhóm cùng spacing/token A. `ita_redesign_lifecycle_browser.js` **63/63**, `ita_redesign_lifecycle_groups_browser.js` **30/30 đạt** API mock/static, raw score/mẫu số/bộ lọc/phân trang/escaping, keyboard/focus, Support không gọi báo cáo, lỗi cấu hình và reduced-motion. Giữ nguyên assertion/selector gốc, chưa DB/host.

## 03/11/2026 — Giấy phép A

Bộ lọc/list/record và các form thông tin/cấp phát/xác thực key phân vùng nền đặc, spacing/typography theo A. Không đổi masking/reveal/storage/permission. `ita_redesign_licenses_browser.js` **32/32 đạt** API mock: validation ngày, metadata/key input clear, CSRF/reauth/override reason, key không vào storage và tự ẩn10giây, lỗi audit không lộ key, ba vai trò và bounds. Chưa key/DB/host thật. Test cũ không sửa.

## 03/11/2026 — Phân bổ A

Khu chọn thiết bị, tìm người nhận, hồ sơ và bàn giao có phân cấp rõ; không đổi pagination/server search. `ita_redesign_assignments_browser.js`: **35/35 đạt** API mock cho ba vai trò, payload recipient/version/CSRF, xác nhận/thu hồi/history/conflict/uncertain-save và bounds. Không sửa assertion/selector test cũ. Chưa PDF thật/DB/host.

## 03/11/2026 — Import/Export A

Tab có trạng thái rõ, cột hướng dẫn thành nhóm, khu chọn file và tổng kiểm tra có phân cấp; không đổi input upload hoặc bước xác nhận. `ita_redesign_import_browser.js` giữ toàn bộ assertion bộ phase04, chỉ bật A/đổi origin: **38/38 đạt** API mock, multipart/CSRF/batch-token, không tự confirm, uncertain response không POST lại, lỗi/role/capability và bounds. Nhãn trả về của suite cũ có nhắc real XLSX/PHP lịch sử; lượt này **chỉ chạy browser API mock**, chưa chạy PHP workbook hay DB. Không sửa test gốc/selector.

## 03/11/2026 — Ticket A

CSS riêng: phân vùng filter/list/create/record/history/report, card summary và khu xử lý hai cột ở desktop, một cột mobile; trạng thái/feedback giữ chữ. Không thay bộ tìm thiết bị server hoặc luồng nghiệp vụ. Đã xem ảnh desktop/mobile từ suite và chỉnh wrapper nền trùng, form năm thống kê.

`ita_redesign_tickets_browser.js`: **70/70 đạt**, ba vai trò, lookup scope/escaping, create/assign/transition/ready/cost version/CSRF, xác nhận/cancel, lỗi503/uncertain-write và không tự retry POST. `ita_redesign_ticket_statistics_browser.js`: **49/49 đạt**, exact totals/filter/page/year/error/no POST. Bản mới chỉ bật A/đổi origin; assertion và selector gốc giữ nguyên. Ảnh `.playwright-cli/phase07-*` trên D, log `.tmp/phase15-build/tickets.log`, ticket-statistics.log. Chưa DB/host.

## 03/11/2026 — Tài sản và Tom Select A

CSS riêng cho filter/table/editor/detail/danh mục; giữ form và ID. Padding/typography, dialog cuộn trong viewport và trạng thái lưu/lỗi dễ đọc; native source select vẫn giữ giá trị. `ita_redesign_assets_browser.js`: **30/30 đạt**, gồm ba vai trò, create/update version, payload bộ phận10/giá0.00, lỗi409, status required, soft-delete confirmation, advanced filter, escaping. `ita_redesign_tom_browser.js`: **22/22 đạt**, required/reset/disabled/rerender/FormData CSRF/version và Command/Focus1366/768/390. Không DB/host.

Lượt đầu test tài sản lỗi assertion payload ở1366. Lượt diagnostic bật A và đối chiếu tắt A đều đạt; chưa xác định nguyên nhân gián đoạn, không coi retry PASS là root cause. Bài mới đã đổi thao tác chọn bộ phận từ ArrowDown/Enter sang click option10 rõ ràng; assertion payload10 giữ nguyên, lượt cuối30/30. Log assets.log, assets-diagnostic.log, assets-off.log, assets-final.log còn ở `.tmp/phase15-build`.

| File test mới | Thao tác/selector cũ | Selector mới | Lý do | Assertion giữ |
|---|---|---|---|---|
| ita_redesign_assets_browser.js | #edit-department_id-ts-control ArrowDown/Enter | #edit-department_id-ts-dropdown [data-value="10"] | Chọn đúng option định danh, tránh phụ thuộc active option sau tìm kiếm | department_id='10', operation=create, giá0.00, quyền/version/lỗi giữ nguyên |

Bài gốc ita_phase03_browser.js/ita_ui_tom_browser.js không sửa. Mẫu ảnh editor mobile và Tom Select Command/Focus đã xem; ảnh editor đang ở vị trí scroll sau nhập giá, không phải header bị xóa.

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
