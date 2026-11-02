# Môi trường local — runtime sẵn sàng, chờ hosts/trust và kiểm HTTP

Ngày kiểm: 31/10/2026. Nhánh `feature/ita-ui-libs`.

## Điều chỉnh02/11/2026 — mọi SQL do user tự chạy

Agent không kết nối DB, không chạy SQL hoặc dùng credential. [sql-manual/README.md](sql-manual/README.md) là bộ copy-paste thủ công L/H, chưa thực thi; browserfixture mới cũng chưa chạy. Hướng dẫn đổi temp ở [LOCAL_PHP_TEMP_MANUAL.md](LOCAL_PHP_TEMP_MANUAL.md), chưa sửa ini. User đã chấp nhận directory303 không body/không listing, khác kỳ vọng403/404; không đổi rawstatus hoặc rule. Kết quả PHP83 16/16,0deprecation là bằng chứng lượt trước, không chạy lại trong lượt soạn này.

## Cập nhật02/11/2026 — bổ sung no-DB

User xác nhận IP LAN172.17.11.124, mask255.255.0.0, gateway172.17.11.1. Kết nối IP này:443 bị từ chối; chỉ bằng chứng gián tiếp Listen127.0.0.1, chưa kiểm HTTPRequire local từ máy khác. Không coi26.76.97.158 được host enumeration trả về là IP LAN chính.

HEAD3asset đạt200/MIME/body0; hai conditionalGET riêng If-None-Match và If-Modified-Since của ita-icons.css đạt304/body0. **DirectoryGET vendor/ và css/ trả303, không cólisting nhưng chưa đạt403/404**; không sửa vhost/.htaccess để đổi kết quả. Apache đã dừng. Report [PHASE14_APACHE_EXTRA_VERIFY.md](PHASE14_APACHE_EXTRA_VERIFY.md).

PHP8.3.36 S26 chạy trước756checks, dummy/defaultbcryptcost10.16bộunit/scripted/export exit0 và deprecation0/0; đối chiếu8.5.10 cùngsource có219sự kiệnE_DEPRECATED/0E_USER_DEPRECATED, vẫn exit0sau cấu hìnhGD test-only. Report [PHP83_RETEST_20261102.md](PHP83_RETEST_20261102.md). Stage/importtest cần temp ngoàiDocumentRoot: dùng flagsys_temp_dir=D:/laragon/tmp/php-unit, chưa đổi php.iniApache để chạyDB/import. Không sửa code guard.

Chỉ liệt kê tên thấy `ita_database.local.php.saved-20261031` trong D:\laragon\private; xác nhận nguồn là file local đã chuyển nguyên, **không kết luận credential bên trong làlocal/host** khi không đọc nội dung. User không gửi file/nội dung. Kế hoạchDBchưachạy tại [LOCAL_DB_BRING_UP.md](LOCAL_DB_BRING_UP.md); vẫn cần câu xác nhận đúngtênDBtrước mọi kết nốiứng dụng/schema/user/grant/import/migration/seed.

## Trạng thái cuối lượt — login/browser Apache local đạt, chưa DB ứng dụng

User đã cho phép tiếp tục, gồm giữ riêng cấu hình private đã đề xuất. Đã chuyển nguyên file `D:\InfraCore\includes\ita_database.local.php` (không tracked Git) sang **`D:\laragon\private\ita_database.local.php.saved-20261031`**, không đọc/in nội dung, không ghi đè file backup. Đã kiểm absolute path/reparse point, ACL thư mục và file chỉ tài khoản PC. Không sửa nội dung PHP hoặc cấu hình host. Không tự phục hồi file này khi mở server; việc phục hồi về sau phải được giao riêng để tránh nạp nhầm credential.

Đã bỏ riêng block deny mọi PHP tạm trong vhost D:\laragon, giữ Require local/AllowOverride All/Options -Indexes và deny toàn bộ đường dẫn sensitive. `httpd -t` Syntax OK. Apache khởi động console, GET login thật trả **200, text/html; charset=utf-8**. App không có private config ở vị trí cũ; vhost cấu hình host127.0.0.1/port3307, user/password rỗng. UI hiển thị cảnh báo chưa cấu hình DB đúng dự kiến. Không POST/login hoặc kết nối DB ứng dụng.

**Playwright CLI: 29/29 kiểm tra đạt** với Chrome context mới ẩn danh, `ignoreHTTPSErrors:false`: CSP HTML hiệu lực, font WOFF2/glyph, autoplay thực chuyển slide, pause hover/focus/nút dừng, tên accessible của mũi tên, reduced-motion hủy Swiper và giữ tĩnh hơn6giây, không overflow/form bounds1366/768/390, không request ngoài origin hoặc Console warning/error/CSP. Đã mở xem cả ba screenshot; không dùng Node preview để thay Apache. Chưa kiểm modal/Tom Select trong shell hoặc vai trò/auth vì cần session/DB riêng.

