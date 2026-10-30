# Phase 14 — Quy trình thống nhất tích hợp thư viện UI

Ngày lập: 30/10/2026. Trạng thái: quy trình triển khai, chưa phải báo cáo nghiệm thu.

## Điều chỉnh đã được user duyệt ngày 30/10/2026

Các điều chỉnh sau ưu tiên khi khác với nội dung quy trình ban đầu:

- **Lưu trữ:** toàn bộ file liên quan dự án do agent tạo (dependency, file tạm, cache, log, screenshot, profile browser, kết quả test) chỉ được lưu trong `D:\InfraCore`. Không cài công cụ hoặc tải dữ liệu vào ổ C. Trước khi chạy công cụ, cấu hình thư mục ghi/cache/temp/profile dưới workspace; nếu không kiểm soát được nơi ghi thì dừng và báo. Không tự di chuyển/xóa file sẵn có ngoài workspace.
- **Ảnh — phương án A:** slide dựng bằng HTML/CSS và SVG nhúng inline trong template, không cần file ảnh, không sửa server. Không lập BE-GATE #14-UI-SERVER cho ảnh cho đến khi user nhắn riêng; khi đó ưu tiên `.webp`, hoặc `.svg` theo yêu cầu.
- **Swiper chỉ có hai vị trí:** dải giới thiệu tính năng trang đăng nhập (fade, autoplay dừng khi hover/focus, có nút dừng, reduced-motion hoặc motion off thì tĩnh); modal “Hướng dẫn nhanh” mở từ topbar (cards, bàn phím, a11y). Không nơi nào khác. Ngoại lệ autoplay này thay cho mặc định không autoplay của quy trình ban đầu, chỉ áp cho dải đăng nhập.
- **Tom Select:** chỉ khởi tạo khi số lựa chọn thực lúc chạy lớn hơn ngưỡng cấu hình (mặc định 8; không tính placeholder rỗng). Thử trước `edit-department_id`, `edit-category_id`, `handover-target`, `ticket-technician`; kiểm và commit nhóm thử trước khi mở rộng bộ lọc. Không áp trạng thái/ô chọn ngắn, không thay bộ chọn thiết bị ticket tìm kiếm phía server và không áp trang mạng.
- **CSP:** source phản hồi HTML ITA tại `modules/admin/ita.module.php:13` khai báo trực tiếp `font-src 'self'`, bên cạnh `default-src 'none'`, `script-src 'self'` và `style-src 'self' 'unsafe-inline'`. Đây không phải fallback từ pm_response. Header hiệu lực trên Apache vẫn phải kiểm riêng; không tự sửa PHP/header.
- **Bootstrap Icons:** mặc định giữ nguyên CSS upstream; chỉ xem xét sửa CSS khi Network thật sự có request `.woff`, ghi bằng chứng trước khi sửa. Tham chiếu WOFF trong CSS chưa đồng nghĩa browser yêu cầu WOFF.
- **Swiper CSS:** tìm và ghi các chuỗi `data:` trong bản ghim; nút tự vẽ không gắn `.swiper-button-next`/`.swiper-button-prev`; kiểm Console không có cảnh báo CSP.
- **Dependency:** phiên bản phát hành ít nhất 14 ngày, ghi ngày phát hành; tải bản chính thức, đọc LICENSE trong gói thực và đối chiếu SHA-256 file với nội dung artifact chính thức. Nếu nhà phát hành chỉ công bố SRI SHA-512, ghi rõ việc kiểm SRI và SHA-256 tự tính, không gọi đó là SHA-256 do nhà phát hành công bố. Nếu không tải được gói chính thức thì dừng và báo user cung cấp file chính thức.
- **Môi trường kiểm:** user sẽ cài Laragon vào `D:\laragon` sau. Trong lúc chờ tiếp tục source/Playwright và commit theo phần đã kiểm, ghi “kiểm Apache: chưa chạy”. Preview không thay kiểm rewrite/allowlist; kiểm MIME WOFF2 và CSP cuối chuyển vào checklist host. Không tự cài runtime/đổi server config hoặc kết nối DB. Mọi output công cụ nằm trong `.tools/` hoặc `.tmp/` đã ignore, ngoài gói deploy.

