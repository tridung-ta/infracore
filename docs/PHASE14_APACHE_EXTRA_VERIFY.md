# Apache local — HEAD, thư mục, cache và IP LAN

**Quyết định user02/11/2026 sau báo cáo:** directory303 «không body, không lộ listing, khác kỳ vọng 403/404, chấp nhận». Đây là chấp nhận sai khác, không thay status303 thành403/404 hoặc thay raw evidence; các dòng “chưa đạt status yêu cầu” bên dưới giữ lịch sử trước quyết định này. Không sửa server rule/.htaccess.

Ngày: 02/11/2026. Source HEAD `ca9dcefc33feba928b64489dc71d1edbeba6cc56` cùng working diff tài liệu. Apache2.4.69/PHP8.3.36 portable, DocumentRoot `D:/InfraCore`, vhost `https://infracore.test`, chỉ Listen127.0.0.1:443. Không DB ứng dụng, POST/login, thay PHP/SQL/.htaccess hoặc rule server trong lượt bổ sung này.

## Lệnh và cách đo

Khởi động Apache console bằng đường dẫn đầy đủ với config `D:/laragon/etc/apache2/httpd-infracore.conf`; `httpd -t` trước đó: Syntax OK. Chạy:

```powershell
$env:PYTHONDONTWRITEBYTECODE='1'
python -X utf8 'D:\InfraCore\.tmp\apache-extra-checks.py'
```

Helper test-only dùng socket TCP127.0.0.1:443 + Python ssl.create_default_context, hostname infracore.test, check_hostname=true/CERT_REQUIRED. Không bypass certificate hoặc follow redirect. Đọc raw HTTP đến Connection:close, tách header/body để đo body HEAD thực tế (không chỉ dựa curl -I bỏ body). Python dùng CA tin cậy Windows; chưa bật kiểm CRL/OCSP đầy đủ. Chỉ lưu status/header/body-size và listing marker, không lưu body private/cookie. Raw safe results `.tmp/apache-extra-20261102/results.json`, ngoài Git/deploy.

## HEAD ba tài nguyên đại diện

| URL | HEAD status | Content-Type | Content-Length header | Body thực nhận | Kết quả |
|---|---|---|---|---|---|
| `https://infracore.test/assets/ita/css/ita-icons.css?v=20261030-1` | 200 | text/css | 343 | 0 byte | Đạt |
| `https://infracore.test/assets/ita/js/ita-swiper.js?v=20261030-1` | 200 | text/javascript | 3674 | 0 byte | Đạt |
| `https://infracore.test/assets/ita/vendor/bootstrap-icons/1.13.1/font/fonts/bootstrap-icons.woff2?e34853135f9e39acf64315236852cd5a` | 200 | font/woff2 | 134044 | 0 byte | Đạt |

Content-Length HEAD mô tả representation nếu GET, không phải body HEAD đã truyền. Không yêu cầu HEAD login200; login contract chỉ GET/POST ở lượt trước.

## Directory listing — chưa đạt status yêu cầu

| GET URL | Status thật | Location | Body | Listing marker | Kết quả |
|---|---|---|---|---|---|
| `https://infracore.test/assets/ita/vendor/` | **303** | /admin.php?op=ita&notice=legacy_hidden | 0 byte | Không thấy | **Không đạt yêu cầu403/404** |
| `https://infracore.test/assets/ita/css/` | **303** | /admin.php?op=ita&notice=legacy_hidden | 0 byte | Không thấy | **Không đạt yêu cầu403/404** |

Không follow redirect. Không thấy lộ danh sách tệp, nhưng **không gọi303 là PASS** và không suy Options -Indexes đã được kiểm độc lập: .htaccess hiện rewrite đường dẫn không phải asset cho phép về admin.php, project_gate/ita_mode quyết định redirect legacy_hidden. Cấu hình local có Options -Indexes nhưng đường dẫn này chưa tới tình huống autoindex như kiểm mong muốn. Không sửa .htaccess/ita_mode hoặc thêm deny vào vhost để làm lượt kiểm này đạt. Muốn403/404 cần review phạm vi rule riêng; host/source allowlist không được suy đạt từ vhost local đã bổ sung rule trong lượt cài trước.

## Cache304

Asset: `https://infracore.test/assets/ita/css/ita-icons.css?v=20261030-1`. GET đầu200, text/css, body343byte, Cache-Control max-age=604800. Header thật:

```text
ETag: "157-65f07a8e6c737"
Last-Modified: Fri, 30 Oct 2026 04:59:23 GMT
```

| Request điều kiện độc lập | Status | Body | Kết quả |
|---|---|---|---|
| If-None-Match: "157-65f07a8e6c737" | 304 | 0 byte | Đạt |
| If-Modified-Since: Fri, 30 Oct 2026 04:59:23 GMT | 304 | 0 byte | Đạt |

Chỉ chứng minh conditional GET của một asset trên Apache local. Không chứng minh cache invalidation/CDN/production, HEAD mọi URL hoặc mọi key v đều đúng.

## Require local và IP LAN — bằng chứng gián tiếp

User xác nhận IP LAN chính **172.17.11.124**, subnet255.255.0.0 (/16), gateway172.17.11.1. Kết quả thực đã có trước khi user xác nhận: socket.connect **172.17.11.124:443** bị từ chối với WinError10061, không HTTP response. Vì Apache chỉ Listen127.0.0.1:443, đây là bằng chứng gián tiếp cổng không nhận kết nối tại IP LAN; **không phải HTTP403 chứng minh Require local đã từ chối client ngoài máy**. Chưa dùng máy LAN khác, không mở listener LAN để test hoặc đổi firewall.

Host address enumeration còn trả26.76.97.158; connect cổng443 địa chỉ này cũng bị từ chối. Không coi đây là IP LAN chính hoặc suy loại adapter khi chưa xác minh. Dùng172.17.11.124 làm địa chỉ chính trong báo cáo theo user, không sửa DNS/network của Windows.

## Kết thúc và giới hạn

Apache đã Ctrl+C dừng sau kiểm; không mở MariaDB hoặc tác động3306. Lượt này có3HEAD đạt,2conditionalGET đạt,1GET200 khởi tạo validator,2directoryGET không đạt,2network-connect bị từ chối (chỉ1IP LAN chính). Không gom thành “10/10PASS”.

Từ lượt31/10:20assetGET và10probe403, browserlogin29/29 vẫn là bằng chứng lịch sử riêng; không tự nhận đã chạy lại các bộ đó trong lượt02/11. Shell/modal/Tom Select/session/quyền/DB ứng dụng/host production vẫn chưa kiểm. Không ZIP/upload/push/merge/deploy.
