# Phase 14 — Kiểm trước gói bàn giao ngày 02/11/2026

User yêu cầu rà/kiểm trong phạm vi agent rồi đóng gói để user tự upload và UAT host. Không DB ứng dụng, không truy cập host, không tự deploy. Runtime source hiện không đổi so với2a5e9bf; thay đổi mới là công cụ packaging/tài liệu/test bảo vệ gói.

## Đã chạy

- `.tools/run-php-runtime-retest.ps1 -RuntimeFilter 8.3.36`: S26 chạy đầu,756checks;16/16suite exit0,0E_DEPRECATED/0E_USER_DEPRECATED. Dummy bcrypt cost10 khớp PASSWORD_DEFAULT. Unit/scripted/fake transport và export thật XLSX/PDF, không DB. Log/targeted-summary trong .tmp/php83-retest-20261102; không cộng lại test lặp trong export vào2048checks của14counted suites.
- PHP8.3 `tests/ita_login_render.php`:14Smartyrender/escape đạt; `tests/ita_phase03_render.php` đạt; `.tmp/render-ui.php` render template thật với dữ liệu tổng hợp đạt.
- Python `tests/ita_ui_libraries_contract.py`:51; `ita_ui_runtime_allowlist_contract.py`:80; `ita_release_validation_test.py`:74synthetic ZIP; `ita_sql_manual_contract.py`:1939staticchecks đạt. Lượt đầu SQL contract báo banner không ở dòng đầu do phần ghi chú mới; đã chuyển banner lên đầu, không đổi assertion/SQL nghiệp vụ.
- Playwright CLI `-s=release-qa run-code --filename=tests/<test>.js` trên fixture Node18768: Swiper37,Tom pilot22,Tom filters32,scroll9,Icons27 đạt. No-DB, source-CSP fixture; không thay kết quả Apache HTTPS đã ghi trước đó. Responsive1366/768/390 được các bài kiểm bounds; screenshot ở.tmp/pw-output.
- Hồi quy cùng CLI trên fixture18766: phase03 30,phase05 35,phase07 70,phase08 63,phase09 42 đạt, giữ assertions quyền/CSRF/version/payload. Lượt đầu phase03 lỗi ECONNREFUSED18766 vì fixture chưa chạy; đã khởi động đúng cổng rồi chạy lại, không đổi sản phẩm/test. Log lỗi và log rerun giữ riêng trong.tmp. Không sửa selector trong lượt này. Đã mở xem screenshot login/modal390: chữ/nút/form đọc được, không tràn ngang; bounds ba cỡ có assertion.
- `python tests/ita_cumulative_release_contract.py`:9checks đạt,1431runtime paths; negative thiếu template/adapter/font, thêm rawCSS/vendorlạ và dùng delta33 đều bị từ chối. Chưa thay kiểm ZIP thật.

## Review công cụ đóng gói

Review phát hiện builder cũ cho toàn vendor/** và không chứng minh đủ runtime cộng dồn. Đã thêm exact18vendorfiles theo manifest/version, kiểm hash bytes source của thư viện mới; loại rawSwiperCSS runtime:false và reference metadata không cần runtime. Cả prepare/build kiểm tập runtime đầy đủ từ source commit và dependency tree, từ chối delta/missing/extra. Không sửa PHP/SQL gốc/.htaccess.

Gói yêu cầu nền Derasoft/Smarty/entrypoint/config/schema host hiện có. Không gọi gói là bộ cài độc lập. Handoff SQL cũ bị bỏ khỏi gói để tránh ngụ ý phải import; user dùng Gói H có precheck riêng khi cần.

## Giới hạn

Auth/CSRF/version/payload browser là API-mock; HTTP/DB integration và dữ liệu host chưa nghiệm thu. Không chạy ita_phase02_browser hoặc ita_local_uat_browser (cần DB/fixture). User đã chọn tự kiểm dữ liệu host. Không có quyền tự upload, push hoặc merge. Chi tiết ZIP/source/hash thực chỉ ghi sau khi tạo và đọc lại ZIP, không lấy kiểm RAM làm bằng chứng gói thật.