### Danh sách Tom Select trước khi sửa UI

Danh sách ứng viên theo source đã đọc; chỉ khởi tạo sau khi control/options được vẽ, số lựa chọn vượt ngưỡng và nằm trong màn đang dùng. Không dùng selector toàn bộ `select`. Bốn ô thử triển khai trước; các bộ lọc chỉ mở rộng sau commit nhóm thử, mỗi nhóm có kiểm và commit riêng nếu cần.

| File nguồn | ID control | Nội dung |
|---|---|---|
| `partials/overview.tpl.html` | `department-filter` | Bộ phận lọc tài sản |
| `ita-assets.js` | `filter-category_id` | Loại tài sản trong bộ lọc động |
| `ita-assets.js` | `edit-category_id`, `edit-department_id` | Loại và bộ phận trong form tài sản động |
| `partials/access.tpl.html` | `user-department` | Bộ phận lọc tài khoản |
| `partials/assignments.tpl.html` | `handover-target` | Người/bộ phận nhận từ kết quả hiện có; giữ tìm kiếm/phân trang server |
| `partials/tickets.tpl.html` | `ticket-technician` | Kỹ thuật viên từ kết quả hiện có; giữ phân trang/quyền server |
| `partials/lifecycle.tpl.html` | `lifecycle-department`, `lifecycle-category` | Bộ phận và loại lọc vòng đời |
| `partials/forecast.tpl.html` | `forecast-department`, `forecast-category`, `forecast-plan-department`, `forecast-config-category` | Bộ phận và loại trong dự báo/kế hoạch/định mức |
| `partials/dashboard.tpl.html` | `dash-department` | Bộ phận lọc dashboard/báo cáo |

Chưa thấy select danh sách giấy phép trong source đã rà: danh sách giấy phép hiện là bảng và nút mở hồ sơ. Không tạo control mới hoặc biến ô hình thức/trạng thái giấy phép thành Tom Select. Không áp `audit-user`, vì danh sách này là người thực hiện, ngoài nhóm người nhận/kỹ thuật viên được giao. Không áp các control thiết bị, trạng thái, vai trò, loại phiếu, mức ưu tiên, nhóm thống kê, tình huống MOCK hoặc bất kỳ control mạng nào.

### Preflight dependency đã thực hiện

Giai đoạn đầu tải gói chính thức về `tmp/ui-libs-preflight/`, kiểm SRI SHA-512 với metadata registry, tính SHA-256 archive và đọc LICENSE thực. File phát sinh mới sau quy định lưu trữ dùng `.tmp/`/`.tools/`; không tự di chuyển/xóa dữ liệu sẵn có. Hiện đã tích hợp và kiểm browser local theo PHASE14_UI_LIBS_HANDOFF; Apache/host chưa chạy.

| Thư viện | Phiên bản | Ngày phát hành UTC từ GitHub release | LICENSE trong gói |
|---|---|---|---|
| Bootstrap Icons | 1.13.1 | 09/05/2025 | MIT |
| Tom Select | 2.4.3 | 12/02/2025 | Apache-2.0 |
| Swiper | 11.2.10 | 28/06/2025 | MIT |

Ba phiên bản đều phát hành hơn 14 ngày trước 30/10/2026. Metadata/checksum thô đang ở thư mục tạm, chưa phải manifest runtime F11.5. Không coi preflight này là nghiệm thu tích hợp.

Tài liệu này hợp nhất các yêu cầu bổ sung về thư viện UI của Phase 14. Giữ nguyên các điều khoản khác của yêu cầu Phase 14 đã giao; không thay thế phạm vi quyền/tài khoản, SQL hoặc lịch sử Phase 14 hiện có. Khi có xung đột về thư viện UI, áp dụng các ràng buộc trong tài liệu này.

## 1. Phạm vi và stack cố định

