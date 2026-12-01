-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Đối chiếu effective grants cuối
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: runtime không có quyền ghi schema/global; mọi bảng L9 đã kiểm
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT GRANTEE,TABLE_SCHEMA,PRIVILEGE_TYPE FROM information_schema.SCHEMA_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE();

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
SHOW GRANTS FOR 'ita_local_runtime'@'127.0.0.1';
SHOW GRANTS FOR 'ita_local_setup'@'127.0.0.1';

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: SHOW GRANTS khớp từngL9, không role/global/schema write cho runtime; setup schema7quyền; grant optionNO
SELECT GRANTEE,TABLE_NAME,PRIVILEGE_TYPE,IS_GRANTABLE FROM information_schema.TABLE_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() ORDER BY GRANTEE,TABLE_NAME,PRIVILEGE_TYPE;
SELECT GRANTEE,TABLE_NAME,COLUMN_NAME,PRIVILEGE_TYPE FROM information_schema.COLUMN_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() ORDER BY GRANTEE,TABLE_NAME,COLUMN_NAME;
-- D. DÁN KẾT QUẢ: mã L9-99-verify-grants.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SHOW GRANTS MariaDB có thể chứa IDENTIFIED BY PASSWORD/auth material. KHÔNG gửi nguyên văn. Chỉ gửi dòng quyền đã che TO/auth/hash và metadata privilege; nếu có role, kiểm từng role/effective grant trước fault test.
