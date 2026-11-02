# Phase 14 — Apache HTTPS local: tài nguyên và probe

**Bổ sung02/11/2026:** HEAD3asset200/MIME/body0; cache1asset hai validator trả304/body0. Hai directoryGET thực trả303, khônglisting nhưng **chưa đạt yêu cầu403/404**. IP LAN đúng user172.17.11.124:443 từ chối kết nối, chỉ bằng chứng gián tiếp loopback-bind. Chi tiết [PHASE14_APACHE_EXTRA_VERIFY.md](PHASE14_APACHE_EXTRA_VERIFY.md). Các mục chưa kiểm bên dưới là lịch sử31/10, xem report mới cho phạm vi cập nhật; shell/modal/TomSelect/DB vẫn chưa kiểm.

Ngày: 31/10/2026. Agent chạy Apache 2.4.69/PHP 8.3.36 portable tại `https://infracore.test`, DocumentRoot `D:/InfraCore`. Không DB ứng dụng hoặc sửa .htaccess. Cấu hình private đã giữ riêng theo quyền user; đã cho phép PHP login và kiểm lại các probe.

User gửi ảnh script hosts/CA thành công. Agent kiểm DNS → 127.0.0.1 và CA thumbprint `566D7A4E40821A44C5B53EED2DA0DA90F1AF4F38` có trong LocalMachine Root. Browser login đạt trong phạm vi bên dưới, chưa nghiệm thu production.

## Lệnh và giới hạn TLS

Chạy `.tools/check-apache-static.ps1` sau khi khởi động Apache console với config `D:/laragon/etc/apache2/httpd-infracore.conf`. Không service/UAC. Sau kiểm đã Ctrl+C dừng Apache; snapshot cuối không có httpd hoặc listener443/3307.

Curl mặc định ban đầu lỗi `CRYPT_E_NO_REVOCATION_CHECK (0x80092012)` vì CA local không có CRL/OCSP. Lượt curl dùng `--ssl-revoke-best-effort`: vẫn kiểm CA/hostname/date, chỉ bỏ qua việc thiếu thông tin thu hồi. Không -k, không tắt TLS toàn máy. `ssl_verify_result=0` không chứng minh đã kiểm thu hồi đầy đủ. Browser context dùng ignoreHTTPSErrors:false và tải HTTPS thành công, không cờ bỏ qua certificate.

GET không follow redirect. Asset body và results.json lưu trong `.tmp/apache-check-20261031`, ngoài Git/deploy. SHA-256 body đối chiếu source. Probe private output NUL, không lưu/in body, cookie hoặc HAR.

## Kết quả từng URL

| Nhóm | URL | GET | Content-Type | Redirect | Kiểm body/hiện hữu | Kết quả |
|---|---|---|---|---|---|---|
|asset|`https://infracore.test/assets/ita/vendor/bootstrap-icons/1.13.1/font/bootstrap-icons.min.css`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/vendor/bootstrap-icons/1.13.1/font/fonts/bootstrap-icons.woff2?e34853135f9e39acf64315236852cd5a`|200|font/woff2|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/vendor/tom-select/2.4.3/tom-select.bootstrap5.min.css`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/vendor/tom-select/2.4.3/tom-select.complete.min.js`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/vendor/swiper/11.2.10/swiper-bundle.csp.min.css`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/vendor/swiper/11.2.10/swiper-bundle.min.js`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/css/ita-icons.css?v=20261030-1`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/css/ita-tom-select.css?v=20261030-1`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/js/ita-tom-select.js?v=20261030-1`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/css/ita-swiper.css?v=20261030-1`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/js/ita-swiper.js?v=20261030-1`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/js/motion/ita-scroll.js?v=20261030-1`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/js/motion/ita-core.js?v=20261027-themes`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/css/ita-motion.css?v=20261030-motion1`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/vendor/bootstrap/5.3.8/bootstrap.min.css`|200|text/css|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/vendor/bootstrap/5.3.8/bootstrap.bundle.min.js`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/fonts/inter/InterVariable.woff2`|200|font/woff2|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/js/ita-appearance.js?v=20261027-1`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/js/ita-login.js`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|asset|`https://infracore.test/assets/ita/js/motion/ita-login.js?v=20261023-12`|200|text/javascript|Không|SHA-256 body = source|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/docs/PHASE14_GUIDE_TEXT.md`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/tests/ita_ui_swiper_browser.js`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/.git/HEAD`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/tmp/ui-libs-preflight/verified-packages.json`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/.tmp/phase14-preview18767/index.html`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/.tools/pw-ui.ps1`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/includes/config.inc.php`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/includes/constant.inc.php`|403|text/html; charset=iso-8859-1|Không|File hiện hữu; deny trước PHP|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/includes/ita_database.local.php`|403|text/html; charset=iso-8859-1|Không|File không có; không suy policy từ riêng dòng này|Đạt trong phạm vi GET/curl|
|probe|`https://infracore.test/.env`|403|text/html; charset=iso-8859-1|Không|File không có; không suy policy từ riêng dòng này|Đạt trong phạm vi GET/curl|