- FE-only: template trình bày, CSS, JS và dependency tĩnh cục bộ; không sửa PHP, SQL, endpoint, routing, config, CSP hoặc server rule.
- Nhánh làm việc: `feature/ita-ui-libs`.
- Smarty 4.5.5; Bootstrap 5.3.8 hiện có; JavaScript thuần, không jQuery, không bước build ở production.
- Thư viện bổ sung: Bootstrap Icons bản font WOFF2, Tom Select standalone với theme Bootstrap 5, Swiper bundle.
- Motion: CSS + Web Animations API (WAAPI) + requestAnimationFrame; hiệu ứng cuộn dùng IntersectionObserver.
- Không đề xuất hoặc thêm GSAP, ScrollTrigger, Flip. Ghi quyết định mới thay thế đề xuất cũ; không sửa lịch sử nghiệm thu để tạo cảm giác đã triển khai.
- Mỗi thư viện một commit hoàn chỉnh, gồm tích hợp, kiểm chứng và hồ sơ liên quan. Motion native là commit riêng.
- Chưa đóng gói, upload, push hoặc merge. Không tự chạy builder tạo ZIP để kiểm quy trình.
- Không áp Tom Select hoặc Swiper trên trang sơ đồ mạng Three.js; không đặt Swiper quanh biểu đồ ECharts.

## 2. Kết quả rà source đầu vào

Các kết quả dưới đây là quan sát source tại thời điểm lập tài liệu, cần kiểm lại trước khi triển khai:

| Thành phần | Quan sát | Ý nghĩa |
|---|---|---|
| `.htaccess` | Static ITA cho `css|js|json|woff2` dưới `assets/ita/css/`, `js/`, `vendor/` | Chưa cho `woff`, `svg`, `webp`, `png`; không suy quyền từ việc file có trên đĩa |
| `includes/ita_mode.inc.php` | Có allowlist extension tương ứng và kiểm đường dẫn | Phải qua cả lớp PHP và Apache |
| `assets/ita/js/motion/ita-core.js` | Có WAAPI, requestAnimationFrame, `ItaMotion.enabled()`, `ita:motion`, `ita:view`, reduced-motion và tab visibility | Mở rộng hạ tầng hiện có, không tạo hệ motion độc lập |
| `modules/admin/ita.module.php:13` | Phản hồi HTML ITA khai báo trực tiếp `font-src 'self'`, `default-src 'none'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'` | Không dùng policy pm_response hoặc suy fallback; CSP cuối trên Apache/host chưa kiểm |

Không coi kết quả source là kiểm Apache, MIME, CSP hoặc DB trên host. Nhánh `feature/ita-ui-libs` đã tạo từ `78584b5`; Git dùng `-c safe.directory=D:/InfraCore` cho từng lệnh, không đổi config toàn cục. Bảo toàn thay đổi riêng `docs/PHASE11_SECURITY_TEST_20.md` và các file nền untracked.

## 3. Trình tự triển khai

Thứ tự: baseline và preflight → Bootstrap Icons → Tom Select → Swiper → motion native → hồi quy cuối → cập nhật hồ sơ F11.5.

### Bước 1 — Khóa baseline và vùng thay đổi

1. Đọc tài liệu dự án bắt buộc theo AGENTS.md, đặc biệt DECISIONS, LESSONS, PROGRESS và AUDIT.
2. Kiểm Git status, nhánh, log, remote và danh tính tác giả; bảo toàn thay đổi không liên quan. Không stage toàn repo.
3. Kiểm tra/tạo nhánh `feature/ita-ui-libs` từ nền phù hợp đã xác minh; không ghi đè nhánh tồn tại.
4. Lập danh sách trang/control được áp dụng, lifecycle render và các bài browser test bị tác động.
5. Ghi DOM và payload baseline, gồm FormData và request thực tế; ghi trạng thái kiểm thử trước sửa.
6. Đối chiếu phiên bản Smarty/Bootstrap trong source. Không nâng cấp stack ngoài phạm vi.

### Bước 2 — Preflight dependency và điểm dừng bắt buộc

Chọn phiên bản cụ thể từ nguồn chính thức, ghim phiên bản và ghi nguồn tải, license, SHA-256. Không dùng tên phiên bản động như `latest`.

Kiểm toàn bộ dependency trực tiếp và gián tiếp: CSS `url(...)`, `@import`, font, ảnh, source map và tài nguyên do JS yêu cầu. Không chỉ kiểm đuôi của file JS/CSS chính.

