# Phase 14 — Checklist Apache Laragon, đã kiểm một phần

**Quyết định user02/11/2026:** chấp nhận directory303 trong trạng thái đã đo: không body/không listing, khác kỳ vọng403/404. Không gọi đây là đã đo403/404 hoặc sửa assertion/rule để đổi kết quả. Các mục DB sau đây user tự chạy SQL theo docs/sql-manual; agent không kết nối/chạySQL/dùngcredential.

**Bổ sung02/11/2026:** đã có HEAD3asset/body0 và conditionalGET304cho1asset. DirectoryGET vendor/css trả303, khônglisting nhưng **chưa đạt403/404**, không sửa rule. LANchính172.17.11.124:443 connectionrefused khi chỉListen127.0.0.1; chưa kiểm trực tiếp Require local bằngHTTPtừmáykhác. Report [PHASE14_APACHE_EXTRA_VERIFY.md](PHASE14_APACHE_EXTRA_VERIFY.md). Không dùng trạng thái HEAD/cache “chưa chạy” lịch sử để thay kết quả mới.

**Cập nhật mới nhất 31/10/2026:** sau user cho phép giữ riêng private config, đã GET login200 và Playwright **29/29 đạt** trên Apache HTTPS thật: CSP không warning, WOFF2, Swiper pause/autoplay, reduced-motion tĩnh, bounds1366/768/390. Không bypass browser certificate, không POST/DB ứng dụng. Chạy lại20asset+10probe vẫn đạt; Apache/browser đã dừng. **Shell modal/Tom Select/session/quyền/DB/host production chưa kiểm.** Báo cáo chi tiết dùng link bên dưới; không áp các trạng thái “login chưa chạy/PHP tạm chặn” lịch sử cho lượt mới nhất.

**Cập nhật 31/10/2026:** user cài hosts/CA, agent kiểm Apache HTTPS local bằng curl: **20 asset đạt200/MIME/body khớp source, 10 probe nhạy cảm403**, Apache đã dừng. Chi tiết từng URL và giới hạn: [PHASE14_APACHE_STATIC_VERIFY.md](PHASE14_APACHE_STATIC_VERIFY.md). Curl dùng `--ssl-revoke-best-effort` cho CA local thiếu CRL/OCSP, không -k. **Login/Console CSP/reduced-motion/DB ứng dụng/host production chưa kiểm.** Các dòng “chưa chạy” trong checklist gốc bên dưới giữ bối cảnh trước lượt này; không dùng làm báo cáo kết quả hiện tại. Vhost đã dựng theo quyền cài local mới, không sửa .htaccess/ita_mode dự án; PHP ứng dụng tạm chặn để tránh đọc cấu hình private có sẵn.

Ngày: 30/10/2026. **Chỉ soạn checklist; kiểm Apache/HTTPS/MIME/CSP/DB/host: chưa chạy.** Không sửa PHP, DB, `.htaccess` hoặc server config trong nhiệm vụ này.

## 1. Điều kiện và địa chỉ kiểm

Vhost dự kiến: **`https://infracore.test`**, DocumentRoot `D:\InfraCore`, chỉ local và phải có **`Require local`** hiệu lực cho vhost/Directory. Đây là tên đã đề xuất trong LOCAL_RUN, **chưa được xác nhận đang tồn tại**. User sẽ cài Laragon tại `D:\laragon`; agent không cài hoặc đổi cấu hình. Khi user chọn tên khác, thay origin trong checklist, giữ nguyên path/query và ghi origin thật vào kết quả.

Trước khi kiểm: xác nhận process/cổng Apache, đúng DocumentRoot/source commit và certificate được tin cậy. Không dùng `ignoreHTTPSErrors` để che certificate sai. Xác nhận PHP/Smarty/session/temp của môi trường local ghi trong `D:\InfraCore` trước khi mở HTML; môi trường shell dưới đây không tự đổi biến của một Apache đã chạy sẵn. Không đọc/dùng credential host hoặc mở login bằng tài khoản thật.

User tự xác nhận ITA mode đang bật và legacy tắt, Apache áp `.htaccess`/`ita_mode` đúng. Không tự tạo/sửa marker hoặc rule để làm bài kiểm đạt. Nếu chưa sẵn sàng thì ghi bị chặn, vẫn có thể kiểm file tĩnh phù hợp; preview Node 18767 không thay thế kiểm Apache.

