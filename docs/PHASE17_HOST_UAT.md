# Phase17 — Quét để báo sự cố: user UAT host

Ngày 05/11/2026. Chỉ hướng dẫn, agent chưa chạy DB/host. Source local không chứng minh SQL/grants/concurrency trên MariaDB thật đạt. Chưa đóng gói/upload/deploy.

## Trước khi mở công khai

1. Hosting xử lý DNS/vhost/TLS để điện thoại và PC truy cập cùng host đúng; chưa dùng app override DNS để nghiệm thu. HTTPS không cảnh báo chứng chỉ. Không đổi DNS theo IP suy đoán.
2. Backup source và DB riêng ngoài webroot; giữ gói source cũ để quay lại. Chọn đúng schema; chạy từng file P17/01–04 theo kiểm trước/sau, lỗi dừng. Không import seed, không đổi SQL gốc. 02 cần ita_tickets unique(store_id,id) và InnoDB; đối chiếu SHOW INDEX/ENGINE trước DDL.
3. Upload đủ source đã được bàn giao sau khi agent chuẩn bị gói; không tự upload docs/tests/.tmp/SQL/private. Cờ mới mặc định tắt; QR hồ sơ cũ không đổi.
4. Nếu capability bật: sau source mới mới chạy P17/05 cho đúng admin đã đủ năm quyền cũ được nêu. Bản thử ROLLBACK trọn khối một Go; đọc kết quả rồi chạy lại cùng khối đổi thành COMMIT. Đăng xuất/đăng nhập, cấp incident.* theo nhu cầu, không tự cấp scope toàn store cho người hỗ trợ.
5. User tự sinh khóa tối thiểu 32 byte bằng công cụ tin cậy, đặt `ITA_INCIDENT_HMAC_KEY` trong môi trường PHP riêng ngoài webroot; không gửi khóa hoặc ghi vào Git. Đặt `ITA_INCIDENT_ENABLED=1` khi SQL/grants/quyền sẵn sàng. Nếu hosting không hỗ trợ env riêng, dừng và báo để thống nhất cách cấu hình; không đặt khóa trong URL, template hoặc .htaccess public.
6. User duyệt trách nhiệm theo dõi hàng chờ và thời hạn lưu tên/liên hệ trước khi mở dùng; v1 chưa có cron dọn 90 ngày. Không coi đây là báo sự cố khẩn cấp có cam kết thời gian phản hồi.

## Luồng thực tế cần thử

- Vào QR & kiểm kê → Báo sự cố từ tem QR. Chọn một thiết bị UAT hiện hữu mà bạn được phép; cấp tem mới, xác nhận công bố mã/tên. In hoặc mở QR trên PC rồi quét bằng điện thoại ẩn danh. URL báo lỗi khác QR hồ sơ cũ; không yêu cầu tài khoản IT.
- Form chỉ có mã/tên thiết bị và mô tả, tên/liên hệ tùy chọn. Không lộ hồ sơ, giá, giấy phép, bộ phận, người giữ máy hoặc lịch sử. Gửi mô tả có dấu; ghi mã SC-... nhận được. Chưa có ticket, trạng thái thiết bị chưa đổi.
- IT trong đúng bộ phận tải hàng chờ, xem báo lỗi. Nhập lý do, chọn mức độ và duyệt: đúng một ticket repair, đúng thiết bị, sự kiện/audit; thiết bị chuyển bảo trì theo logic cũ. Người báo không trở thành user IT; reported_by trên ticket là IT duyệt, tên/liên hệ tự khai vẫn ở báo lỗi gốc.
- Thử báo lỗi khác rồi từ chối: lưu lý do, không tạo ticket hoặc đổi trạng thái thiết bị. Không xóa báo lỗi.
- Hai IT mở cùng revision; người thứ hai xử lý bản cũ phải 409, không tạo ticket thứ hai. Thiết bị có ticket pending phải từ chối tạo trùng và giữ báo lỗi ở hàng chờ.
- Quyền ngoài bộ phận/store phải 403/404, không lộ tổng. Thu hồi quyền giữa lúc mở trang rồi gửi phải bị từ chối. Không thay assertion cũ để PASS.
- Cấp lại/thu hồi tem: tem cũ báo không hợp lệ; tem mới hoạt động. Chuyển bộ phận, thanh lý hoặc xóa mềm làm tem cũ không dùng được. QR hồ sơ cũ vẫn cần đăng nhập và quyền như trước.
- Thử ngắt mạng ngay khi gửi: không tự POST lại. Nút kiểm tra lại gửi nguyên payload + request key, nhận cùng mã nếu đã lưu. Nếu reload phải quét lại tem; không tự gửi báo lỗi mới khi chưa rõ kết quả cũ.
- Giới hạn gửi 5/10 phút/IP, 5/10 phút/tem, 100/giờ/store; kiểm 429/Retry-After. NAT dùng chung IP có thể ảnh hưởng người khác, chỉ kiểm trong khoảng UAT riêng. Không tạo tải trên host dùng thật.
- DevTools Network/Console: đúng origin, không 404/MIME/CSP; token chỉ trong fragment/body, không query. Không gửi HAR/raw log/cookie hoặc ảnh chứa liên hệ thật cho agent.

## Ghi kết quả và rollback

Gửi source commit/gói, thời điểm, bước, HTTP status, hành vi mong đợi/thực tế, mã tham chiếu lỗi nếu có. Không gửi khóa/token/password/liên hệ/nội dung thật. Phần chưa thử ghi chưa chạy.

Lỗi thì tắt cờ trước. Nếu phục hồi source trước P17 và capability bật: P17/06 vô hiệu đúng ba quyền mới và tăng auth_revision trước phục hồi catalogue cũ. Giữ bảng/báo lỗi; không DROP/restore đè. Nếu đã có ticket tạo hợp lệ, không tự xóa hoặc đảo trạng thái để rollback giao diện.