| Hạng mục | Điều kiện đạt |
|---|---|
| Đường dẫn/extension | Được phép trong cả `.htaccess` và `ita_mode` |
| Bootstrap Icons | Giữ CSS upstream; xác minh Network thực chỉ yêu cầu WOFF2; chỉ xem xét đổi fallback WOFF khi có request thật |
| SVG/WebP/PNG hoặc đuôi khác | Nếu thực sự cần thì phải có rule được duyệt trước |
| Network | Không CDN, không request ngoài dự kiến, không trả HTML thay static file |
| CSP | Kiểm policy hiệu lực cho font cùng nguồn; không suy từ preview server |

**Thiếu đuôi cần dùng thì DỪNG phần tích hợp phụ thuộc, ghi `[G]` và báo user. Không tự sửa rule hoặc dùng data URI/đổi đuôi để lách hạn chế.** Phần FE độc lập vẫn tiếp tục. Thiếu SVG/PNG/WebP không chặn phần chỉ cần CSS/JS/WOFF2.

Nếu cần sửa `.htaccess`, `ita_mode`, MIME hoặc CSP, dừng phần phụ thuộc và báo. Riêng mở extension ảnh chỉ lập gate sau khi user nhắn riêng; mặc định tiếp tục phương án A. Mẫu gate khi được yêu cầu:

```text
BE-GATE #14-UI-SERVER
Phạm vi: tài nguyên/thư viện bị chặn và đường dẫn cụ thể
Thay đổi dự kiến: rule/file/header/MIME cần sửa; extension tối thiểu
Migration: không có, hoặc nêu rõ nếu phát sinh ngoài phạm vi
Rủi ro và backup: snapshot source/config; cách phục hồi hai lớp đồng bộ
Giả định cần xác nhận: môi trường đích, policy hiệu lực, quyền sửa server
Trả lời mong muốn: OK / OK với chỉnh sửa / Không
```

Chỉ thực hiện BE sau khi được duyệt đúng phạm vi. Im lặng không phải phê duyệt. Không tự thay đổi host.

### Bước 3 — Tổ chức asset và adapter

```text
assets/ita/vendor/bootstrap-icons/<version>/
assets/ita/vendor/tom-select/<version>/
assets/ita/vendor/swiper/<version>/
assets/ita/js/ita-tom-select.js
assets/ita/js/ita-swiper.js
assets/ita/js/motion/ita-scroll.js
assets/ita/css/ita-ui-libs.css
```

- Template chỉ có markup, thuộc tính cấu hình và tham chiếu file. Mã khởi tạo nằm trong JS riêng; không script inline hoặc event handler inline.
- Thứ tự tải có kiểm soát: nền Bootstrap hiện có → thư viện → adapter → khởi tạo sau render.
- Adapter phải khởi tạo lặp an toàn, kiểm instance tồn tại, cleanup listener/observer/animation và không giữ node đã tháo khỏi DOM.
- Chỉ nạp thư viện trên màn cần dùng; giữ nguyên chức năng khi enhancement không tải được.
- Màu tùy biến khai báo ở `ita-tokens.css`; adapter CSS ánh xạ sang `--ita-*`. Giữ file upstream rõ nguồn; mọi điều chỉnh vendor phải ghi provenance/diff/hash, không sửa âm thầm.

### Bước 4 — Bootstrap Icons: commit thứ nhất

1. Dùng bản icon font cục bộ, WOFF2; kiểm đường dẫn tương đối trong CSS.
2. Giữ nguyên CSS upstream. Chỉ xem xét bản điều chỉnh WOFF2-only khi Network thật sự yêu cầu WOFF; ghi bằng chứng và provenance trước khi sửa.
3. Icon trang trí có `aria-hidden="true"`; nút chỉ có icon phải có tên truy cập.
4. Kiểm font request, glyph thật, màu/focus/hover/disabled ở Command và Focus.
5. Cập nhật hồ sơ dependency, kiểm diff và commit riêng sau verify.

### Bước 5 — Tom Select: commit thứ hai

Sử dụng standalone + theme Bootstrap 5, không thêm jQuery hoặc pipeline build. Ánh xạ nền, chữ, viền, focus, disabled, invalid và dropdown sang token ITA.