## 2. Giữ mọi output công cụ trong workspace

Chạy trong PowerShell dành riêng cho lượt kiểm; các biến chỉ có hiệu lực với tiến trình con khởi động từ shell này. Không thay HOME/CODEX_HOME hoặc cấu hình toàn máy.

```powershell
Set-Location -LiteralPath 'D:\InfraCore'
$taskRoot = 'D:\InfraCore'
$taskDirs = @(
  '.tmp/process', '.tmp/apache-check', '.tmp/pw-daemon',
  '.tmp/pw-cache', '.tmp/pw-output', '.tmp/pw-profile',
  '.tmp/chrome-cache', '.tools/npm-cache', '.tools/npm-prefix',
  '.tools/playwright-browsers', '.tools/localappdata',
  '.tools/appdata', '.tools/cache'
)
foreach ($taskDir in $taskDirs) {
  New-Item -ItemType Directory -Force -Path (Join-Path $taskRoot $taskDir) | Out-Null
}
$env:TEMP = Join-Path $taskRoot '.tmp/process'
$env:TMP = $env:TEMP
$env:TMPDIR = $env:TEMP
$env:npm_config_cache = Join-Path $taskRoot '.tools/npm-cache'
$env:npm_config_prefix = Join-Path $taskRoot '.tools/npm-prefix'
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $taskRoot '.tools/playwright-browsers'
$env:PWTEST_DAEMON_SESSION_DIR = Join-Path $taskRoot '.tmp/pw-daemon'
$env:PWTEST_CACHE_DIR = Join-Path $taskRoot '.tmp/pw-cache'
$env:PLAYWRIGHT_MCP_OUTPUT_DIR = Join-Path $taskRoot '.tmp/pw-output'
$env:LOCALAPPDATA = Join-Path $taskRoot '.tools/localappdata'
$env:APPDATA = Join-Path $taskRoot '.tools/appdata'
$env:XDG_CACHE_HOME = Join-Path $taskRoot '.tools/cache'
$env:PYTHONDONTWRITEBYTECODE = '1'
$env:NO_UPDATE_NOTIFIER = '1'
$env:CI = '1'
```

Không chạy npm/npx install hoặc tải browser trong bước này. Có thể đọc executable/runtime sẵn có trên C, nhưng profile/cache/log/file tải mới phải ở workspace. Playwright cần launch config chỉ rõ `userDataDir=D:/InfraCore/.tmp/pw-profile`, `outputDir=D:/InfraCore/.tmp/pw-output` và disk cache `D:/InfraCore/.tmp/chrome-cache`; không dùng profile trình duyệt cá nhân. `.tmp/pw-ui.json` và `.tools/pw-ui.ps1` hiện là helper local ignored, không phải dependency deploy hoặc file portable có trong Git. Công cụ không kiểm soát được nơi ghi thì dừng và báo; không di chuyển/xóa file sẵn có ngoài workspace.

## 3. Cách kiểm từng URL

Mở DevTools → Network, bật **Preserve log**, **Disable cache** khi DevTools mở; dùng reload mới để các asset trả200 thay vì304. Kiểm cột Status/Type, Request URL, Response Headers và Response/Preview. Dùng request GET thực; với **asset tĩnh**, nếu kiểm HEAD riêng thì status/Content-Type phải tương ứng và không có body. Không suy từ tên đuôi hoặc chỉ từ HTTP200.

Mỗi dòng dưới đây có mong đợi riêng; charset có thể được bổ sung. Với JS, `text/javascript` hoặc `application/javascript` được chấp nhận. **Mọi asset phải không 3xx/Location, không HTML/login/error page**, kể cả trường hợp status200. Ghi mỗi URL một kết quả trong bảng cuối. Chưa chạy dòng nào trên Apache.

### 3.1. Ba thư viện mới