Đã chạy lại static/probe sau khi mở PHP: **20 asset200/MIME/hash +10 probe403**. Đường dẫn private cũ nay không có file; không suy403 của file vắng mặt thành bằng chứng che file hiện hữu. Deny includes/config/constant vẫn403 cho file có thật, trước PHP. Log/report: [PHASE14_APACHE_STATIC_VERIFY.md](PHASE14_APACHE_STATIC_VERIFY.md). Curl dùng best-effort revocation như đã nêu; browser không bypass chứng chỉ.

Đã đóng session browser `ita-apache`, Ctrl+C dừng Apache và xác minh không httpd/listener443/3307. Chưa tạo DB/tài khoản ứng dụng, migration/seed hoặc chạy ita_phase02_browser. Không ZIP/upload/push/merge/deploy. File cấu hình/vhost/khóa và backup private chỉ nằm trên D. Không có ghi ngoài D mới do agent trong lượt này; hosts/root trust là thay đổi user đã tự chạy ở lượt trước. Các mục bên dưới giữ lịch sử.

## Kiểm HTTPS tài nguyên — cập nhật sau user cài hosts/CA

User tự chạy script trong PowerShell Administrator và gửi ảnh với kết quả (chép từ ảnh, không phải agent chạy script):

```text
Subject                                                  Thumbprint
O=InfraCore Local, CN=InfraCore Local Laragon CA 566D7A4E40821A44C5B53EED2DA0DA90F1AF4F38
Hosts mapping and exact InfraCore local CA are installed. No server was started.
```

Agent kiểm lại: infracore.test phân giải 127.0.0.1, CA thumbprint trên có trong LocalMachine Root. Do user đã chạy, các thay đổi ngoài D **đã được user báo thực hiện** là hosts Windows và đúng CA trong machine root store như script mô tả; agent không chạy script admin, không UAC/runas hoặc tự ghi hai nơi đó.

Agent khởi động riêng Apache console loopback rồi chạy `.tools/check-apache-static.ps1`: **20 asset GET200 đúng MIME/body SHA-256 khớp source; 10 probe sensitive GET403**. Không follow redirect hoặc lưu body private. Đã Ctrl+C dừng Apache; snapshot cuối không httpd hoặc LISTENING443/3307. Báo cáo từng URL: [PHASE14_APACHE_STATIC_VERIFY.md](PHASE14_APACHE_STATIC_VERIFY.md), raw an toàn trong `.tmp/apache-check-20261031/results.json`.

Curl mặc định ban đầu lỗi `CRYPT_E_NO_REVOCATION_CHECK`; lượt kiểm dùng `--ssl-revoke-best-effort` vì CA local không có CRL/OCSP. Vẫn kiểm chain/hostname/date, không -k, không tắt TLS toàn máy; không tuyên bố đã kiểm thu hồi đầy đủ hoặc trust browser. Login/Console CSP/Swiper/reduced-motion **chưa chạy**: PHP ứng dụng còn deny, chưa xử lý file cấu hình private trước bootstrap. Không DB ứng dụng/migration/seed/đăng nhập. Các trạng thái chờ hosts/trust bên dưới là lịch sử đã được cập nhật ở mục này.

## Cập nhật mới nhất — ACL đã xác minh, cấu hình runtime đạt

User cung cấp `whoami /user` và `icacls`: tài khoản `LAPTOP-RE9J73A8\PC`, SID `S-1-5-21-1129229399-3213012311-3838746566-1001`; cả `.tmp\private` và `D:\laragon\etc\ssl\private` chỉ có user này `(OI)(CI)(F)`. Agent đọc lại ACL bằng tài khoản host: owner đúng PC, DACL protected, đúng một Allow FullControl cho SID này. Helper đã đổi sang **chỉ xác minh**, không gọi Set-Acl lại. Lỗi quyền cũ không còn chặn.

### Kết quả đã chạy

| Kiểm | Kết quả thật |
|---|---|
| PHP CLI | 8.3.36 ZTS x64 VS16; `-m` đủ mysqli/mysqlnd/openssl/mbstring/zip/fileinfo/dom/xml/zlib/gd |
| Apache | 2.4.69 Win64 VS18; `httpd -f D:\laragon\etc\apache2\httpd-infracore.conf -t`: **Syntax OK** |
| Apache modules | `-M`: rewrite, ssl, headers, expires, php, access_compat đều nạp; MPM WinNT là static, không nạp file mod_mpm_winnt.so |
| HTTPS config | Chỉ `Listen 127.0.0.1:443`, vhost infracore.test, DocumentRoot D:/InfraCore, Require local, AllowOverride All, Options -Indexes; không HTTP Listen hoặc include auto-vhost |
| TLS | OpenSSL bundled verify leaf với CA: **OK**; SAN DNS infracore.test/IP 127.0.0.1; leaf hết hạn 31/10/2027 13:43:56 UTC; chưa kiểm trust trình duyệt |
| MariaDB | 10.6.28; datadir mới `D:\laragon\data\mariadb-10.6.28`; bootstrap exit 0, không tạo Windows service |
| Cổng MariaDB | Khi thử, netstat xác nhận **127.0.0.1:3307 LISTENING PID 24444**; mysqladmin ping: `mysqld is alive`; shutdown quản trị thành công và process đã exit |
| Trạng thái kết thúc lượt | Apache chưa khởi động. MariaDB mới đã dừng; snapshot cuối không có LISTENING 443/3307. Không tác động mysqld cũ/3306 |
| HTTP/Network/CSP/browser | **Chưa chạy**; chờ user thực hiện hosts/trust và xử lý điểm chặn private config trước login |