Lifecycle:

```text
Render select → khởi tạo
Trước thay DOM/options theo luồng render lại → destroy → render → khởi tạo lại
Rời màn/tháo control → destroy
```

Nếu cập nhật tại chỗ bằng API thay vì render lại, phải kiểm contract của phiên bản ghim và đồng bộ với select gốc; không giữ instance trỏ vào node cũ.

- Giữ select gốc làm nguồn giá trị gửi form; giữ nguyên `name`, `value`, multiple, empty và disabled semantics.
- Không tự bật tạo option mới hoặc remote search; không thêm endpoint.
- So sánh FormData và request thực tế trước/sau, bao gồm CSRF, version và các trường nghiệp vụ.
- Kiểm `required`, `checkValidity()`, `reportValidity()`, Enter submit, reset, mở lại form, lỗi server và focus trường invalid.
- Renderer tự viết ưu tiên `createElement`/`textContent`; dữ liệu phải được escape theo ngữ cảnh, không gán vào `innerHTML`. Kiểm kiểu node trả về được phiên bản đã ghim hỗ trợ.
- Kiểm nhãn, bàn phím, dropdown không bị cắt bởi modal/container và không phá focus trap.

### Bước 6 — Swiper: commit thứ ba

Dùng bundle JS/CSS cục bộ. Chỉ áp vào vùng nội dung đã xác định trong phạm vi; không tự chuyển bảng hoặc form thành carousel.

```text
shown.bs.modal → tạo instance → update() → bật keyboard
hide.bs.modal → tắt keyboard ngay
hidden.bs.modal → destroy → bỏ tham chiếu
```

- Listener modal đăng ký một lần; mở/đóng nhiều lần không tạo instance trùng.
- Keyboard chỉ hoạt động khi modal mở; không chiếm phím của input/textarea/select hoặc control nhập liệu tùy biến.
- Nút trước/sau dùng button với Bootstrap Icons và nhãn truy cập; vô hiệu hóa mũi tên mặc định không cần thiết.
- Chỉ dải giới thiệu đăng nhập dùng fade/autoplay: dừng khi hover/focus, có nút dừng rõ ràng; motion off/reduced-motion thì tĩnh. Modal Hướng dẫn nhanh không autoplay; thời gian chuyển bằng 0 khi motion off/reduced-motion.
- Tìm và ghi chuỗi `data:` trong CSS Swiper 11.2.10; nút tự vẽ không dùng `.swiper-button-next`/`.swiper-button-prev`; kiểm Console không có cảnh báo CSP.
- Kết quả triển khai local: rawCSS có1datafont và browser vẫn báo CSP dù không dùng mũi tên mặc định. Giữ raw upstream làm source đối chiếu; runtime dùng CSS dẫn xuất bỏ đúng font-face đó, có transform/hash/runtimeflag trong SWIPERmanifest. Không đổi CSP/server. Verify37browser/51assetcontract; Apache chưa chạy.
- Kiểm resize, nội dung thay đổi, focus, Escape, cleanup và modal mở lại.
- Không dùng trên trang Three.js và không bọc ECharts.

### Bước 7 — Motion native: commit riêng

- Tích hợp với `ItaMotion.enabled()` và sự kiện/cờ hiện có; không thêm công tắc độc lập hoặc đổi quan hệ Command/Focus.
- IntersectionObserver phát hiện vào vùng nhìn; mặc định reveal một lần khi thích hợp, không lặp vô ích.
- CSS/WAAPI chỉ animate transform và opacity; requestAnimationFrame dùng để gom cập nhật cần thiết, không chạy vòng lặp nền vô hạn.
- Nội dung mặc định hiển thị và thao tác được khi JS/animation không chạy.
- Motion off, reduced-motion hoặc tab ẩn: hủy animation/frame, ngắt observer phù hợp và đưa nội dung về trạng thái đọc được.
- Đổi màn/tháo DOM: cleanup. Tôn trọng lifecycle trang hiện có và không đăng ký trùng.
- Không animate từng ô bảng hoặc làm trễ form; overlay không bắt pointer.

## 4. Quy trình kiểm thử và ghi nhận selector

