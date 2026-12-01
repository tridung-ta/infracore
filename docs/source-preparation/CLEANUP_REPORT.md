# Rà soát và dọn source — 16/10/2026

## Rà soát bổ sung các file thư mục gốc

- Xóa `index-default.html`: trang mặc định của subdomain hosting cũ, không có
  tham chiếu trong source. Bản gốc lưu trong `.source-backup/before-hide/`.
- Chuyển 5 file báo cáo/kiểm kê sang `docs/source-preparation/`.
- Bỏ khối bảo trì giới hạn IP khỏi `.htaccess` đang dùng. Toàn bộ cấu hình gốc
  đã được lưu trước đó trong bản sao khôi phục.
- Giữ `.htaccess` (routing và bảo vệ), `.legacy-hidden` (cờ ẩn chức năng),
  `.user.ini` (vô hiệu hóa auto_prepend_file của host cũ).
- Giữ `index.php`, `admin.php`, `ajax.php`, `pm_ajax.php`, `pm-launch.php`:
  có tham chiếu trong entry point, template và JavaScript, cần cho khôi phục.
- Giữ `manifest.webmanifest`, `offline.html`, `service-worker.js`: các thành phần
  PWA cũ có phụ thuộc thật; giữ `project-start.php`, `router.php` cho chế độ ẩn
  và chạy local hiện tại.
- Kiểm tra HTTP local sau dọn: các URL gốc, quản trị, AJAX, template, đường dẫn
  trang mặc định đã xóa và báo cáo đều hiển thị trang chờ; worker trả JavaScript
  gỡ đăng ký. Apache hosting chưa được chạy kiểm chứng trong môi trường này.

Các số liệu bên dưới là đợt kiểm kê trước lần dọn bổ sung này. Tổng file bị xóa
khỏi cây làm việc qua hai đợt là 24 (gồm trang mặc định 421 byte).

Đã kiểm kê 2.545 file (75.701.326 byte), không tính `.source-backup`.
Đã xóa 23 file, tổng 254.459 byte:

- 18 file PHP cache trong `templates_c`, đều có chữ ký Smarty và template gốc tồn tại.
- 5 file `.DS_Store` do macOS tạo.

Giữ thư mục `templates_c` để Smarty tự sinh lại cache. Không xóa chức năng,
template gốc, ảnh, thư viện, license, SQL hoặc bản sao khôi phục.
177 nhóm trùng nội dung được ghi nhận nhưng không tự xóa: trùng byte không chứng
minh dư đường dẫn. ZIP giao diện cũ chứa `runtime/css/pmworkspace.css` và README,
chưa có bằng chứng là bản dư nên giữ để bảo toàn phiên bản giao diện.

## Kiểm tra

- Kiểm tra sự tồn tại của toàn bộ file trong danh sách trước dọn, trừ 23 file
  đã ghi nhận xóa: PASS. Đây không phải kiểm chứng toàn bộ nghiệp vụ.
- Chạy `php -l` với PHP 8.5.10 trên 1.457 file PHP: 1.452 đạt, 5 lỗi.
- Lỗi có sẵn trong mã legacy chưa chỉnh: `classes/mail/getmxrr.php` khai báo
  GetMXRR trùng hàm nền tảng; `classes/PHPMailer1/PHPMailerAutoload.php` dùng
  __autoload; hai bản `PHPMailer*/extras/htmlfilter.php` dùng cú pháp không còn
  được hỗ trợ; `classes/PHPMailer1/test_script/index.php` lỗi parse dòng 108.
- Không xóa các file lỗi: lỗi tương thích không đồng nghĩa file dư.
- Không kết nối database hoặc chạy thử gửi mail/cron/nghiệp vụ cũ.

## Bằng chứng

- `source-inventory.json`: kiểm kê trước dọn và nhóm trùng nội dung.
- `cleanup-deleted.json`: đường dẫn, dung lượng, SHA-256 và lý do xóa từng file.
- `cleanup-verification.json`: kết quả lint và lỗi cụ thể.

Không thể kết luận source hoàn toàn không còn file dư chỉ từ kiểm tra tĩnh;
legacy có thể tạo đường dẫn include và template động. Muốn tinh gọn tiếp cần
xác định phạm vi chức năng tái sử dụng của dự án mới và kiểm thử trên DB local.
