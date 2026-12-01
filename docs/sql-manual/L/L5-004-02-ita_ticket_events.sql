-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Migration004: chỉ tạo ita_ticket_events
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: table_da_co=0; dependency ita_tickets đã đúng source/InnoDB
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS table_da_co FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_ticket_events';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_tickets');

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
CREATE TABLE `ita_ticket_events` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `store_id` INT NOT NULL,
    `ticket_id` BIGINT UNSIGNED NOT NULL,
    `from_status` ENUM('pending', 'resolved', 'failed') NULL,
    `to_status` ENUM('pending', 'resolved', 'failed') NOT NULL,
    `user_id` INT NOT NULL COMMENT 'Application-validated dc_users.id',
    `note` TEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_ita_events_ticket` (`store_id`, `ticket_id`, `created_at`, `id`),
    CONSTRAINT `fk_ita_events_ticket` FOREIGN KEY (`store_id`, `ticket_id`)
        REFERENCES `ita_tickets` (`store_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `ck_ita_events_store` CHECK (`store_id` > 0),
    CONSTRAINT `ck_ita_events_transition` CHECK (
        (`from_status` IS NULL AND `to_status` = 'pending')
        OR (`from_status` IS NOT NULL AND `from_status` = 'pending' AND `to_status` IN ('resolved', 'failed'))
        OR (`from_status` IS NOT NULL AND `from_status` = 'failed' AND `to_status` = 'pending')
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: đúng1bảng InnoDB/utf8mb4_unicode_ci; cột/index theo source; FK=1, CHECK=2
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_ticket_events';
SHOW COLUMNS FROM `ita_ticket_events`;
SHOW INDEX FROM `ita_ticket_events`;
SELECT CONSTRAINT_TYPE,COUNT(*) AS n FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='ita_ticket_events' GROUP BY CONSTRAINT_TYPE;
-- D. DÁN KẾT QUẢ: mã L5-004-02-ita_ticket_events.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source: database/migrations/004_ita_operations.sql; SHA256=3efbb41b7f96b4965194594430633aa167f9b83299d54696414e6ed5a53354a6.
-- Chỉ lấy nguyên CREATE TABLE, bỏ session SET/USE của source; không đổi định nghĩa.