Mỗi thư viện chạy kiểm thử trực tiếp trong commit của nó; cuối phase chạy hồi quy tổng hợp. Dùng Playwright CLI theo quy tắc dự án và đúng server/entrypoint đã xác minh.

| Nhóm | Bằng chứng cần ghi |
|---|---|
| Responsive | 1366/768/390 px; screenshot và bounding box, rule thắng |
| Theme | Command/Focus; computed style form, dropdown, modal, focus/disabled/invalid |
| Motion | Cờ bật/tắt, reduced-motion, tab ẩn, đổi màn, cleanup |
| Tom Select | Native validation/reset; FormData và request trước/sau; name/value giữ nguyên |
| Swiper | Modal lifecycle, focus/keyboard, resize, mở/đóng lặp, không rò listener |
| Tài nguyên | Không lỗi 404/MIME/CSP, redirect HTML, CDN hoặc request ngoài dự kiến |
| Hồi quy | Quyền, URL trái quyền, CSRF, version, payload và luồng lỗi giữ nguyên |

Chỉ sửa selector khi DOM thực sự thay đổi. **Không nới/xóa assertion quyền, CSRF, version hoặc payload; không đổi expected status để làm test PASS.**

Ghi mỗi thay đổi selector trong báo cáo verify:

| File test | Selector cũ | Selector mới | Lý do | Assertion được giữ | Lệnh/kết quả |
|---|---|---|---|---|---|
| Điền khi thực hiện | | | | | Chưa chạy |

Phân biệt unit, fixture/mock, HTTP integration, browser E2E, DB và host. Ghi lệnh, kết quả thật và giới hạn; phần chưa chạy ghi “chưa chạy”. Preview CSP dễ hơn không chứng minh runtime CSP đạt. Không lấy retry PASS làm bằng chứng đã tìm được nguyên nhân lỗi gián đoạn.

## 5. Hồ sơ F11.5 và đặc tả ZIP

Chỉ cập nhật allowlist/manifest specification và kiểm thử validator nếu cần; **chưa tạo ZIP hoặc chạy builder đóng gói**.

### Allowlist và dependency

- Liệt kê đúng phiên bản và file cần dùng trong ba thư mục thư viện mới; không mở rộng thành chấp nhận mọi file dưới `vendor/**`.
- Phân biệt allowlist phục vụ static của server với allowlist payload release; một lớp đạt không thay thế lớp kia.
- Manifest dự kiến ghi source commit, đường dẫn, thư viện/phiên bản, nguồn, license, size, SHA-256, upstream/đã điều chỉnh và quan hệ dependency.
- Bao gồm JS adapter/CSS ITA liên quan; chỉ đưa tài nguyên runtime cần thiết và hồ sơ license phù hợp.
- Loại demo, MOCK, tests, preview, cache, config/secret, log và artifact không dùng khỏi runtime theo policy F11.5 hiện hành.

### Đặc tả kiểm ZIP khi được giao đóng gói sau này

1. Dùng manifest được review độc lập; không tin allowlist tự khai trong ZIP.
2. Kiểm đường dẫn, traversal, absolute path, duplicate và xung đột chữ hoa/thường phù hợp môi trường đích.
3. Kiểm tập file chính xác: thiếu file bắt buộc hoặc có file ngoài allowlist đều thất bại.
4. Kiểm CRC, kích thước, SHA-256, source commit và provenance.
5. Kiểm mọi tham chiếu CSS/JS có dependency tương ứng và phù hợp đường dẫn triển khai.
6. Có test âm cho thiếu font, thêm file ngoài phạm vi, hash sai, path sai và version không khớp; giữ nguyên các kiểm bảo mật ZIP hiện có.
7. Chỉ ghi kết quả actual ZIP sau khi thực sự tạo và đọc lại ZIP trong một nhiệm vụ được phép.

### Checklist host để user kiểm sau này

| Đuôi | MIME cần kiểm | Kiểm bổ sung |
|---|---|---|
| `.woff2` | `font/woff2` | Body là font, font cùng nguồn được CSP cho phép, glyph tải được |
| `.svg` nếu được duyệt dùng | `image/svg+xml` | Có allowlist ở cả hai lớp; body là SVG đúng dự kiến |