Đã khởi tạo **bảng hệ thống của instance mới**, không phải nghiệm thu DB ứng dụng. Cây datadir có mysql/performance_schema/sys và thư mục test mặc định do công cụ tạo; chưa tạo schema/tài khoản ứng dụng, migration hoặc seed. Chỉ kết nối quản trị instance mới để ping và shutdown, không truy vấn ứng dụng, không dùng credential host.

Mật khẩu root ngẫu nhiên đã lưu tại **`D:\InfraCore\.tmp\private\mariadb-root-3307.json`**. Client config quản trị cùng thư mục: `mariadb-root-client.ini`; bootstrap logs cùng thư mục private. Không in nội dung các file này ra chat hoặc Git. `icacls` file JSON xác nhận chỉ `PC:(I)(F)`.

### Cấu hình và helper thực

- PHP: `D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.ini`.
- Apache master: `D:\laragon\etc\apache2\httpd-infracore.conf`; vhost riêng `sites-enabled\infracore.test.conf`. Có deny các thư mục nhạy cảm trước PHP; **tạm deny mọi PHP** để không đọc file private ứng dụng đang tồn tại. Chưa gỡ deny hoặc gọi login. Nạp access_compat vì `.htaccess` cũ có `deny from all`; không sửa `.htaccess`.
- MariaDB config: `D:\laragon\etc\mysql\infracore-mariadb.ini`, host 127.0.0.1, port 3307, skip-networking=0, tmp/log/datadir trên D. `mysql_install_db.exe --config` sao chép template vào datadir/my.ini và thêm settings; đã kiểm datadir/port/bind trong file sinh ra.
- Helper init: `.tools/init-local-mariadb.ps1`, có guard không chạy khi datadir/secret đã tồn tại. **Không chạy lại init.** Lệnh thực dùng --datadir, --password (sinh trong bộ nhớ, không ghi giá trị vào tài liệu), --port=3307, --config, --silent; không --service/default-user/allow-remote-root-access.
- `usr/laragon.ini` ghi lựa chọn runtime dự kiến, tắt startup/auto-vhost; **chưa kiểm GUI có nhận các khóa này**. Không dùng GUI/Start All: lệnh đường dẫn đầy đủ/config riêng bên dưới là cách chạy có kiểm soát đã chọn. Không thay PHP/Node/Python/Git đang có trên máy.
- CA/key/leaf tạo bằng OpenSSL trong gói Laragon, không qua GUI; CA certificate public `D:\laragon\etc\ssl\infracore-root-ca.crt`, khóa chỉ trong `etc\ssl\private`. Chưa tin cậy Windows.

### Bước 5 — user tự chạy hosts/trust, agent chưa thực hiện

Script reviewable **`D:\InfraCore\.tools\enable-infracore-local-trust.ps1`** đã parse cú pháp đạt, **chưa chạy**. User tự mở PowerShell Administrator và chạy:

```powershell
& 'D:\InfraCore\.tools\enable-infracore-local-trust.ps1'
```

Script không tự nâng quyền. Nó kiểm SHA-256 fingerprint DER của CA phải đúng `1DD337953E3D960A4E8E5B43B2CCFD7A375576FDB6EC16B78DCB89E16B1DA720`, thumbprint `566D7A4E40821A44C5B53EED2DA0DA90F1AF4F38`, rồi:

1. Chỉ thêm `127.0.0.1 infracore.test` nếu chưa có trong `%SystemRoot%\System32\drivers\etc\hosts` (thông thường `C:\Windows\System32\drivers\etc\hosts`). Nếu tên đã trỏ IP khác thì dừng, không ghi đè. Không đổi DNS/proxy/firewall.
2. Chỉ import đúng CA vào `Cert:\LocalMachine\Root` nếu thumbprint chưa có. Đây là Windows machine root certificate store; thay đổi Registry `HKLM\SOFTWARE\Microsoft\SystemCertificates\ROOT\Certificates\566D7A4E40821A44C5B53EED2DA0DA90F1AF4F38` (Windows quản lý hive hệ thống, thông thường trên C). Không import private key, không mở trình duyệt/server.

Đây là hai thay đổi ngoài D **dự kiến do user thực hiện**, chưa ghi là đã xảy ra. Không bảo đảm được mọi dấu vết OS tự sinh; không gọi đây là audit toàn hệ thống.

