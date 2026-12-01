# Baseline ngày 16/10/2026

## PHP lint

Lệnh: liệt kê bằng rg --files -g '*.php', chạy php -l từng file, kiểm exit code. Không thực thi ứng dụng hoặc cron.

PHP 8.5.10: 1.456 file được kiểm; 1.451 đạt; 5 thất bại. Tổng thể FAIL.

| File | Dòng | Lỗi |
| --- | --- | --- |
| classes/mail/getmxrr.php | 110 | Cannot redeclare function GetMXRR |
| classes/PHPMailer/extras/htmlfilter.php | 357 | Unexpected token { |
| classes/PHPMailer1/test_script/index.php | 108 | Unexpected token ; |
| classes/PHPMailer1/PHPMailerAutoload.php | 42 | __autoload no longer supported |
| classes/PHPMailer1/extras/htmlfilter.php | 357 | Unexpected token { |

Đây là lỗi có sẵn khi bắt đầu audit. Chưa sửa file PHP; cần đề xuất BE-GATE nếu xử lý. Chưa kết luận các file này có nằm trong luồng sử dụng mới hay không.

## HTTP smoke

Server riêng: php -S 127.0.0.1:18765 router.php. Kiểm cổng rảnh trước khi chạy, dừng đúng PID do audit tạo sau kiểm tra.

GET /, /admin.php?op=login, /ajax.php, /cron/pm-reminders.php, /includes/config.inc.php: tất cả 200, trang cô lập 974 byte.

Kết quả xác nhận gate cô lập hoạt động qua router local. Không xác nhận auth, DB, quyền, CRUD, Apache, responsive hoặc UAT.

## Nghiệm thu Phase 0

Chưa đạt: chưa có commit/tag backup, Git chưa sạch, engine/schema DB chưa xác định, lint toàn repo còn lỗi. Các báo cáo audit và kế hoạch đã được tạo nhưng chưa commit do danh tính Git đang chờ thông tin thay thế.