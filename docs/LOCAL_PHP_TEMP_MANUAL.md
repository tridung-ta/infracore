# PHP Laragon: temp ngoài DocumentRoot — đã cấu hình local

## Kết quả thực hiện theo ủy quyền ngày 02/11/2026

User đã cho phép agent tự làm phần temp/session PHP. Apache không chạy tại thời điểm chỉnh; chưa khởi động lại Apache. Đã tạo/kiểm hai thư mục `D:\laragon\tmp\infracore-app` và `D:\laragon\tmp\sessions`, đặt ACL thư mục chỉ tài khoản PC FullControl với kế thừa cho file mới; không thay ACL riêng của các file con sẵn có bằng thao tác đệ quy. Đã thử tạo/đọc/ghi file vô hại bằng tài khoản PC và xóa đúng file thử, cả hai đạt. Kết quả này áp dụng Apache console chạy bằng PC; chưa xác minh tài khoản service khác.

Backup ini: `D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.ini.before-temp-20261102-110009-790.bak`. Backup ACL trước sửa nằm trong `D:\laragon\tmp\acl-before-20261102-110009-790-*.txt`.

Đã chạy `.tmp/configure-php-temp.ps1` bằng tài khoản PC, không UAC. PHP `--ini` nhận đúng ini Laragon 8.3.36; output lọc `-i` xác nhận sys_temp_dir/upload_tmp_dir đều `D:/laragon/tmp/infracore-app`, session.save_path `D:/laragon/tmp/sessions`; display_errors Off và error_log trên D. Apache `httpd.exe -t -f D:/laragon/etc/apache2/httpd-infracore.conf` trả `Syntax OK`; master có PHPIniDir trỏ đúng thư mục PHP 8.3.36.

Chưa kiểm staging qua HTTP/import, chưa khởi động Apache hoặc kết nối DB trong lượt cấu hình này. Không sửa PHP dự án/.htaccess hoặc runtime 8.5; mọi file ghi trong D.

## Quy trình tham khảo khi cần kiểm lại hoặc phục hồi

Không cần làm lại các bước đã đạt ở trên. `ItaImportStorage` từ chối staging dưới DocumentRoot; kết quả CLI và cú pháp Apache chưa thay thế kiểm staging qua HTTP thực tế.

1. Dừng đúng Apache local trước khi sửa. Không động PHP8.5/Node/Python/Git, PATH hoặc biến môi trường toàn máy.
2. Chọn thư mục **ngoài D:\InfraCore**, ví dụ `D:\laragon\tmp\infracore-app`; không dùng junction ra C. Tạo thư mục và kiểm ACL tài khoản PC đọc/ghi được, người dùng khác không được đọc staging/private. Giữ mọi log/cache trên D.
Đảm bảo thư mục session `D:\laragon\tmp\sessions` tồn tại, tách khỏi staging. Cả hai thư mục đã được tạo/kiểm theo ủy quyền; lệnh dưới đây chỉ để tham khảo:

```powershell
New-Item -ItemType Directory -Force -Path 'D:\laragon\tmp\infracore-app','D:\laragon\tmp\sessions' | Out-Null
```

Xác định tài khoản thực sự chạy Apache console/service; kiểm ACL và khả năng tạo/đọc/ghi file thử vô hại trong **cả hai thư mục bằng chính tài khoản đó**, không chỉ tài khoản editor/admin. Giữ file thử trên D, không dùng credential/session thật; ghi kết quả, không tự mở rộng quyền Everyone. Phép thử bằng PC đã đạt; nếu đổi tài khoản chạy Apache thì phải kiểm lại cho tài khoản mới.

3. Sao lưu riêng file `D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.ini` bên trong D:\laragon. Chỉ sửa cấu hình PHP83 này, không sửa ini runtime8.5 có sẵn. Dùng editor tìm mọi `sys_temp_dir` để bảo đảm giá trị hiệu lực cuối cùng:

```ini
sys_temp_dir="D:/laragon/tmp/infracore-app"
upload_tmp_dir="D:/laragon/tmp/infracore-app"
session.save_path="D:/laragon/tmp/sessions"
```

`sys_temp_dir` điều khiển staging của service. upload_tmp_dir không tự thay sys_get_temp_dir; session tách riêng. Không đưa thư mục temp vào vhost/alias public. Giữ error_log tại D:/laragon/logs/php-error.log, không bật display_errors cho HTTP.

4. User kiểm CLI bằng đường dẫn đầy đủ, không truyền password/config app và không kết nối DB:

```powershell
& 'D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.exe' --ini
& 'D:\laragon\bin\php\php-8.3.36-Win32-vs16-x64\php.exe' -i |
  Select-String 'sys_temp_dir|upload_tmp_dir|session.save_path'
```

Không gửi toàn output php -i vì có thể chứa environment/private. Chỉ kiểm các dòng trên; không tạo endpoint phpinfo/debug. Bỏ mọi `-d sys_temp_dir=...` test override khi kiểm giá trị ini thực.

5. User kiểm `httpd -t`, khởi động lại đúng Apache với master config D:/laragon/etc/apache2/httpd-infracore.conf. CLI không thay kiểm cấu hình Apache: xác nhận PHPIniDir master trỏ đúng thư mục83, kiểm hành vi staging bằng luồng import local sau khi user đã duyệt DB/fixture. Không tự chạy import hoặc đổi DB để thử temp.
6. Ghi path/version/ini và dòng temp đã lọc vào kết quả. Nếu cần phục hồi, dừng Apache và trả lại đúng ini backup trên D; kiểm lại syntax/giá trị. Không xóa staging/file cũ tự động, không đổi guard để né lỗi.

## Bước tiếp theo đang chờ user

User tự chạy Gói L bằng HeidiSQL/mariadb.exe theo [sql-manual/README.md](sql-manual/README.md), báo kết quả đã lọc theo từng bước. Sau L10, lưu dump fixture sạch trước login/browser/L11/L12. Chỉ kiểm staging HTTP/import khi fixture và phạm vi chạy đã được xác nhận; agent vẫn không kết nối DB, chạy SQL hoặc dùng credential. Không tạo endpoint debug để kiểm temp.
