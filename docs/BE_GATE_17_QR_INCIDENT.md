# BE-GATE #17 — Quét QR để báo sự cố

Ngày 05/11/2026. Trạng thái: **user cho phép triển khai có điều kiện “nếu thấy ổn thì hãy BUILD” sau khi đã xem gate**. Rà source xác nhận phải dùng hàng chờ riêng vì tạo ticket hiện đổi trạng thái tài sản sang bảo trì. Được sửa source/soạn SQL theo phạm vi dưới đây; không chạy SQL hoặc kết nối DB. Gate #16 chỉ cho QR mở hồ sơ có đăng nhập; không bao gồm tiếp nhận công khai.

## Hành vi đề xuất

1. IT cấp tem báo sự cố cho thiết bị trong phạm vi được cấp. QR dùng token ngẫu nhiên 128 bit, không dùng ID tăng dần; chỉ lưu hash token ở DB, không đưa token vào log/audit. Tem có thể thu hồi/cấp lại. Token cho phép gửi báo lỗi, không cho đọc hồ sơ.
2. Người dùng quét tem, không cần tài khoản IT. Trang chỉ hiển thị mã và tên thiết bị đã được IT chủ động công bố khi cấp tem; không công bố bộ phận, người sử dụng, cấu hình, giá, lịch sử hoặc giấy phép. Không có trang tra cứu toàn bộ thiết bị.
3. Form: tên người báo và cách liên hệ tùy chọn, mô tả sự cố bắt buộc. Không upload ảnh/file trong v1. Cảnh báo không nhập mật khẩu/khóa/dữ liệu nhạy cảm. Tên/liên hệ do người gửi tự khai, chưa xác minh danh tính.
4. Gửi thành công trả mã tiếp nhận, không hiển thị danh sách hoặc tiến độ công khai. Không tự đặt mức độ khẩn cấp hoặc chuyển thiết bị sang bảo trì.
5. IT có quyền xem hàng chờ theo store/bộ phận hiện tại; duyệt để tạo ticket repair bằng service hiện có hoặc từ chối với lý do. Chuyển ticket cần ticket.create, recheck quyền, version, lock và audit cùng transaction. Chống chuyển hai lần; lỗi audit phải rollback. Nếu thiết bị đã có ticket pending, yêu cầu IT đối chiếu, không tạo trùng.
6. Tem QR hồ sơ cũ vẫn chạy như trước; người dùng cần in lại tem mới để có đường dẫn báo sự cố. Không mở công khai URL asset_id cũ.

## Source và endpoint dự kiến

- `classes/services/itaapplication.class.php`: nhánh GET trang báo lỗi và POST tiếp nhận trước guard đăng nhập; không bỏ guard các endpoint cũ.
- Service/DAO mới cho token và incident; dùng prepared statements, giới hạn payload/độ dài, no-store, Referrer-Policy no-referrer cho trang công khai.
- `includes/ita_mode.inc.php`: allowlist đúng action GET/POST mới, không mở wildcard. Không sửa `.htaccess`, Apache, DNS hoặc CSP.
- GET/POST công khai `act=incident-report`; token mang trong fragment QR, JS gửi trong body POST để không nằm trong access-log URL. GET không token chỉ render khung; POST đọc nhãn giới hạn và gửi báo lỗi là các operation tách rõ, kiểm method/CSRF.
- GET quản trị danh sách/chi tiết; POST cấp/thu hồi tem, duyệt/từ chối báo lỗi. Bổ sung capability `incident.read`, `incident.triage`, `incident.label` và phụ thuộc asset.read/ticket.create phù hợp. Khi capability bật không tự cấp quyền cũ; SQL bootstrap riêng cho user chạy.
- Template/CSS/JS riêng cho màn mobile báo lỗi và hàng chờ; initializer ngoài template; không thêm thư viện.
- QR v5-L hiện tại giới hạn 106 byte ASCII: phải đo URL thực trước cấp tem, từ chối rõ nếu quá dài; không cắt token hoặc URL để vừa QR.

