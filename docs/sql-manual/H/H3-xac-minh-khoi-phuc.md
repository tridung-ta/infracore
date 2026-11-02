# HOST ONLY — H3: xác minh và xử lý sai, không phá dữ liệu

## A — trước, chỉ đọc

Chạy lại H1 và lập bảng trước/sau của từng H2; kiểm DATABASE(), engine/cột/index/FK/CHECK/source. Cờ capabilities và runtime grants là phạm vi riêng cần user duyệt; gói H không cấp quyền.

## B — lệnh kiểm, không SQL ghi
```sql
SELECT DATABASE(),VERSION();
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_user_roles','ita_user_scopes','ita_login_limits','ita_network_links','ita_user_permissions') ORDER BY TABLE_NAME;
SELECT TABLE_NAME,CONSTRAINT_NAME,CONSTRAINT_TYPE FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_user_roles','ita_user_scopes','ita_login_limits','ita_network_links','ita_user_permissions') ORDER BY TABLE_NAME,CONSTRAINT_TYPE,CONSTRAINT_NAME;
```

## C — sau/khôi phục khi lỗi

DDL implicit commit, ROLLBACK không hoàn tác CREATE. Tạo nhầm bảng/schema hoặc sai định nghĩa: dừng deploy/writer liên quan; giữ nguyên bảng/dữ liệu, không DROP/rename/TRUNCATE/restore đè. Ghi đích thực tế/file/lệnh/thời điểm/metadata đã lọc, giữ backup H0 và hồ sơ lỗi; **hỏi user trước mọi thao tác xử lý ghi tiếp**.

Nếu cần quay source/config về bản trước, chỉ dùng backup đã review và phạm vi được duyệt; giữ bảng bổ sung chưa dùng. Restore DB là quyết định riêng có rủi ro mất dữ liệu, không làm để lấy PASS. Sau khi dừng, chạy lại các truy vấn chỉ đọc ở B và H1 để ghi hiện trạng; không tiếp tục CREATE khác.

## D — gửi lại
Gửi H3: mã DDL đã chạy, expected/actual metadata, trạng thái app/deploy, mốc backup và đề nghị xử lý. Không gửi rows/khóa/dump. Gói H không có seed/grant/revoke/fault CHECK/isolation/load.
