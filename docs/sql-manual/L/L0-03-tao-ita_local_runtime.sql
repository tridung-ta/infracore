-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Chỉ tạo account ita_local_runtime@127.0.0.1
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: không có principal này; đúng root/3307/schema LOCAL
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT User,Host FROM mysql.user WHERE User='ita_local_runtime';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE USER 'ita_local_runtime'@'127.0.0.1' IDENTIFIED BY '<<MAT_KHAU_RUNTIME>>';

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1principal host127.0.0.1; chưa có quyền ghi dữ liệu
SELECT User,Host FROM mysql.user WHERE User='ita_local_runtime';
-- D. DÁN KẾT QUẢ: mã L0-03-tao-ita_local_runtime.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Password mới độc lập; thay placeholder bằng random ASCII an toàn SQL (ví dụ chữ/số/_/-); không đưa password lên chat/history chia sẻ.