### Khởi động/dừng sau khi được giao kiểm HTTP

Không đăng ký service/autostart. Apache chạy foreground trong PowerShell riêng, sau khi kiểm cổng 443 không bị chiếm:

```powershell
$env:TEMP='D:\InfraCore\.tmp\process'
$env:TMP=$env:TEMP
& 'D:\laragon\bin\apache\httpd-2.4.69-261002-Win64-VS18\bin\httpd.exe' -f 'D:\laragon\etc\apache2\httpd-infracore.conf' -t
# Chỉ khi Syntax OK và đúng quyền kiểm:
& 'D:\laragon\bin\apache\httpd-2.4.69-261002-Win64-VS18\bin\httpd.exe' -f 'D:\laragon\etc\apache2\httpd-infracore.conf'
```

Dừng console Apache bằng **Ctrl+C trong chính terminal đã chạy**, chờ process exit rồi kiểm 443 không còn listener của instance. Không dùng -k shutdown như với Windows service khi chưa đăng ký service; không dừng process khác.

MariaDB chạy foreground bằng executable/config riêng (chưa có quyền DB ứng dụng):

```powershell
& 'D:\laragon\bin\mysql\mariadb-10.6.28-winx64\bin\mariadbd.exe' '--defaults-file=D:\laragon\etc\mysql\infracore-mariadb.ini' --console
# Dừng riêng instance mới từ terminal khác, không đưa password lên command line:
& 'D:\laragon\bin\mysql\mariadb-10.6.28-winx64\bin\mysqladmin.exe' '--defaults-file=D:\InfraCore\.tmp\private\mariadb-root-client.ini' shutdown
```

Đã thử start bằng Start-Process WindowStyle Hidden và redirect logs trên D, xác minh đúng PID/listener rồi ping/shutdown; không kết nối 3306. Khi kiểm HTTP tài nguyên không cần bật MariaDB.

### Gỡ theo phạm vi, chỉ khi user yêu cầu sau này

Trước hết dừng đúng instance, kiểm không có process/file handle và sao lưu dữ liệu cần giữ. Review cây `D:\laragon` cùng reparse points trước khi xóa thư mục này; không chạy lệnh xóa trong nhiệm vụ hiện tại. Gói tải/helper/log/private nằm dưới workspace ignored có inventory ở trên, không tự xóa file cũ/khác. Sau khi đã thêm hosts/trust, user chỉ gỡ dòng `127.0.0.1 infracore.test` do bước này thêm (giữ các mapping khác) và đúng CA thumbprint `566D7A4E40821A44C5B53EED2DA0DA90F1AF4F38` trong LocalMachine Root. Không gỡ CA khác hoặc VC++ có sẵn. Hiện chưa có hosts/trust do agent ghi để gỡ.

### Phạm vi chưa hoàn thành

Chưa truy cập login vì `includes/ita_database.local.php` hiện hữu, source sẽ require trước env. Không đọc hoặc sửa/di chuyển file này. Vhost tạm chặn PHP để tránh gọi nhầm cấu hình; cần quyết định riêng trước khi gỡ chặn. Chưa HTTP asset/probe, browser CSP/reduced-motion/Apache cache hoặc nghiệm thu host/DB ứng dụng. Chưa đóng gói/upload/push/merge. **Không có lệnh chủ động ghi ngoài D do agent; hosts/trust vẫn chờ user.**

Các phần bên dưới là lịch sử trước cập nhật này.

## Trạng thái hiện tại — portable đã giải nén, cấu hình dở

User đã duyệt phương án giải nén portable. Không chạy installer hoặc Laragon GUI.

### Công cụ và gói đã kiểm

- Công cụ tác giả J. Rathlev: `https://raw.githubusercontent.com/jrathlev/InnoUnpacker-Windows-GUI/master/innounp-2/bin/innounp-2.zip`, phiên bản thực 2.71.2 (15/10/2026 theo changelog trong gói). SHA-256 tự tính `10fce27b6344b7674d5625cc34afca1c88c12183d957c6d93e401097fa2556cd`. Git blob SHA-1 tự tính theo định dạng Git khớp metadata GitHub API: `6e837f4a151a71d817582cc33471002206eed266`. Không gọi Git blob SHA-1 là checksum SHA-256/chữ ký nhà phát hành; chưa có SHA-256 riêng được tác giả công bố. Dùng công cụ console trong `D:\InfraCore\.tools\innounp`, không đăng ký shell extension.
- Laragon installer: hash/chữ ký như mục lịch sử bên dưới; `innounp -v` đọc thành công Inno Setup 6.4.0. Giải nén `{app}` vào `D:\InfraCore\.tmp\laragon-portable-8.8.0`, xác minh đường dẫn nguồn/đích và reparse point rồi chuyển đúng cây `{app}` vào `D:\laragon` mới. Không chạy mã cài đặt, startup, PATH hoặc Registry của installer. `tar.exe` trước đó không đọc được archive; không dùng nó để giải nén.
- MariaDB ZIP chính thức: `https://archive.mariadb.org/mariadb-10.6.28/winx64-packages/mariadb-10.6.28-winx64.zip`. SHA-256 tự tính **khớp** `https://archive.mariadb.org/mariadb-10.6.28/winx64-packages/sha256sums.txt`: `a4e5cd01587d1662728f0cf0d8bb3d1aaedc6861b272cec18f504ab4ba8b2f72`. Tải ngày 31/10/2026; archive index có bản 10.6.28 mới nhất trong nhánh quan sát, mốc thư mục 27/08/2026, **chưa đối chiếu ngày release announcement**. Kiểm 692 ZIP entries không traversal/absolute path/symlink, giải nén dưới `D:\laragon\bin\mysql`. Chưa kiểm chữ ký detached.