| URL chính xác theo source | Status mong đợi | Content-Type mong đợi | Nội dung/quan sát |
|---|---|---|---|
| `https://infracore.test/assets/ita/vendor/bootstrap-icons/1.13.1/font/bootstrap-icons.min.css` |200|text/css|CSS upstream, không HTML/redirect; Sources/Initiator trỏ template |
| `https://infracore.test/assets/ita/vendor/bootstrap-icons/1.13.1/font/fonts/bootstrap-icons.woff2?e34853135f9e39acf64315236852cd5a` |200|font/woff2|URL đầy đủ từ CSS upstream; dữ liệu font WOFF2, không HTML/redirect; Initiator là icon CSS |
| `https://infracore.test/assets/ita/vendor/tom-select/2.4.3/tom-select.bootstrap5.min.css` |200|text/css|Theme Bootstrap5, không HTML/redirect; chỉ cần trên shell dùng select |
| `https://infracore.test/assets/ita/vendor/tom-select/2.4.3/tom-select.complete.min.js` |200|text/javascript hoặc application/javascript|Standalone complete, không HTML/redirect; không jQuery |
| `https://infracore.test/assets/ita/vendor/swiper/11.2.10/swiper-bundle.csp.min.css` |200|text/css|Bản dẫn xuất có provenance; không còn font-face data; không HTML/redirect |
| `https://infracore.test/assets/ita/vendor/swiper/11.2.10/swiper-bundle.min.js` |200|text/javascript hoặc application/javascript|Bundle upstream, không HTML/redirect |

Không nạp `swiper-bundle.min.css` raw để chạy app: bản này chỉ giữ đối chiếu source, có1datafont gây cảnh báo CSP. Không test việc phục vụ LICENSE như asset UI. Không yêu cầu WOFF fallback; nếu Network thật sự yêu cầu `.woff` thì dừng phần phụ thuộc và báo, không sửa allowlist/CSS upstream Bootstrap Icons âm thầm.

### 3.2. Adapter ITA và motion

| URL chính xác theo source | Status mong đợi | Content-Type mong đợi | Nội dung/quan sát |
|---|---|---|---|
| `https://infracore.test/assets/ita/css/ita-icons.css?v=20261030-1` |200|text/css|CSS ITA, không HTML/redirect |
| `https://infracore.test/assets/ita/css/ita-tom-select.css?v=20261030-1` |200|text/css|Ánh xạ token, không HTML/redirect |
| `https://infracore.test/assets/ita/js/ita-tom-select.js?v=20261030-1` |200|text/javascript hoặc application/javascript|Ngưỡng và lifecycle, không HTML/redirect |
| `https://infracore.test/assets/ita/css/ita-swiper.css?v=20261030-1` |200|text/css|Style login/modal, không HTML/redirect |
| `https://infracore.test/assets/ita/js/ita-swiper.js?v=20261030-1` |200|text/javascript hoặc application/javascript|Khởi tạo ngoài template, không HTML/redirect |
| `https://infracore.test/assets/ita/js/motion/ita-scroll.js?v=20261030-1` |200|text/javascript hoặc application/javascript|IntersectionObserver/rAF, không HTML/redirect; có trên shell, không bắt buộc trên login |
| `https://infracore.test/assets/ita/js/motion/ita-core.js?v=20261027-themes` |200|text/javascript hoặc application/javascript|Cờ/motion hiện có, không HTML/redirect |
| `https://infracore.test/assets/ita/css/ita-motion.css?v=20261030-motion1` |200|text/css|Cache key dùng chung layout/login; không HTML/redirect. Key mới khác cả hai key cũ, query v không bị bỏ |

### 3.3. Dependency nền và HTML đăng nhập

| URL chính xác theo source | Status mong đợi | Content-Type mong đợi | Nội dung/quan sát |
|---|---|---|---|
| `https://infracore.test/assets/ita/vendor/bootstrap/5.3.8/bootstrap.min.css` |200|text/css|CSS nền cùng phiên bản, không HTML/redirect |
| `https://infracore.test/assets/ita/vendor/bootstrap/5.3.8/bootstrap.bundle.min.js` |200|text/javascript hoặc application/javascript|Runtime modal; cần ở shell, không bắt buộc ở login; không HTML/redirect |
| `https://infracore.test/assets/fonts/inter/InterVariable.woff2` |200|font/woff2|Font nền đã có allowlist riêng; không HTML/redirect |
| `https://infracore.test/assets/ita/js/ita-appearance.js?v=20261027-1` |200|text/javascript hoặc application/javascript|Theme trước render, không HTML/redirect |
| `https://infracore.test/assets/ita/js/ita-login.js` |200|text/javascript hoặc application/javascript|Control đăng nhập hiện có, không HTML/redirect |
| `https://infracore.test/assets/ita/js/motion/ita-login.js?v=20261023-12` |200|text/javascript hoặc application/javascript|Motion login hiện có, không HTML/redirect |
| `https://infracore.test/admin.php?op=ita&act=login` |200 với phiên ẩn danh GET|text/html; charset=utf-8|Đúng trang “Đăng nhập InfraCore”, không chuyển sang legacy/dashboard; **HTML là mong đợi ở dòng này**, không phải asset |