## Phần chưa kiểm

- 20 asset đạt status/MIME/body; 10 probe403. .env không hiện hữu nên không coi riêng dòng này là bằng chứng đã che file thật.
- Chưa HEAD, truy cập ngoài loopback, directory listing thực tế, cache304, đăng nhập/session theo vai trò hoặc quyền ứng dụng.
- includes/ita_database.local.php đã chuyển nguyên file, không đọc nội dung, sang D:/laragon/private/ita_database.local.php.saved-20261031 theo user duyệt; ACL chỉ PC. Env vhost host127.0.0.1/port3307/user rỗng, không cấu hình DB ứng dụng. Không sửa PHP dự án.
- Require local, AllowOverride All, Options -Indexes, Listen127.0.0.1:443 và deny sensitive đặt trong D:/laragon; không sửa .htaccess/ita_mode hoặc mở cổng80.
- Không kết nối/dừng/gỡ mysqld3306. MariaDB3307 đã dừng từ lượt kiểm instance trước. Không DB ứng dụng/ZIP/upload/push/merge/deploy.


## Browser login thật — 29/29 kiểm tra đạt

Lệnh `.tools/pw-ui.ps1 -s=ita-apache run-code --filename=.tmp/apache-login-browser.js`; Chrome hiện có, context mới ẩn danh, ignoreHTTPSErrors:false, không route mock dữ liệu. Guard chỉ chặn POST/method ghi và không có lần ghi nào bị yêu cầu. GET login200, text/html UTF-8, PHP/Smarty thật; CSRF server có giá trị nhưng không log giá trị. Cảnh báo chưa cấu hình DB trên UI là đúng dự kiến, không đăng nhập.

CSP hiệu lực HTML: `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`.

| Kiểm | Kết quả |
|---|---|
|Anonymous GET login HTTP200|Đạt|
|HTML MIME|Đạt|
|Effective HTML CSP explicitly restricts fonts/scripts to self|Đạt|
|Real login form visible|Đạt|
|Server-generated CSRF present, value not logged|Đạt|
|Login Swiper initializes and autoplay runs|Đạt|
|Autoplay advances a real slide|Đạt|
|Hover pauses autoplay|Đạt|
|Focus pauses autoplay|Đạt|
|Stop button records explicit pause|Đạt|
|Previous button accessible name|Đạt|
|Next button accessible name|Đạt|
|Reduced motion hides autoplay controls|Đạt|
|Reduced motion leaves all feature cards readable|Đạt|
|Reduced motion remains static beyond autoplay interval|Đạt|
|No horizontal overflow at 1366|Đạt|
|Form bounds at 1366|Đạt|
|No horizontal overflow at 768|Đạt|
|Form bounds at 768|Đạt|
|No horizontal overflow at 390|Đạt|
|Form bounds at 390|Đạt|
|Custom arrows have no Swiper default icon classes|Đạt|
|No fallback WOFF or slide image requests|Đạt|
|Browser requested icon WOFF2|Đạt|
|Icon font available to browser|Đạt|
|All requests remain same origin|Đạt|
|No POST or other writes attempted|Đạt|
|No HTTP asset/document errors|Đạt|
|No Console warning/error/pageerror including CSP|Đạt|

Log: `.tmp/apache-check-20261031/login-browser.log`. Screenshots reduced-motion 1366/768/390 cùng thư mục, đã mở xem cả ba; form và nội dung đọc được, không overflow ngang. Chưa kiểm modal Hướng dẫn nhanh/Tom Select trong shell vì cần session/DB riêng. Không sửa selector/assertion của test cũ; test QA local mới không thay hồi quy auth/CSRF/version/payload. Lượt gọi test đầu sai chữ ký callback CLI (browser undefined); sửa thành page.context().browser(), không đổi sản phẩm hoặc assertion để đạt.

Đã đóng browser ita-apache và dừng Apache bằng Ctrl+C sau kiểm. Chưa đăng nhập hoặc tạo/kết nối DB ứng dụng. ita_phase02_browser vẫn chưa chạy.