### Phiên bản thực từ lệnh

```text
D:\laragon\bin\apache\httpd-2.4.69-261002-Win64-VS18\bin\httpd.exe -v
Apache/2.4.69 (Win64), Apache Lounge VS18, built Oct 1 2026

D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.exe -n -v
PHP 8.3.36, ZTS Visual C++ 2019 x64, built Oct 20 2026

D:\laragon\bin\mysql\mariadb-10.6.28-winx64\bin\mariadbd.exe --no-defaults --version
10.6.28-MariaDB for Win64 on AMD64
```

Apache/PHP ABI và module load chưa nghiệm thu: chưa tới `httpd -t/-M`. Không chạy GUI để chọn phiên bản; chưa xác nhận các khóa chọn runtime Laragon. Bản bundled MySQL và các công cụ khác chỉ được giải nén nguyên gói, không chạy và không thay runtime đang dùng của máy.

Kiểm lại PHP bằng đường dẫn đầy đủ với `-m` sau khi ghi php.ini: có mysqli, mysqlnd, openssl, mbstring, zip, fileinfo, dom, libxml, xml, xmlreader, xmlwriter, zlib và gd; không có startup warning trong output. Đây là kiểm CLI, chưa chứng minh PHP module Apache. Snapshot netstat cuối không thấy LISTENING ở 443/3306/3307; trạng thái tiến trình cũ có thể thay đổi, agent không dừng hoặc kết nối nó.

### Cấu hình dở và điểm dừng quyền

Helper local ignored: `D:\InfraCore\.tools\setup-local-portable.ps1`; **không chạy lại nguyên script khi chưa review trạng thái dở**.

Đã tạo các thư mục `D:\laragon\logs`, `data`, `tmp`, `tmp\sessions`, `etc\apache2\sites-enabled`, `etc\mysql`, cùng `D:\InfraCore\.tmp\private`. Đã ghi PHP `php.ini` từ bản development kèm override extension mysqli/openssl/mbstring/zip/fileinfo/gd, temp/upload/session/error-log trên D. DOM/XML/zlib cần đối chiếu `php -m` vì là thành phần built-in. Đã ghi `D:\laragon\etc\ssl\infracore-openssl.cnf`, tạo CA certificate `infracore-root-ca.crt` và private key dưới `etc\ssl\private` bằng OpenSSL kèm Laragon. Đây là CA local do agent tạo bằng OpenSSL bundled, **không phải CA do GUI Laragon cấp**. Chưa import trust store, chưa hoàn tất leaf certificate/vhost. Không ghi nội dung khóa vào tài liệu.

Lần chạy đầu bị PowerShell coi stderr tiến độ sinh khóa OpenSSL là terminating NativeCommandError; file CA đã xuất hiện, chưa coi việc này là TLS hoàn tất. Đã sửa cách xử lý stderr nhưng lần chạy tiếp theo dừng ở `Set-Acl` với lỗi thật:

```text
The process does not possess the 'SeSecurityPrivilege' privilege which is required for this operation.
```

Không UAC/runas hoặc thay quyền hệ thống để vượt lỗi. Chưa xác minh ACL cuối của các thư mục private từ tài khoản user. **Chưa tạo root password, datadir MariaDB hoặc DB ứng dụng; chưa chạy mysql_install_db, Apache/MariaDB server, GET login, sensitive probes hoặc sửa PHP/DB/.htaccess dự án.**

User có thể chạy các lệnh chỉ đọc sau trong PowerShell bằng tài khoản Windows của mình (không cần đề xuất RunAs) rồi gửi kết quả ACL, không gửi nội dung file private:

```powershell
whoami /user
icacls 'D:\InfraCore\.tmp\private'
icacls 'D:\laragon\etc\ssl\private'
```

Chưa soạn lệnh import CA/hosts để chạy vì chưa hoàn tất TLS, kiểm fingerprint và `httpd -t`. Cần giải quyết ACL có kiểm chứng trước, không cấp Everyone/Users hoặc bật kế thừa rộng để chữa lỗi.