Source `ItaApplication::login()` trả303 về dashboard khi đã đăng nhập. Để kiểm mong đợi200 ở dòng cuối, dùng profile/context ẩn danh riêng; không đánh dấu một redirect có session là lỗi static. Checklist HTML dùng **GET**, không yêu cầu HEAD200: login hiện chỉ xử lý GET/POST và HEAD có thể trả405 theo contract. Không POST login hoặc dùng DB trong lượt kiểm tài nguyên. Nếu HTML chưa render được vì môi trường/config chưa sẵn sàng, ghi blocked cùng status thật; không sửa PHP/config hoặc dựng endpoint thay thế để PASS.

CSS token/header khác còn được trang tải vẫn phải không lỗi Network; bảng này tập trung ba thư viện, adapter và dependency trực tiếp để nghiệm thu Phase14, không phải inventory đầy đủ của cả ứng dụng.

## 4. Console, CSP và hành vi trong DevTools

1. **Headers của Document login:** đọc mọi `Content-Security-Policy` hiệu lực, kể cả header Apache bổ sung. Source tại `modules/admin/ita.module.php:13` có `font-src 'self'` khai báo trực tiếp, `default-src 'none'`, `script-src 'self'`. Header cuối trên Apache chưa kiểm; nhiều policy cùng áp dụng có thể chặn dù một policy cho phép. Không sửa server/header.
2. **Console:** xóa log cũ rồi reload; không có font blocked, inline initializer, MIME/nosniff hoặc cảnh báo CSP. Nếu xuất hiện `data:application/font-woff`, kiểm Initiator/CSS xem có nạp nhầm raw Swiper CSS không. Ghi bằng chứng, không tắt assertion hoặc mở `font-src data:`.
3. **Network Font:** icon dùng WOFF2 cùng origin, có glyph; không request `.woff`, CDN hoặc ảnh SVG/WebP/PNG cho slide. Inline SVG không có URL request/MIME file. `.svg` file chỉ kiểm khi user mở gate riêng; MIME khi đó phải `image/svg+xml`.
4. **Reduced-motion:** DevTools → Command Menu → Show Rendering → Emulate CSS media feature `prefers-reduced-motion: reduce`, reload. Login tĩnh, không autoplay; modal chuyển ngay (speed0). Trở về no-preference rồi kiểm cờ bật/tắt hiện có, pause hover/focus và nút dừng. Không sửa biến global/product để che lỗi policy.
5. **Responsive:** Device Toolbar đặt1366/768/390, đo bounds/overflow của form, dropdown và modal, không chỉ nhìn ảnh. Kiểm keyboard/focus và tên aria. Save screenshot chỉ vào `.tmp/apache-check/`.
6. **Shell/modal/Tom Select:** chỉ kiểm khi có session local được phép từ một lượt HTTP/DB riêng. Modal shown→update, hide→keyboardoff, hidden→destroy; Tom Select chỉ bật khi>8lựa chọn; required/reset/name/value không đổi. Không mở DB để tạo dữ liệu/session cho checklist này. Nếu chưa có session hợp lệ, ghi chưa chạy phần này, vẫn kiểm asset URL trực tiếp.

Không lưu cookie, CSRF, password hoặc raw HAR chứa dữ liệu phiên vào Git/tài liệu. Chỉ ghi status/MIME/header policy đã lọc và log Console cần thiết; file raw nếu thực sự cần cũng chỉ lưu private trong `.tmp`.

## 5. Mẫu ghi kết quả, không tự điền PASS

| URL/kiểm | Origin/source/process thật | GET status | Content-Type | Redirect/HTML sai | Console/CSP | Ngày/người kiểm | Kết quả |
|---|---|---|---|---|---|---|---|
| Từng URL ở mục3, mỗi URL một dòng | Chưa xác nhận | Chưa chạy | Chưa chạy | Chưa chạy | Chưa chạy | Chưa có | Chưa chạy |

