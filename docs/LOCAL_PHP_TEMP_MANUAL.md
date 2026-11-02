# PHP Laragon: đổi temp ngoài DocumentRoot — user tự thực hiện

Ngày02/11/2026. Chưa thay đổi php.ini trong lượt này. Không cần sửa PHP dự án hoặc .htaccess. `ItaImportStorage` từ chối staging dưới DocumentRoot; CLI test trước dùng flag per-process, không chứng minh Apache đã đổi temp.

1. Dừng đúng Apache local trước khi sửa. Không động PHP8.5/Node/Python/Git, PATH hoặc biến môi trường toàn máy.
2. Chọn thư mục **ngoài D:\InfraCore**, ví dụ `D:\laragon\tmp\infracore-app`; không dùng junction ra C. Tạo thư mục và kiểm ACL tài khoản PC đọc/ghi được, người dùng khác không được đọc staging/private. Giữ mọi log/cache trên D.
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
