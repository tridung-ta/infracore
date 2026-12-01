-- HOST ONLY — chỉ DB HOST dung_infracore; chỉ khi user sẵn sàng deploy.
-- phpMyAdmin dùng được cho DDL tự commit; mỗi lần Go có thể là connection mới.
-- Không dựa vào SET SESSION/transaction từ lần Go trước; xem quy tắc README.
-- ỨNG VIÊN, chưa được chọn: chỉ tạo ita_user_permissions nếu H1 chứng minh bảng thiếu
-- Tài khoản: DDL host do user chọn. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency không có bảng ngoài đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_user_permissions';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE ita_user_permissions (
    store_id INT NOT NULL,
    user_id INT NOT NULL,
    permission_key VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    active TINYINT UNSIGNED NOT NULL DEFAULT 1,
    updated_by INT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (store_id,user_id,permission_key),
    KEY idx_ita_permissions_key (store_id,permission_key,active,user_id),
    CONSTRAINT ck_ita_permissions_store CHECK (store_id > 0),
    CONSTRAINT ck_ita_permissions_user CHECK (user_id > 0),
    CONSTRAINT ck_ita_permissions_active CHECK (active IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=0, CHECK=3
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_user_permissions';
SHOW COLUMNS FROM `ita_user_permissions`;
SHOW INDEX FROM `ita_user_permissions`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_user_permissions' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã H2-007-01-ita_user_permissions-NEU_THIEU.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/007_ita_user_permissions.sql; SHA256=42683310510e148605ea86891d6d272df4025f76c3d6702554a99266a05a2ac2.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
-- CAPABILITIES tắt: luồng auth/role fallback không đọc ita_user_permissions; bật: bắt buộc bảng, grant runtime, mapping hợp lệ. Tạo bảng rỗng KHÔNG bật cờ và KHÔNG tự cấp quyền. Account-create vẫn có writer bảng này; chưa thử tính năng đó khi chưa sẵn sàng.
-- Nếu bảng đã có dù khác định nghĩa: KHÔNG chạy CREATE/không ALTER tự đoán. Gửi metadata H1 đã lọc để chọn phương án.