Ghi HEAD riêng nếu đã chạy, không suy từ GET. Nếu thiếu extension/MIME/CSP cần đổi: dừng phần phụ thuộc, báo user; riêng extension ảnh chỉ lập BE-GATE khi user nhắn riêng. Checklist không cấp quyền sửa host/server/config, chạy DB, đóng gói hoặc deploy.

## 6. Require local và bảo vệ DocumentRoot là workspace

**Chưa cấu hình/chưa kiểm.** Workspace chứa docs/tests/Git/cache/cấu hình riêng nên việc mở được trang đăng nhập chưa đủ chứng minh vhost an toàn. Trước khi user bắt đầu kiểm, cần xác nhận đúng Apache/vhost/Directory đang áp `Require local`, TLS đúng tên và không bị rule permissive khác làm rộng quyền truy cập.

Ví dụ phạm vi cần user review trong cấu hình Apache2.4 riêng của vhost; đây là minh họa, **không phải cấu hình agent đã ghi hoặc được phép tự áp**:

```apache
<Directory "D:/InfraCore">
    Require local
</Directory>
```

`Require local` giới hạn người truy cập, **không tự chặn file nhạy cảm đối với request local**. Cần kiểm thêm các URL dưới đây, không dùng quyền local để kết luận mọi file trong workspace đều được phép phục vụ. Xác nhận không có directory listing. Một GET loopback200 không đủ chứng minh client ngoài local bị chặn; ghi rõ phần kiểm truy cập từ ngoài local chưa chạy nếu chưa có bằng chứng.

### Probe bắt buộc khi DocumentRoot là D:\InfraCore

Các URL sau là tiêu chí kiểm **trên Apache**, chưa gửi request trong nhiệm vụ này. Dùng file đại diện có thật để kiểm policy;404 của một tên ngẫu nhiên không chứng minh file hiện hữu đã được bảo vệ. Không tạo/copy credential hoặc file private giả vào webroot để làm probe.

| Nhóm | URL đại diện | Kết quả bắt buộc | Trạng thái |
|---|---|---|---|
|docs|`https://infracore.test/docs/PHASE14_GUIDE_TEXT.md`|403 hoặc404; không lộ nội dung tài liệu|Chưa chạy |
|tests|`https://infracore.test/tests/ita_ui_swiper_browser.js`|403 hoặc404; không lộ source test|Chưa chạy |
|Git|`https://infracore.test/.git/HEAD`|403 hoặc404; không lộ ref/Git metadata|Chưa chạy |
|tmp cũ|`https://infracore.test/tmp/ui-libs-preflight/verified-packages.json`|403 hoặc404; không lộ artifact/metadata|Chưa chạy |
|.tmp|`https://infracore.test/.tmp/phase14-preview18767/index.html`|403 hoặc404; không phục vụ bản mock/private preview qua Apache|Chưa chạy |
|.tools|`https://infracore.test/.tools/pw-ui.ps1`|403 hoặc404; không lộ helper source|Chưa chạy |
|Cấu hình riêng|`https://infracore.test/includes/config.inc.php`|403 hoặc404; không lộ hoặc thực thi trực tiếp file cấu hình|Chưa chạy |
|Hằng số/cấu hình riêng|`https://infracore.test/includes/constant.inc.php`|403 hoặc404; không lộ hoặc thực thi trực tiếp file cấu hình|Chưa chạy |
|Cấu hình local ITA, nếu hiện hữu|`https://infracore.test/includes/ita_database.local.php`|403 hoặc404; không lộ hoặc thực thi trực tiếp file riêng|Chưa chạy; không giả định file có thật |
|Môi trường private, nếu hiện hữu|`https://infracore.test/.env`|403 hoặc404; không lộ secret|Chưa chạy; không tạo file để thử |

Kiểm cấu hình deny hiệu lực trước khi probe endpoint/file PHP riêng: không coi HEAD là cách tránh thực thi PHP. Nếu chưa xác nhận được đường dẫn bị chặn trước khi chạy file riêng thì ghi bị chặn và nhờ user review cấu hình, không tự gọi hoặc sửa rule/PHP. Lượt kiểm này không được mở kết nối DB.

