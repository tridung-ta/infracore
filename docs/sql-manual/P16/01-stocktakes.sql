-- USER MANUAL / HOST. Chưa chạy. Chỉ chọn từng khối A/B/C, không import cả file.
-- A TRƯỚC: DATABASE đúng schema user chọn; hai bảng cha InnoDB;
-- table_exists=0; cha có UNIQUE(store_id,id). Sai thì DỪNG.
SELECT DATABASE() AS selected_schema, VERSION() AS server_version;
SELECT COUNT(*) AS table_exists FROM information_schema.TABLES
 WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_stocktakes';
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES
 WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_assets','ita_departments');
SHOW INDEX FROM ita_departments;
SHOW INDEX FROM ita_assets;
-- B LỆNH: DDL tự commit, bất kỳ lỗi nào DỪNG, không tự chạy lại.
CREATE TABLE ita_stocktakes (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
 store_id INT NOT NULL,
 department_id BIGINT UNSIGNED NOT NULL,
 title VARCHAR(200) NOT NULL,
 due_date DATE NOT NULL,
 state ENUM('open','closed') NOT NULL DEFAULT 'open',
 revision INT UNSIGNED NOT NULL DEFAULT 1,
 created_by INT NOT NULL,
 closed_by INT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 closed_at DATETIME NULL,
 PRIMARY KEY(id),
 UNIQUE KEY uq_ita_stocktakes_store_id(store_id,id),
 KEY idx_ita_stocktakes_department(store_id,department_id,id),
 CONSTRAINT fk_ita_stocktakes_department FOREIGN KEY(store_id,department_id)
  REFERENCES ita_departments(store_id,id),
 CONSTRAINT ck_ita_stocktakes_revision CHECK(revision>0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- C SAU: 1bảng InnoDB; FK1, CHECK1; không dữ liệu mới.
SHOW CREATE TABLE ita_stocktakes;
SELECT COUNT(*) AS rows_after_create FROM ita_stocktakes;
-- D GỬI: P16-01 + selected_schema/version, kết quả A/C, errno nếu có; không secret.
