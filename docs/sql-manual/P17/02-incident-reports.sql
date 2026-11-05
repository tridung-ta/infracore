-- USER RUNS MANUALLY. No agent DB access. Stop on any error.
-- BEFORE: tokens/tickets/assets exist InnoDB; reports absent. Expected three prerequisite rows.
SELECT DATABASE() selected_schema;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_assets','ita_tickets','ita_asset_report_tokens','ita_incident_reports');
SHOW INDEX FROM ita_tickets;
-- Expected: unique index (store_id,id), otherwise STOP before DDL.
-- COMMAND: DDL auto-commits.
CREATE TABLE ita_incident_reports (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
 store_id INT NOT NULL,
 token_id BIGINT UNSIGNED NOT NULL,
 asset_id BIGINT UNSIGNED NOT NULL,
 receipt VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 request_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 payload_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 issue TEXT NOT NULL,
 reporter_name VARCHAR(100) NOT NULL DEFAULT '',
 contact VARCHAR(200) NOT NULL DEFAULT '',
 state ENUM('new','accepted','rejected') NOT NULL DEFAULT 'new',
 revision INT UNSIGNED NOT NULL DEFAULT 1,
 ticket_id BIGINT UNSIGNED NULL,
 decision_note VARCHAR(1000) NULL,
 decided_by INT NULL,
 decided_at DATETIME NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(id), UNIQUE KEY uq_incident_request(store_id,token_id,request_hash),
 UNIQUE KEY uq_incident_receipt(receipt), KEY idx_incident_scope(store_id,asset_id,id),
 KEY idx_incident_queue(store_id,state,id),
 CONSTRAINT fk_incident_token FOREIGN KEY(store_id,token_id) REFERENCES ita_asset_report_tokens(store_id,id),
 CONSTRAINT fk_incident_asset FOREIGN KEY(store_id,asset_id) REFERENCES ita_assets(store_id,id),
 CONSTRAINT fk_incident_ticket FOREIGN KEY(store_id,ticket_id) REFERENCES ita_tickets(store_id,id),
 CONSTRAINT ck_incident_revision CHECK(revision>0),
 CONSTRAINT ck_incident_issue CHECK(CHAR_LENGTH(TRIM(issue)) BETWEEN 1 AND 2000),
 CONSTRAINT ck_incident_decision CHECK((state='new' AND ticket_id IS NULL AND decided_by IS NULL AND decided_at IS NULL) OR (state='accepted' AND ticket_id IS NOT NULL AND decided_by IS NOT NULL AND decided_at IS NOT NULL) OR (state='rejected' AND ticket_id IS NULL AND decided_by IS NOT NULL AND decided_at IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- AFTER: zero rows. Report schema, table name/engine/count, no personal data.
SELECT COUNT(*) expected_zero FROM ita_incident_reports;
SHOW CREATE TABLE ita_incident_reports;
