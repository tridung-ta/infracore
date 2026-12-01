-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Phục hồi mapping nếu browser baseline dừng giữa chừng; user chạy, agent CHƯA CHẠY.
-- Không reset/xóa audit, không giả đây là thao tác UI hoặc fixture mới để rerun.
-- A. TRƯỚC — chỉ đọc. Kỳ vọng đúng fixture/4user, admin900001 vẫn active.
SELECT DATABASE(),@@port,VERSION(),CURRENT_USER();
SELECT setting_value FROM ita_settings WHERE store_id=1 AND setting_key='_local_fixture_marker';
SELECT user_id,role,enabled,auth_revision FROM ita_user_roles WHERE store_id=1 ORDER BY user_id;
SELECT user_id,department_id,active FROM ita_user_scopes WHERE store_id=1 AND user_id IN (900002,900004);
-- marker manual-six-assets-v1, có đúng2scopeA1001 cho900002/900004;
-- revision<4294967295; không chạy nếu account/fixture khác hoặc chưa review lỗi browser.
-- B. LỆNH — cùng connection, sau A khớp. Chỉ phục hồi2mapping đã bị bài test đổi.
START TRANSACTION;
UPDATE ita_user_roles SET role='system_manager',enabled=1,auth_revision=auth_revision+1,updated_by=900001 WHERE store_id=1 AND user_id=900002;
UPDATE ita_user_roles SET role='support_technician',enabled=1,auth_revision=auth_revision+1,updated_by=900001 WHERE store_id=1 AND user_id=900004;
UPDATE ita_user_scopes SET active=0 WHERE store_id=1 AND user_id IN (900002,900004);
UPDATE ita_user_scopes SET active=1 WHERE store_id=1 AND user_id IN (900002,900004) AND department_id=1001;
-- C. SAU — chỉ đọc. Kỳ vọng2mapping bật đúngrole, chỉscopeAactive, adminkhôngđổi.
SELECT user_id,role,enabled,auth_revision FROM ita_user_roles WHERE store_id=1 ORDER BY user_id;
SELECT user_id,department_id,active FROM ita_user_scopes WHERE store_id=1 AND user_id IN (900002,900004);
-- Chỉ khi đúng, chạy riêng COMMIT; nếu lỗi/sai, chạy riêng ROLLBACK; không chạy cảhai.
-- COMMIT;
-- ROLLBACK;
-- D. DÁN KẾT QUẢ: mãfile, schema/port/version, A/Cmetadata/affectedrows/revision,
-- COMMIT/ROLLBACK; khôngcredential. Các sessioncũ phải login lại. UserSQLrecovery
-- khôngtựtạoaudit nghiệpvụ. Nếu assetname cònđổi, user phục hồi quaUIbằngversionmới.
