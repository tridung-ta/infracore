# F18.RELEASEHARDEN02 — Chứng minh visibility trước xóa tài khoản

User đã duyệt BE_GATE_RELEASE_HARDENING_20261116.md. Không tự cấp quyền, đổi cấu hình private hoặc chạy SQL trên host.

## Cách chặn fail-closed

Service xóa gọi `ItaDeletionVisibility::requireComplete()` trước preview, trước lấy khóa PM và ngay trước bước DELETE native không thể hoàn tác. Guard đọc `DATABASE()` và `SHOW GRANTS FOR CURRENT_USER()` từ chính connection của ứng dụng, không dựa vào user phpMyAdmin hoặc việc metadata trả rỗng.

Chỉ chấp nhận grant trực tiếp SELECT/ALL bao phủ schema hiện tại hoặc global. Schema khớp literal, có xử lý identifier backtick và escape wildcard literal. Grant table/column, wildcard schema không xác minh, role-only/default role không có direct proof, query/result sai định dạng và bất kỳ partial REVOKE đều không đủ bằng chứng: trả 503 và dừng. Role-only có thể thực sự có quyền, nhưng guard không tự suy ra hoặc mở rộng quyền từ role đó.

Không xuất raw SHOW GRANTS hoặc authentication clause/digest ra client/log. Lỗi query được thay bằng thông báo chung. Quyền Admin IT trong ứng dụng và quyền DB của connection là hai lớp độc lập; không có thay đổi role người dùng hay rollout flag.

Nếu proof mất sau khi các hàng quyền đã được dọn trong transaction, kiểm tra cuối chặn DELETE native và rollback quyền/audit thành công. Native còn nguyên; với MyISAM, audit ý định bền vững từ trước vẫn được giữ và không bị đánh dấu là xóa thành công. Giữ toàn bộ auth/store/self/last-admin/provenance/version/CSRF/reauth/PM/FK guards cũ.

## Kiểm chứng local

- `php tests/ita_deletion_visibility.php`: **28 checks** pure strings, không DB; direct/global/schema SELECT, ALL, escaped identifiers, table/column/role/wildcard, partial revoke hai thứ tự, malformed/empty rows/schema.
- `php tests/ita_user_delete.php` và `--capabilities`: **128 checks mỗi chế độ**, real service/auth + transport giả. Bao gồm proof thiếu trước metadata/PM lock/writes; lỗi grant query không lộ chi tiết; proof mất trước native với MyISAM/InnoDB, quyền được rollback và không có success audit sai.
- `php tests/ita_user_delete.php --legacy-pm`: **2 checks** đạt, giữ chặn writer legacy không phối hợp khóa.
- Hồi quy tạo role45/cap139, profile role92/cap83, auth29/routing19, HTTP guard109 và syntax PHP/JS liên quan đạt. Source không thay UI quản lý tài khoản.
- Playwright `tests/ita_user_delete_browser.js`: **376 checks** đạt; có preview503 ở hai chế độ quyền, không mở dialog/không hỏi mật khẩu, không POST và danh sách vẫn giữ. Đồng thời hồi quy hai theme/ba widths/template đủ-thiếu/session watcher. API routed mock, không gọi là DB E2E.
- Lần browser đầu ECONNREFUSED vì RAM server chưa chạy được giữ ở `.tmp/release-hardening-browser-before-start-20261116.log`; sau khởi động đúng Node server, kết quả đạt ở `.tmp/release-hardening-browser-20261116.log`. Đây là lỗi môi trường fixture, không phải source host.
- SQL backfill contract **106/106 PASS**, giữ default dry run; không SQL được thực thi.
- Review độc lập không tìm thấy finding chặn trong phạm vi source. Chưa kiểm MySQL/MariaDB grant output/locking/concurrency thật hoặc FPM/host UAT.

## Triển khai source và kiểm tra runtime

Hai file runtime phải cập nhật cùng đợt:

- `classes/services/itauserdeletionservice.class.php`
- `classes/services/itadeletionvisibility.class.php` (mới)

Backup DB/source ngoài webroot, bảo trì, upload đủ file nếu user quyết định deploy. Không trộn service mới với helper thiếu. Agent push GitHub không phải deploy host.

Nếu preview báo chưa chứng minh SELECT schema, giữ nguyên chặn xóa. DBA cần xác minh trực tiếp trên connection/user của ứng dụng; SHOW GRANTS chạy từ phpMyAdmin user khác không chứng minh được runtime. Không gửi raw kết quả có hash xác thực lên chat và không tự cấp ALL/DDL/DELETE toàn schema. Không sửa guard để vượt qua nếu quyền qua role/default-role hoặc schema pattern chưa được hỗ trợ.

Không cần thêm bảng/cột. SQL backfill đã sửa là cho lần chuyển capability riêng được duyệt, không phải lệnh bắt buộc sau upload helper này. Với store đã có quyền, không xóa quyền hay nới empty-store guard để chạy lại.

Hoàn tác code bằng backup hai file; việc quay lại service cũ sẽ mất guard mới, không khuyến nghị như cách vượt lỗi grants. Rollback code không phục hồi tài khoản đã xóa trước đó. Trong lúc UAT, không đồng thời sửa grants/schema hoặc chạy writer legacy/DBA không theo khóa. TLS hostname mismatch của host vẫn cần quản trị hosting xử lý riêng; không bypass kiểm TLS.