Với các probe sensitive, **200, directory listing hoặc redirect30x đều không PASS**, kể cả redirect sang login. Body lỗi403/404 có thể là trang lỗi chung nhưng không được chứa file/source/secret. Nếu gặp200 hoặc lộ file, ghi status/URL và loại lỗi, dừng phần kiểm liên quan; không lưu body cấu hình hoặc cookie vào tài liệu/Git. Không tự sửa `.htaccess`, PHP, marker hoặc server config. Policy source hiện có không được mặc định là đã phủ hết các thư mục này; nếu thiếu deny thì báo để xử lý qua phạm vi server/BE được duyệt riêng.

## 7. Vhost thứ hai từ thư mục giải nén gói F11.5

**Chỉ thực hiện sau khi có gói CỘNG DỒN F11.5 được user cho phép tạo và kiểm, kèm manifest toàn bộ runtime đã review. Hiện chưa có quyền tạo gói, chưa tạo ZIP, chưa giải nén hoặc cấu hình vhost này.** Không dùng delta33file để giả lập một bản runtime đầy đủ.

Quy trình khi được giao riêng:

1. Chốt commit release cuối, provenance/dependency, manifest toàn runtime và hash gói được phép. Kiểm ZIP/paths/CRC/size/SHA theo F11.5 trước khi giải nén; không mang config/credential/dump/session/log/test/cache từ workspace sang runtime.
2. Chọn thư mục mới trong workspace, ví dụ `D:\InfraCore\.tmp\f11.5-host-sim\runtime`, chưa có dữ liệu cần giữ. Xác minh đường dẫn tuyệt đối/link và không ghi đè thư mục cũ. Chỉ giải nén gói được phép, giữ nguyên cấu trúc root theo manifest.
3. User review/cấu hình vhost HTTPS local thứ hai, tên dự kiến `https://infracore-package.test`, DocumentRoot trỏ đúng thư mục runtime vừa giải nén, **không trỏ lại source workspace**. Có `Require local` hiệu lực, certificate hợp lệ và không directory listing. Không tự đổi server config từ checklist này.
4. Đối chiếu lại inventory/hash trên cây giải nén với manifest toàn runtime. Các file docs/tests/.git/tmp/.tools/private phải bị loại khỏi gói theo đặc tả; không thêm chúng vào runtime chỉ để test deny.
5. Chạy lại các URL asset/login ở mục3 với origin thứ hai, giữ nguyên path/query; ghi process/source/gói/hash thực. Kiểm MIME, CSP và reduced-motion như mục4, không dùng kết quả vhost source thay thế.
6. Probe lại các nhóm sensitive ở mục6 trên origin thứ hai: phải403/404. Với file không nằm trong gói,404 chỉ chứng minh không có file đó, không tự chứng minh deny policy nếu file xuất hiện về sau. Ghi riêng bằng chứng cấu hình và kiểm file hiện hữu phù hợp, không chèn secret để thử.
7. Chỉ kiểm tài nguyên/giao diện không DB nếu chưa có xác nhận DBlocal riêng. Không tự chạy migration/seed/đăng nhập bằng tài khoản thật hoặc dùng cấu hình host. Record mọi bước chưa chạy; không gọi đây là nghiệm thu production.

Đây là mô phỏng host bằng source đã đóng gói có kiểm chứng. Nó không cấp quyền đóng gói, upload hoặc deploy, và không thay thế smoke test host thực khi user triển khai sau này.

## 8. Ghi kết quả Apache do user gửi

Hiện **chưa nhận kết quả Apache**; không điền PASS hoặc tạo đoạn trích dẫn kết quả giả. Khi user gửi, ghi nguyên văn vào PROGRESS dưới nhãn chính xác:

**«kiểm trên Apache local, DB chưa dùng»**

Giữ nguyên câu chữ, status/error, URL và thời điểm user cung cấp trong khối trích dẫn; phần nhận xét/đối chiếu của agent đặt riêng, không viết lại đoạn gốc thành “đã nghiệm thu”. Ghi đây là kết quả user cung cấp, không suy thành agent đã tự chạy, đã kiểm DB hoặc đã nghiệm thu host production. Nếu có mục chưa kiểm thì tiếp tục giữ trạng thái chưa chạy cho mục đó.