Ngoài ra, chỉ kiểm tồn tại thấy `includes/ita_database.local.php` đang có; không đọc/copy nội dung. Source `ItaDb::configuration()` require file này trước env. Do đó chưa được GET login thật cho đến khi thống nhất cách tránh đọc cấu hình host/private; không tự sửa/di chuyển file. Đây là điểm chặn riêng với HTTP ứng dụng, không phải chấp thuận DB.

**Nơi ghi do agent chủ động:** `.tools/downloads`, `.tools/innounp`, `.tools/setup-local-portable.ps1`, `.tmp/laragon-*`, `.tmp/process`, `.tmp/private`, tài liệu workspace và cây `D:\laragon` mô tả ở trên. Không có lệnh chủ động ghi Registry/hosts/root trust/PATH/service/startup hoặc file ngoài D. Chưa có giám sát toàn hệ thống để kết luận không phát sinh dấu vết tự động của Windows/Defender. Hai runtime server mới chưa nghe cổng; mysqld cũ ở 3306 được giữ nguyên. Kế hoạch vẫn HTTPS 127.0.0.1:443 và MariaDB 127.0.0.1:3307; chưa phải cấu hình đang chạy.

### Khởi động/dừng/gỡ ở trạng thái dở

Chưa dùng Start All/Laragon GUI hoặc khởi động dịch vụ. Chưa có server mới cần dừng. Không xóa `D:\laragon` hoặc thư mục private tự động: cần inventory/kiểm reparse point và giữ dữ liệu nếu user muốn gỡ riêng. Chưa thêm hosts/root trust nên chưa có mục tương ứng để gỡ. Không chạy helper cấu hình dở để thử lặp.

## Trạng thái mới nhất — đã tải/xác minh Laragon, chưa cài

User đã cho phép agent tải lại từ nguồn chính thức; điều này thay thế yêu cầu không tải mạng trước đó. Các giới hạn ghi chỉ trên D, không UAC/runas, không DB ứng dụng vẫn giữ nguyên.

- File thực: `D:\InfraCore\.tools\downloads\laragon-wamp-8.8.0.exe`.
- URL: `https://github.com/leokhoa/laragon/releases/download/8.8.0/laragon-wamp.exe`.
- Phiên bản: 8.8.0; ngày release từ GitHub API: `2026-10-22T17:23:58Z`; tải ngày 31/10/2026.
- SHA-256 tự tính bằng `Get-FileHash`, khớp GitHub asset digest: `e4490c1ef9d2d33088ddd9ee9f8707398b812de5910288b4fb85f52f79f2d8c4`. Đây là digest GitHub, chưa có checksum riêng được nhà phát hành ký.
- `Get-AuthenticodeSignature`: Valid, Signature verified. Signer `CN=DEVYRA LABS LLC, O=DEVYRA LABS LLC, L=Sheridan, S=Wyoming, C=US`; certificate thumbprint `393A56C84CF00DBF2EA70AADE2873DE618A2A32C`.
- Đọc bytes của installer, không chạy: manifest chứa `requestedExecutionLevel level="asInvoker" uiAccess="false"`; định dạng Inno Setup 6.4.0.1. Manifest không chứng minh installer không tạo Registry/shortcut.

Lệnh đã chạy (TEMP/TMP đặt trong `.tmp/process`):

```powershell
curl.exe --silent --show-error --fail --location --connect-timeout 15 --max-time 300 --output D:\InfraCore\.tools\downloads\laragon-wamp-8.8.0.exe https://github.com/leokhoa/laragon/releases/download/8.8.0/laragon-wamp.exe
Get-FileHash -LiteralPath 'D:\InfraCore\.tools\downloads\laragon-wamp-8.8.0.exe' -Algorithm SHA256
Get-AuthenticodeSignature -LiteralPath 'D:\InfraCore\.tools\downloads\laragon-wamp-8.8.0.exe'
```

**Điểm dừng trước khi chạy installer:** tài liệu chính thức `https://laragon.org/docs/isolated` nêu installer có thể thêm Windows Registry entries. Chưa kiểm chứng được cách chặn toàn bộ ghi Registry/shortcut ngoài D bằng tùy chọn cài im lặng. Các tùy chọn `/DIR` và TEMP không bảo đảm việc này. Không chạy installer để thử khi user yêu cầu dừng nếu không kiểm soát được nơi ghi ngoài D. Không có UAC/runas, sửa Registry/hosts/root certificate/PATH, cài runtime hoặc kết nối DB do agent thực hiện. Chưa tải MariaDB, chưa tạo `D:\laragon`/datadir/password.

Cần thống nhất phương án tiếp theo: giải nén tĩnh gói đã xác minh bằng công cụ phù hợp, nếu có thể giữ toàn bộ output trên D, hoặc user cho phép ngoại lệ Registry với phạm vi cụ thể sau khi xác minh. Không tự coi quyền cài môi trường là quyền bỏ giới hạn ghi ngoài D. Các đoạn bên dưới giữ lịch sử preflight; không dùng chúng thay trạng thái mới nhất này.

## Điều chỉnh mới nhất — chỉ dùng gói user cung cấp