Kiểm GET/HEAD theo hành vi host, status, redirect, Content-Type và body; không coi HTTP 200 chứa HTML login là thành công. Kiểm CSP hiệu lực, bao gồm header server bổ sung và `font-src 'self'` hoặc fallback cùng nguồn tương đương. Nếu cần đổi header/MIME/rule thì mở gate, không tự làm trong phase FE-only.

## 6. Review, commit và tài liệu cuối phase

Trước mỗi commit: kiểm status/diff, danh tính tác giả, không có file cũ bị xóa, không có PHP/SQL/server/config ngoài phạm vi; stage từng file liên quan. Áp dụng các skill và review cuối phase theo AGENTS.md; không tự bật hook hoặc dịch vụ nền.

Thứ tự commit dự kiến:

1. `feat(ui): tích hợp Bootstrap Icons cục bộ`
2. `feat(ui): tích hợp Tom Select giữ nguyên dữ liệu form`
3. `feat(ui): tích hợp Swiper theo vòng đời modal`
4. `feat(motion): bổ sung hiệu ứng cuộn bằng API trình duyệt`

Mỗi commit kèm hồ sơ dependency/verify và dòng PROGRESS tương ứng; ghi body Chức năng, Thay đổi, Verify và BE-GATE. Nếu phát sinh lỗi sau commit, tạo commit fix riêng theo quy tắc dự án. Hồ sơ hồi quy tổng hợp/F11.5 có thể là commit tài liệu riêng, không thay thế hồ sơ từng thư viện.

Cập nhật PLAN_FINAL bằng mục UI Libraries riêng, DECISIONS với stack/no-GSAP, PROGRESS với trạng thái thật, DEPLOY_LOG với dependency/ZIP/MIME và báo cáo verify với selector đã sửa. Không sửa trạng thái lịch sử tài khoản/SQL hoặc đánh dấu host đạt từ kiểm local.

## 7. Điều kiện kết thúc và bàn giao

- [x] Preflight source extension/path/dependency đạt; không sửa server.
- [x] Ba thư viện có phiên bản ghim, nguồn, license và checksum; Bootstrap bundle cùng phiên bản nền cũng có manifest.
- [x] Không inline initializer, jQuery, GSAP hoặc bước build mới.
- [x] Tom Select giữ native validation/reset và payload trong phạm vi local/mock đã kiểm.
- [x] Swiper tuân thủ modal/keyboard lifecycle, không áp Three.js/ECharts.
- [x] Motion tích hợp cờ hiện có, reduced-motion và cleanup.
- [ ] Nghiệm thu toàn bộ browser/HTTP/host: preview18767/user_filters đã kiểm bổ sung12checks; còn thiếu HTTP18769/DB và Apache/host. Các bài liên quan đã chạy đạt, selector thay đổi ghi riêng; không coi phần chưa chạy là PASS.
- [x] Allowlist/manifest specification F11.5 bao phủ dependency mới; inventory33file từ sourcef4a49aa chỉ là DELTA đối chiếu, nền phát hành chưa chốt. Khi được giao đóng gói phải dựng gói CỘNG DỒN từ commit cuối + manifest toàn bộ runtime, không upload delta; chưa ZIPthật.
- [x] Mỗi thư viện có commit riêng và verify; Tom Select tách pilot/bộ lọc theo yêu cầu.
- [x] Không đóng gói/upload/push/merge; giới hạn host/DB nêu trong PHASE14_UI_LIBS_HANDOFF.

Bàn giao ghi commit, file thay đổi, test đã chạy/chưa chạy, điểm bị gate và việc user phải kiểm trên host. Tài liệu quy trình này không tự cấp quyền sửa BE/server hoặc xác nhận phase hoàn tất.

## 8. Nguồn kỹ thuật chính thức

- Bootstrap Icons font: https://icons.getbootstrap.com/font/
- Tom Select usage/render: https://tom-select.js.org/docs/
- Tom Select lifecycle/API: https://tom-select.js.org/docs/api/
- Swiper API: https://swiperjs.com/swiper-api

Khi triển khai phải đối chiếu API với đúng phiên bản đã ghim; tài liệu online có thể thay đổi theo phiên bản.
