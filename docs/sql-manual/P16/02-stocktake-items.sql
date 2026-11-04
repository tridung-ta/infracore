-- USER MANUAL / HOST. Chưa chạy. Chọn từng khối A/B/C.
-- A TRƯỚC: exists=0; bảng đợt và assets InnoDB, unique(store_id,id).
SELECT DATABASE() AS selected_schema;
SELECT COUNT(*) AS table_exists FROM information_schema.TABLES
 WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_stocktake_items';
SHOW CREATE TABLE ita_stocktakes;
SHOW INDEX FROM ita_assets;
-- B LỆNH. DDL tự commit; lỗi DỪNG, không retry hoặc xóa bảng.
CREATE TABLE ita_stocktake_items (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
 store_id INT NOT NULL,
 stocktake_id BIGINT UNSIGNED NOT NULL,
 asset_id BIGINT UNSIGNED NOT NULL,
 snapshot_code VARCHAR(64) NOT NULL,
 snapshot_name VARCHAR(200) NOT NULL,
 snapshot_location VARCHAR(255) NOT NULL DEFAULT '',
 snapshot_status VARCHAR(30) NOT NULL,
 outcome ENUM('unchecked','found','missing','different') NOT NULL DEFAULT 'unchecked',
 note VARCHAR(2000) NOT NULL DEFAULT '',
 revision INT UNSIGNED NOT NULL DEFAULT 1,
 recorded_by INT NULL,
 recorded_at DATETIME NULL,
 PRIMARY KEY(id),
 UNIQUE KEY uq_ita_stocktake_asset(store_id,stocktake_id,asset_id),
 KEY idx_ita_stocktake_items_page(store_id,stocktake_id,outcome,id),
 KEY idx_ita_stocktake_items_asset(store_id,asset_id),
 CONSTRAINT fk_ita_stocktake_item_batch FOREIGN KEY(store_id,stocktake_id)
  REFERENCES ita_stocktakes(store_id,id),
 CONSTRAINT fk_ita_stocktake_item_asset FOREIGN KEY(store_id,asset_id)
  REFERENCES ita_assets(store_id,id),
 CONSTRAINT ck_ita_stocktake_item_revision CHECK(revision>0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- C SAU: bảng InnoDB; FK2, CHECK1; rows=0.
SHOW CREATE TABLE ita_stocktake_items;
SELECT COUNT(*) AS rows_after_create FROM ita_stocktake_items;
-- D GỬI: P16-02 + schema/kết quả A/C/errno, không secret.
