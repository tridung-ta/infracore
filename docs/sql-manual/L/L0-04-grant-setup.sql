-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Chỉ cấp quyền setup trên schema đang chọn
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: đã chọn schema LOCAL; setup tồn tại; không quyền rộng ngoài schema
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT GRANTEE,TABLE_SCHEMA,PRIVILEGE_TYPE FROM information_schema.SCHEMA_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE();

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
GRANT CREATE,ALTER,INDEX,REFERENCES,SELECT,INSERT,UPDATE ON `<<SCHEMA_DANG_CHON>>`.* TO 'ita_local_setup'@'127.0.0.1';

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng7quyền nêu trên, IS_GRANTABLE=NO; không global/DDL credential trong app
SELECT GRANTEE,TABLE_SCHEMA,PRIVILEGE_TYPE,IS_GRANTABLE FROM information_schema.SCHEMA_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() AND GRANTEE=CONCAT(CHAR(39),'ita_local_setup',CHAR(39),'@',CHAR(39),'127.0.0.1',CHAR(39));
-- D. DÁN KẾT QUẢ: mã L0-04-grant-setup.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Thay <<SCHEMA_DANG_CHON>> bằng đúng giá trị DATABASE() vừa kiểm; không dùng *.* hoặc thêm DROP/DELETE.