Không tải gì từ mạng. Apache chỉ Listen `127.0.0.1:443`, không mở cổng 80; MariaDB mới bind `127.0.0.1:3307`, datadir riêng dưới `D:\laragon`, không đụng mysqld ở 3306. Các đề xuất cổng trong preflight bên dưới là lịch sử, không còn là cấu hình dự kiến. `docs/LOCAL_RUN.md` đã cập nhật port mẫu JSON và ITA_DB_PORT thành 3307; chưa tạo/sửa cấu hình ứng dụng private.

Kiểm file thủ công ngày 31/10/2026: `Test-Path -LiteralPath 'D:\InfraCore\.tools\downloads'` trả False (`DOWNLOAD_DIRECTORY_NOT_FOUND`). Vì thư mục chưa tồn tại nên không có file để chạy `Get-FileHash`. Tin nhắn user chứa các placeholder `[tên file ... + URL + ngày + SHA-256 ...]`, chưa có tên/checksum cụ thể để so sánh. Không gọi đây là checksum lệch; đây là thiếu đầu vào. Chưa tải, chạy installer, giải nén, khởi tạo datadir hoặc tạo mật khẩu. Cần user đặt gói thực vào đúng thư mục và gửi tên file/URL/ngày/SHA-256 tự tính cùng checksum chính thức nếu có; nếu thiếu checksum xác minh được thì tiếp tục dừng. Không truy cập mạng trong lượt kiểm này.

## Phạm vi được phép

Cập nhật sau kiểm thiếu thư mục ngày 31/10/2026: theo yêu cầu user, đã tạo `D:\InfraCore\.tools\downloads` bằng `New-Item -ItemType Directory -Force`. Thư mục hiện rỗng, nằm trong vùng `.tools` được Git ignore và ngoài gói deploy. Kết quả `DOWNLOAD_DIRECTORY_NOT_FOUND` bên trên là lịch sử trước khi tạo. Chưa có gói hoặc checksum thực để kiểm; chưa tải mạng hoặc cài môi trường.

User cho phép Laragon/Apache, PHP 8.3.x và MariaDB 10.6.x, chỉ ghi trong `D:\InfraCore` và `D:\laragon`. Download dự kiến tại `D:\InfraCore\.tools\downloads`. Không UAC/runas, không sửa PATH/biến môi trường toàn máy, không thay runtime sẵn có hoặc cấu hình ngoài `D:\laragon`. Hosts và Windows root certificate chỉ do user chạy lệnh được review sau này.

Không kết nối DB ứng dụng, migration/seed hoặc tạo tài khoản ứng dụng cho đến khi user xác nhận đúng câu yêu cầu với tên DB. Không dùng credential host. Chưa tạo mật khẩu root, file private hoặc database local.

## Bước 1 — Kết quả thật

| Hạng mục | Quan sát |
|---|---|
| Ổ D | NTFS; tổng 224,61 GiB, còn 161,68 GiB qua `System.IO.DriveInfo` |
| Laragon/XAMPP | Không tồn tại tại `D:\laragon`, `D:\xampp`, `C:\laragon`, `C:\xampp`; chưa chứng minh không cài ở đường dẫn khác |
| VC++ x64 | Registry `HKLM:\SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64`: Installed=1, Version=v14.50.35719.00; chưa kiểm load DLL của Apache/PHP |
| HTTP 80 | Snapshot đầu có `0.0.0.0:80 LISTENING PID 4`; snapshot sau không thấy. Chưa xác định HTTP.sys client/IIS nào sử dụng; không tắt dịch vụ |
| HTTPS 443 | Không thấy LISTENING trong các snapshot đã lấy |
| DB 3306 | Snapshot cuối có `0.0.0.0:3306 LISTENING PID 7248`; có `mysqld` PID 7248 và 7308. Không đọc được executable path, chưa xác định phiên bản/chủ sở hữu |
| Cổng thay thế | Không thấy LISTENING ở 8080/8443/3307 trong snapshot cuối; đề xuất HTTP 8080 nếu 80 vẫn bị chiếm, DB 3307 vì 3306 đã dùng; HTTPS 443 nếu còn trống, 8443 là phương án thay thế. Phải kiểm lại trước khi bind |
| Quyền truy vấn | `Get-Volume`, `Get-CimInstance Win32_Process` trả Access denied. Không nâng quyền; dùng DriveInfo/netstat cho dữ kiện thay thế, giữ phần chưa xác minh |

Lệnh đã chạy (đọc, không sửa hệ thống):

```powershell
Get-Volume -DriveLetter D
$disk = [System.IO.DriveInfo]::new('D:\')
$disk | Select-Object Name,DriveFormat,AvailableFreeSpace,TotalSize
Get-NetTCPConnection -State Listen
Get-Process httpd,nginx,mysqld,mariadbd,laragon -ErrorAction SilentlyContinue
@('D:\laragon','D:\xampp','C:\laragon','C:\xampp') | ForEach-Object { Test-Path -LiteralPath $_ }
Get-ItemProperty -LiteralPath 'HKLM:\SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64'
netstat -ano -p tcp | Select-String '^\s*TCP\s+\S+:(80|443|3306|8080|8443|3307)\s+\S+\s+LISTENING\s+\d+\s*$'
Get-CimInstance Win32_Process -Filter "name='mysqld.exe'"
git -c safe.directory=D:/InfraCore branch --show-current
```

