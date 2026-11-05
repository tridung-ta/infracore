# P17 — Quét để báo sự cố; SQL thủ công, chưa chạy

Chỉ user chạy trên schema đã chọn trong phpMyAdmin/HeidiSQL. Agent không kết nối DB. Không dùng trên schema khác vì tên tương tự. Backup cấu trúc+dữ liệu riêng ngoài webroot trước khi làm. Mỗi DDL tự commit; lỗi dừng, không chạy lại mù quáng. Không import cả thư mục một lần.

Thứ tự: 01 → 02 → 03 → 04 grants → upload source đầy đủ với cờ vẫn tắt → 05 cấp quyền nếu capability bật → cấu hình khóa/cờ → UAT. File 06 chỉ cho rollback khi user quyết định. Chưa có gói upload được bàn giao; chưa chạy SQL chỉ dựa vào việc thấy file mới.

Runtime cần SELECT/INSERT trên tokens và reports; UPDATE tokens.active; UPDATE reports(state,ticket_id,decision_note,decided_by,revision,decided_at); SELECT/INSERT/UPDATE limits. Giữ grants asset/ticket/events/audit hiện tại để IT chuyển ticket, không cấp DELETE/DDL. Đối chiếu file 04/05, không dùng GRANT ALL.

Nếu capability tắt: Admin toàn quyền; Manager cấp tem/đọc/duyệt trong scope; Support đọc/duyệt trong scope (cần ticket.create), không cấp tem. Nếu bật: chỉ quyền được cấp rõ `incident.read`, `incident.triage`, `incident.label`; không tự suy Admin có quyền. incident.triage cần incident.read + asset.read + ticket.read + ticket.create. incident.label và incident.read cần asset.read.

Cờ môi trường mới: `ITA_INCIDENT_ENABLED=1`, `ITA_INCIDENT_HMAC_KEY` tối thiểu 32 byte bí mật do user tự sinh/lưu cấu hình private ngoài webroot; không gửi khóa. Mặc định cờ không có thì tính năng mới tắt; QR hồ sơ cũ giữ nguyên. Không sửa Apache/DNS trong nhiệm vụ này. Điện thoại cần truy cập đúng host và TLS trước UAT.

QR mới dùng fragment token nên không ghi token vào URL request/access-log. Khi cấp lại sẽ thu hồi tất cả tem báo lỗi trước của thiết bị; chỉ nhận token bản rõ một lần để in. Không lưu token trong Git, audit hoặc localStorage. URL vượt 106 byte phải báo không cấp được tem, không cắt URL/token. Tem hồ sơ cũ không biến thành tem báo lỗi; phải in lại tem mới.

Thiết bị chuyển sang bộ phận khác, bị xóa mềm hoặc thanh lý: tem báo sự cố cũ không còn dùng được; IT cần cấp tem mới trong scope hiện tại. Đổi tên/mã không tự thay tên/mã đã công bố trên tem; cấp lại tem để cập nhật. Reload trang công khai sau khi JS đã bỏ fragment cần quét lại tem; không lưu token vào bộ nhớ trình duyệt lâu dài.

Báo lỗi công khai chỉ hiển thị mã/tên được IT công bố khi cấp tem; tên/liên hệ người gửi tự khai. Không upload, email, SMS, tự chọn kỹ thuật viên hoặc đổi trạng thái máy. IT duyệt mới chạy service ticket hiện có: kiểm pending, scope hiện tại, asset chưa thanh lý, lock/version, audit/transaction.

Rollback: tắt cờ trước, giữ báo lỗi/bảng để đối chiếu. Nếu quay lại catalogue cũ, phải vô hiệu đúng ba quyền incident và tăng auth_revision cho user bị ảnh hưởng trước phục hồi source; cần script đã review riêng, không đổi quyền khác. Không DROP hoặc restore DB đè dữ liệu mới.

Thời hạn lưu tên/liên hệ dự kiến 90 ngày; v1 chưa tự chạy cron/purge. User cần duyệt quy trình lưu trữ trước mở công khai. Rate limit sử dụng IP thực REMOTE_ADDR, không tin X-Forwarded-For; proxy/NAT có thể dùng chung quota. IP được HMAC rồi ánh xạ 4096 ô cố định cho quota request để giới hạn kích thước; có thể chặn chung khi trùng ô. Quota gửi riêng theo HMAC IP, token, store. Các hàng quota gửi tăng theo số nguồn đã gửi thành công; cần theo dõi dung lượng, chưa tự xóa dữ liệu.

Khi báo kết quả chỉ dán schema, version, status/error, engine, counts. Không gửi token, khóa, credential, nội dung báo lỗi hoặc liên hệ thật.
