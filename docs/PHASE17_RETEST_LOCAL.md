# Phase17 — Kiểm lại local trước upload, 05/11/2026

Đầu vào source `80853fe`, nhánh `feature/ita-phase17-qr-incident`; working changes cũ về SQLmanual/local docs được giữ nguyên. Không DB, SQL thực, credential, host, Apache config hoặc .htaccess. User yêu cầu kiểm local trước rồi gửi lại gói upload.

## Lỗi đã tái hiện và sửa

`tests/ita_incident_race_browser.js` lần đầu thất bại: **STALE READ CLEARED UNCERTAIN WRITE LOCK**. Tái hiện: mở hàng chờ → refresh GET chậm → duyệt báo lỗi, POST mất mạng → UI khóa thao tác → GET cũ tới muộn xóa cờ uncertain và mở lại nút. Đây là lỗi frontend; kiểm server version/transaction vẫn còn, nhưng UX có thể mời người dùng gửi lại khi kết quả chưa rõ.

Sửa `ita-incidents.js`: tăng generation trước bắt đầu POST để vô hiệu response đọc cũ, không đổi assertion, endpoint, payload, CSRF hoặc quyền. Khi cấp/thu hồi tem, xóa ảnh QR cũ trước POST để không tiếp tục in tem trước đã có thể bị thu hồi; cache key adapter trong layout đổi `20261105-p17r2`. Test race mới sau sửa đạt3 kiểm: khóa sau lỗi, response cũ không mở khóa, chỉ1POST. Review độc lập read-only không thấy blocker mới.

## Kết quả chạy thật

PHP executable `D:/laragon/bin/php/php-8.3.36-Win32-vs16-x64/php.exe`; TEMP/TMP `.tmp/process`. Biến thể test đặt `sys_temp_dir=D:/laragon/tmp/php-unit` như lượt trước để guard import ngoài DocumentRoot; không sửa ini. Không chạy entrypoint/fixture kết nối DB.

1. `.tmp/prepare-p17-retest.py`: tạo16 bản sao từ test hiện tại, giữ fixtures/assertions; riêng Phase04 bỏ mask deprecation trong bản sao. Hash test gốc trong `.tmp/p17-retest-20261105/variants/manifest.json`. Không sửa test cũ.
2. `.tmp/run-p17-retest.ps1 -RuntimeFilter 8.3.36`: **16/16 exit0**, `E_DEPRECATED=0`, `E_USER_DEPRECATED=0`. S26 là bài đầu tiên:756 kiểm; bcrypt dummy/default cost10, same=true, needs_rehash=false. Bộ còn lại: auth29, asset39, import88, assign203, license159, ticket237, lifecycle72, forecast134, dashboard52, network179, forecast-export30, import-export54, routes16; hai bộ xuất XLSX/PDF đạt contract mở lại file/signature/STRING/guard stale. Tổng14bộ count2048, không cộng lặp unit52 bên trong export10. Không render/xem lại từng trang PDF trong lượt này.
3. Counter positive-control: `php83 .tmp/p17-retest-20261105/variants/counter-selftest.php` đạt; cố ý phát đúng1 E_DEPRECATED +1 E_USER_DEPRECATED và trả diagnostic mặc định. Không cộng control vào số deprecation thư viện.
4. Chạy lại PHP Phase17: `tests/ita_incident_rules.php`26, `ita_incident_service.php`23, `ita_incident_routes.php`9; stocktake service35/routes6 và deny75 đều đạt. `node tests/ita_incident_qr.cjs`:14 decode/boundary đạt.
5. `.tools/pw-ui.ps1 -s=p17-retest run-code --filename=tests/ita_incident_browser.js`:21 kiểm đạt; form thật + synthetic responses, CSRF/payload/required/XSS/retry cùng requestkey, Command/Focus1366/768/390 và reduced-motion. `ita_incident_admin_browser.js`:11 kiểm đạt, facade local; `ita_incident_race_browser.js`:3 kiểm đạt sau lỗi đã tái hiện. Không test cũ nào bị nới assertion hoặc đổi selector.
6. PHP lint7file runtime, node syntax3file JS, Smarty render layout/login/public/component và diff whitespace đều đạt. Rà diff fix chỉ adapter/cachekey/test/hồ sơ.

Log16bộ và exports ở `.tmp/p17-retest-20261105/8.3.36`, summary `targeted-summary.json`; logPHP mới `phase17.log`. Các request browser được route vào RAM/facade local, không gọi host. Browser QA sẽ đóng sau kiểm. Gói mới phải lấy source fix cố định và thay thế gói80853fe; đọc lại ZIP/hash độc lập trước gửi.

## Giới hạn giữ nguyên

Không chạy SQLmanual/DDL/grants hoặc kiểm engine/FK/concurrency thực. Chưa Apache/CSP trang mới, private env host, full-shell HTTP session theo vai trò, camera điện thoại hoặc in tem thực. Phần UI mới được kiểm component/fixture, không coi là full-stack E2E. Host DNS/TLS vẫn cần hosting xử lý. User tự backup, chạy SQL và UAT theo PHASE17_HOST_UAT trước mở public.
