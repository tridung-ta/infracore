-- HOST ONLY — chỉ DB HOST dung_infracore; chỉ khi user sẵn sàng deploy.
-- phpMyAdmin dùng được cho DDL tự commit; mỗi lần Go có thể là connection mới.
-- Không dựa vào SET SESSION/transaction từ lần Go trước; xem quy tắc README.
-- ỨNG VIÊN, chưa được chọn: chỉ tạo ita_login_limits nếu H1 chứng minh bảng thiếu
-- Tài khoản: DDL host do user chọn. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency không có bảng ngoài đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_login_limits';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_login_limits` (
    `store_id` INT NOT NULL,
    `bucket_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    `attempts` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `window_started` DATETIME NOT NULL,
    `last_attempt` DATETIME NOT NULL,
    PRIMARY KEY (`store_id`,`bucket_hash`),
    KEY `idx_ita_limits_expiry` (`last_attempt`),
    CONSTRAINT `ck_ita_limits_store` CHECK (`store_id` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=0, CHECK=1
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_login_limits';
SHOW COLUMNS FROM `ita_login_limits`;
SHOW INDEX FROM `ita_login_limits`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_login_limits' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã H2-005-03-ita_login_limits-NEU_THIEU.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/005_ita_auth.sql; SHA256=29008ae88f597a29e198958668263686d48921235bfe8c9d5958fef3d1092043.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
-- Nếu bảng đã có dù khác định nghĩa: KHÔNG chạy CREATE/không ALTER tự đoán. Gửi metadata H1 đã lọc để chọn phương án.