## Bước 2 — Bị chặn mạng trước khi tải

Nguồn đã xem qua công cụ web:

- https://laragon.org/download
- https://github.com/leokhoa/laragon/releases/tag/8.8.0

Trang release hiển thị Laragon 8.8.0 phát hành 22/10/2026, Apache 2.4.69 VS18 và PHP 8.3.36. Đây chỉ là metadata tham khảo; chưa chọn bản để cài. Cần đối chiếu compatibility với runtime VC++ thực tế trước khi chạy.

Lệnh metadata trực tiếp đã thử:

```powershell
$env:TEMP = 'D:\InfraCore\.tmp\process'
$env:TMP = $env:TEMP
$env:PYTHONDONTWRITEBYTECODE = '1'
Invoke-RestMethod -Uri 'https://api.github.com/repos/leokhoa/laragon/releases/tags/8.8.0' -Headers @{'User-Agent'='InfraCore-local-preflight'}
```

Kết quả thật: `Unable to connect to the remote server`. Chưa tải artifact, chưa lấy được checksum nhà phát hành/GitHub asset digest, chưa có SHA-256 tự tính hoặc kiểm chữ ký. Không kết luận nhà phát hành không công bố checksum; hiện chưa truy xuất được để xác minh. Dừng theo yêu cầu user khi lỗi mạng, không chạy installer chưa kiểm chứng.

## Các bước chưa chạy

### Kiểm lại kết nối GitHub — 31/10/2026

DNS `api.github.com` phân giải được. `curl.exe` trong sandbox lỗi kết nối ngay; cùng executable khi được công cụ cho phép truy cập mạng ngoài sandbox trả HTTP 200 cho cả `https://api.github.com` và `https://github.com`. Đây là giới hạn mạng của phiên công cụ, không có bằng chứng Windows/GitHub bị hỏng. Không dùng UAC/runas, không đổi firewall/proxy/DNS/hosts hoặc chứng chỉ.

GET `https://api.github.com/repos/leokhoa/laragon/releases/tags/8.8.0` thành công qua kết nối ngoài sandbox. Metadata: published_at `2026-10-22T17:23:58Z`; asset `laragon-wamp.exe`; URL `https://github.com/leokhoa/laragon/releases/download/8.8.0/laragon-wamp.exe`; GitHub asset digest `sha256:e4490c1ef9d2d33088ddd9ee9f8707398b812de5910288b4fb85f52f79f2d8c4`. Đây là digest do GitHub cung cấp, không phải chữ ký hoặc checksum riêng do nhà phát hành ký. Chưa tải installer nên chưa có SHA-256 tự tính/đối chiếu; kết nối tải release asset chưa kiểm. Điểm chặn lấy metadata đã được giải quyết; bảng trạng thái bên dưới là lịch sử trước lần kiểm lại này.

| Bước | Trạng thái |
|---|---|
| Tải/checksum/cài Laragon Full | Chưa chạy; metadata/checksum bị chặn mạng |
| Chọn/cài PHP 8.3.x và MariaDB 10.6.x | Chưa chạy; chưa chốt phiên bản, ngày phát hành hoặc checksum |
| PHP `-v`, `-m` và extension | Chưa chạy trên runtime mới |
| Apache module/vhost/loopback/TLS/`httpd -t` | Chưa chạy |
| Hosts và tin cậy root certificate | Chưa chạy; chưa có chứng chỉ thực để soạn lệnh import có fingerprint chính xác |
| GET login/static, MIME/CSP/reduced-motion/probe nhạy cảm | Chưa chạy; chưa khởi động Apache, chưa xác minh login bootstrap có thể tránh DB |
| MariaDB root private/ACL | Chưa chạy |

## Tiếp tục và gỡ

Cần khôi phục truy cập HTTPS tới GitHub API và release asset chính thức, hoặc user cung cấp installer chính thức kèm metadata/checksum có nguồn xác minh được. Không chạy installer thủ công trước khi hoàn tất kiểm checksum và phạm vi ghi. Không thay bằng mirror không được duyệt.

Chưa có runtime để khởi động/dừng hoặc gỡ. Chưa có thay đổi cấu hình ngoài D, hosts/root certificate, PATH, service hoặc startup do agent thực hiện. Chưa sửa PHP/DB/`.htaccess` dự án; chưa đóng gói/upload/push/merge. Khi cài được sẽ ghi đường dẫn/lệnh khởi động, dừng và cách gỡ đúng với file/chứng chỉ thực; không đưa lệnh xóa hàng loạt khi chưa có inventory.
