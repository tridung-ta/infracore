# Chuẩn bị source cho dự án mới

Source FileZilla trong thư mục này là bản làm việc. Tất cả module, DAO, template,
CSS, JavaScript, asset, license và SQL cũ được giữ lại. Không thay đổi database.

## Chế độ hiện tại

File `.legacy-hidden` bật chế độ ẩn toàn bộ chức năng cũ. Các entry point PHP
ở thư mục gốc và cron dừng trước bootstrap/database. Apache chuyển mọi URL
sang `project-start.php`; PHP development server dùng `router.php` cũng vậy.
Không có đường dẫn hay tham số công khai để bật lại chức năng cũ.

Chạy thử local: `php -S 127.0.0.1:8080 router.php`.
Không chạy development server mà bỏ router: các file tĩnh cũ sẽ còn truy cập được.

## Khôi phục

Đổi tên `.legacy-hidden` thành `.legacy-hidden.disabled` để mở lại luồng cũ.
Muốn hoàn nguyên chính xác các file đã chỉnh, chép từng file từ
`.source-backup/before-hide/` về đường dẫn tương ứng. `manifest.json` ghi SHA-256
của từng file gốc. Cơ chế chặn tải SQL/INI/backup vẫn giữ khi tắt cờ.

`.user.ini` cũ trỏ tới `/home/dung/pm-feature-flags.php`, nằm ngoài source tải về.
Thiết lập này đã được lưu bản gốc và vô hiệu hóa trong bản làm việc. Muốn khôi
phục môi trường host cũ phải kiểm tra file ngoài đó và cấu hình host trước.
Khối bảo trì giới hạn IP của host cũ đã được bỏ khỏi cấu hình đang dùng; bản gốc
nằm trong `.source-backup/before-hide/.htaccess`. Chưa thay cấu hình DB để tránh
nối nhầm database cũ.

## Giới hạn và bước tiếp theo

Đã xóa 18 cache Smarty có template gốc và 5 metadata macOS. Giữ upload và các
file chưa có bằng chứng là dư. Đã xóa trang mặc định của hosting
`index-default.html`, lưu bản gốc trong `.source-backup/before-hide/`.
Source sạch ở đây nghĩa là luồng sử dụng mới đã được cô lập, không phải xóa mã cũ.
Apache cần mod_rewrite và AllowOverride; chưa kiểm chứng trên hosting thật.
Không đưa SQL, license, cấu hình bí mật hoặc `.source-backup` vào repo công khai.
Không upload nguyên thư mục này lên production. Cron đang cài ở host cũ không
bị thay đổi bởi thao tác local; cần tắt lịch ở bản host của dự án mới khi triển khai.
Service worker cũ được yêu cầu gỡ và xóa cache có tiền tố của ứng dụng cũ;
trình duyệt đang offline có thể cần kết nối lại và tải lại trang.
