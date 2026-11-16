# BE-GATE F18.RELEASEHARDEN01/02 — Hai việc còn lại trước bàn giao

Trạng thái: user đã duyệt ngày 16/11/2026. Hai mục source đã được sửa và kiểm thử local: BACKFILL_PERMISSION_VERIFY_20261116.md và DELETION_VISIBILITY_VERIFY_20261116.md. Cho phép tiếp tục push nhánh hiện tại theo yêu cầu user; không merge main/gắn tag nghiệm thu/deploy hoặc thực thi SQL host.

## F18.RELEASEHARDEN01 — Backfill quyền còn thiếu

Đã tái hiện bằng parser source và PHP preset export: phase14_permissions_backfill.sql có 88 cặp role/key, preset hiện tại có 106; thiếu 18 cặp inventory/incident, không có cặp thừa. Nếu dùng để chuyển capability, Admin backfill thiếu key không thể tự cấp lại vì delegation không cho cấp quyền actor không có.

Phạm vi xin duyệt: cập nhật đúng danh sách role/preset trong `database/host/phase14_permissions_backfill.sql`; giữ NULL guard, kiểm môi trường/operator/store, transaction, khóa, default ROLLBACK và giới hạn không ghi native. Không sửa dữ liệu host hoặc nới test để PASS. Nếu host đã backfill, phải xác minh tài khoản/policy thực trước khi soạn SQL sửa riêng; không tự cấp thêm quyền hàng loạt cho người đang dùng quyền tùy chỉnh. Mọi lệnh áp dụng host do user chạy riêng sau backup/dry run.

Migration: không thêm bảng/cột. Phần này là sửa artifact quyền dành cho lần chuyển đổi được duyệt, không tự bật capability flag. Verify: static preset equality 106/106 và guard contract; chưa hứa DB/UAT.

## F18.RELEASEHARDEN02 — Xóa tài khoản phải chứng minh đủ visibility

Hiện service dùng INFORMATION_SCHEMA để tìm liên kết. Runtime DB user có thể không thấy bảng không được cấp quyền, khiến “không thấy” bị hiểu nhầm là “không tồn tại”. Chưa có bằng chứng host đang bị thiếu visibility, nhưng không thể coi absence metadata là bằng chứng an toàn để DELETE native.

Phạm vi xin duyệt: thêm guard fail-closed trước preview và trước DELETE trong lớp xóa tài khoản/PM helper. Chỉ cho phép khi chứng minh connection thực có SELECT bao phủ schema hiện tại qua grant trực tiếp phù hợp; grant/role/partial revoke không chứng minh được phải trả lỗi kiểm tra quyền, không tiếp tục xóa. `SHOW GRANTS` xử lý trong bộ nhớ, không log credential/authentication digest. Không tự cấp GRANT, đổi user, mở rộng quyền DB hoặc chỉnh cấu hình host. Có thể bổ sung preflight chỉ đọc để DBA đối chiếu runtime với phpMyAdmin.

File dự kiến: service guard mới dưới classes/services, ItaUserDeletionService, test fake grant visibility/hidden PM/business tables, tài liệu. Giữ auth Admin IT, provenance, scopes, self/last-admin, version/CSRF, lịch sử và audit MyISAM đã duyệt; không thay schema/engine hoặc module PM cũ.

Rủi ro/backup: runtime hiện đủ quyền có thể cần DBA xác minh lại nếu grant thông qua role/không parse an toàn; chức năng xóa sẽ tạm bị chặn thay vì tiếp tục khi chưa chứng minh được visibility. Backup source/DB trước UAT; user xử lý đúng grants riêng nếu cần, không cấp DDL/DELETE toàn schema. Không chạy destructive tests hoặc SQL trên host từ agent.

Verify dự kiến: metadata thiếu do privilege vẫn bị chặn trước ghi; grant hợp lệ/không hợp lệ, role/partial revoke/khác schema, lỗi query, thông báo UI, hồi quy PM và session. PHP transport giả/static/browser trước; MySQL/MariaDB và runtime grants UAT phải phân biệt riêng.

## HTTPS host — phần vận hành riêng

Ngày 16/11/2026, HTTPS mặc định xác minh thất bại vì certificate hostname mismatch cho infracore.dung.derasoft.com. Quản trị hosting cần cấp/gắn chứng chỉ đúng tên miền. Không thay cấu hình server hoặc bỏ kiểm TLS để làm test xanh; không nằm trong hai thay đổi source trên.

Sau khi source được commit và quét lại, tiếp tục bước push GitHub đã được user yêu cầu. SSL/DB/host UAT vẫn là phần vận hành riêng, không coi kết quả source/mock là nghiệm thu production.
