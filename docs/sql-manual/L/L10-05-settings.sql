-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Định mức giả và marker seed thủ công
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: n0
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) n FROM ita_settings;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
INSERT INTO ita_settings(store_id,setting_key,setting_value) VALUES
(1,'budget_contingency_percent','10'),
(1,'currency','VND'),
(1,'display_timezone','Asia/Ho_Chi_Minh'),
(1,'license_critical_days','7'),
(1,'license_warning_days','30'),
(1,'warranty_warning_days','30'),
(1,'lifecycle_weight_age','0.5'),
(1,'lifecycle_weight_repairs','0.3'),
(1,'lifecycle_weight_cost','0.2'),
(1,'lifecycle_replace_threshold','0.8'),
(1,'lifecycle_watch_threshold','0.6'),
(1,'forecast_category_parameters','{"2001":{"units_per_person":"0","maintenance_percent":"0"},"2002":{"units_per_person":"0","maintenance_percent":"0"},"2003":{"units_per_person":"1.5","maintenance_percent":"0"},"2005":{"units_per_person":"0","maintenance_percent":"0"}}'),
(1,'_local_fixture_marker','manual-six-assets-v1');

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: 13setting,capabilities không bật bằngseed; ngân sáchcontingency10%
SELECT setting_key,setting_value FROM ita_settings WHERE store_id=1 ORDER BY setting_key;
-- D. DÁN KẾT QUẢ: mã L10-05-settings.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
