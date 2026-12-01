-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Tạo schema mới bằng root; chưa chọn schema cũ
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: server_port=3307, MariaDB10.6.x, đúng datadir instance mới; tên dự kiến infracore_local_uat chưa tồn tại; không tin chỉ tên DB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT @@hostname AS server_host,@@datadir AS instance_datadir;
SELECT SCHEMA_NAME FROM information_schema.SCHEMATA ORDER BY SCHEMA_NAME;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE DATABASE `<<TEN_SCHEMA_LOCAL>>` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: thêm đúng schema dự kiến; sau đó BẤM CHỌN schema mới trong GUI, không chạy lệnh đổi schema
SELECT SCHEMA_NAME,DEFAULT_CHARACTER_SET_NAME,DEFAULT_COLLATION_NAME FROM information_schema.SCHEMATA ORDER BY SCHEMA_NAME;
-- D. DÁN KẾT QUẢ: mã L0-01-tao-schema.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Thay <<TEN_SCHEMA_LOCAL>> bằng tên LOCAL đã duyệt (infracore_local_uat). Không để placeholder khi chạy. Không tự xóa schema nếu tạo nhầm.