## Chống lạm dụng

Session CSRF + kiểm Origin cùng nguồn; token không thay CSRF. Giới hạn bền vững trong DB dùng khóa HMAC của IP với khóa server private (không lưu IP thô), token và cửa sổ thời gian cố định; v1 giới hạn 5 lần gửi/10 phút theo IP và 5 lần/10 phút/tem, giới hạn tổng 100 lần/giờ/store. Mọi POST công khai gồm kiểm nhãn/tem sai chịu quota 30 request/10 phút/ô IP (4096 ô HMAC cố định để không sinh vô hạn hàng khi dò tem), 600 request/giờ/store; có thể chặn chung NAT hoặc trùng ô. Trả 429 với Retry-After. Honeypot hỗ trợ, không thay rate limit. Giới hạn payload 8 KiB, mô tả 2.000 ký tự, tên 100, liên hệ 200. Idempotency key cho submit; retry không tạo bản ghi thứ hai. Không dùng localStorage chứa nội dung báo lỗi hoặc dữ liệu liên hệ.

Không coi CSRF/rate limit là xác minh người gửi. Không gửi email/SMS hoặc tích hợp dịch vụ ngoài trong v1.

## Migration và vận hành

Soạn SQL thủ công mới trong `docs/sql-manual/P17/`: bảng `ita_asset_report_tokens`, `ita_incident_reports`, `ita_incident_limits` (InnoDB/utf8mb4, scope store, FK asset phù hợp); grants tối thiểu và bootstrap capability riêng. Không sửa SQL gốc, không USE/schema hardcode/DROP/TRUNCATE/DELETE/DDL IF NOT EXISTS. Mỗi bước có preflight/after/expected. Agent không chạy SQL, kết nối DB hoặc dùng credential; user tự chạy phpMyAdmin.

Khóa HMAC đặt cấu hình private ngoài webroot, hướng dẫn user tự sinh/cấu hình, không gửi khóa cho agent. Nếu chưa có khóa hoặc thiếu bảng thì tính năng mới fail closed, không làm hỏng QR hồ sơ cũ. Giới hạn lưu dữ liệu: dự kiến tên/liên hệ xóa trắng bằng thao tác được duyệt riêng sau 90 ngày; v1 chưa tự chạy cron/purge và chưa thực hiện xóa dữ liệu nào. Cần ghi rõ trách nhiệm quản trị thời hạn lưu trước khi mở công khai.

Backup source + DB do user thực hiện trước triển khai. Rollback: tắt cấp/tiếp nhận tem mới, phục hồi source đã chốt, giữ bảng và báo lỗi để đối chiếu; vô hiệu capability mới trước khi phục hồi catalogue cũ. Không DROP bảng hoặc restore đè dữ liệu mới. Không đóng gói/upload trước khi source được verify và user giao đóng gói.

## Kiểm chứng dự kiến

Scripted không DB: token sai/thu hồi, scope store/bộ phận, CSRF, method, validation, rate-limit/concurrency, idempotency, version409, rollback khi audit lỗi. Browser fixture: quét → form mobile → nhận mã; offline/timeout không tự gửi lại; quản trị tiếp nhận/duyệt/từ chối; XSS text; 1366/768/390, Command/Focus/reduced-motion, accessible labels. Giữ mọi assertion quyền/CSRF/version/payload hiện có. User UAT DB/host sau khi tự chạy SQL. Lỗi DNS/HTTPS điện thoại hiện tại vẫn phải hosting xử lý độc lập.

**Trả lời mong muốn: OK BE-GATE #17 / OK với chỉnh sửa / Không.** Duyệt này chỉ cho sửa source backend/FE và soạn SQL; không cho agent kết nối DB, chạy SQL, sửa server, upload/deploy/push/merge.
