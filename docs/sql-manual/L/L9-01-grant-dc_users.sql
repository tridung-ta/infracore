-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Grant runtime riêng dc_users
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: bảng tồn tại đúng cấu trúc; runtime không có global/schema quyền ghi hoặc role rộng; đúng root/3307
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users';
SELECT GRANTEE,PRIVILEGE_TYPE FROM information_schema.USER_PRIVILEGES;
SELECT GRANTEE,PRIVILEGE_TYPE FROM information_schema.SCHEMA_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE();

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
GRANT SELECT (id,store_id,username,email,fullname,status,type,password,password_hash),
UPDATE (last_login,password_hash,username,fullname,email,password,status),
INSERT (store_id,username,fullname,email,password,password_hash,type,status)
ON `<<SCHEMA_DANG_CHON>>`.`dc_users` TO 'ita_local_runtime'@'127.0.0.1';

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: chỉ quyền như lệnhB; không grantable/quyền DDL/DELETE, audit/events không UPDATE
SELECT GRANTEE,TABLE_NAME,PRIVILEGE_TYPE,IS_GRANTABLE FROM information_schema.TABLE_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users';
SELECT GRANTEE,TABLE_NAME,COLUMN_NAME,PRIVILEGE_TYPE FROM information_schema.COLUMN_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users';
-- D. DÁN KẾT QUẢ: mã L9-01-grant-dc_users.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Nếu source nativeFields thực sự cần cột INSERT extra có trong allowlist, cấp thêm ĐÚNG cột đã review; không grant INSERT toàn schema. Không grant UPDATE id/store_id/type. Seed native bằng setup, không runtime. Không gửi hash trong SHOW GRANTS.
-- Chỉ root kiểm SHOW GRANTS FOR ita_local_runtime@127.0.0.1 bằng file L9-99; không copy auth/hash về chat.
