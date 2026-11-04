-- CAPABILITIES BẬT ONLY; user tự thay <<STORE_ID>>, <<ADMIN_ID>> bằng số đúng.
-- Agent chưa chạy. Không gửi credential. Chạy từng khối, không import nguyên file.
-- A TRƯỚC: đúng user enabled=1; đủ asset.read/access.manage/scope.store active=1;
-- inventory_rows=0. Nếu không đúng DỪNG; không bật cờ capability bằng file này.
SELECT DATABASE() AS selected_schema;
SELECT user_id,store_id,enabled,auth_revision FROM ita_user_roles
 WHERE store_id=<<STORE_ID>> AND user_id=<<ADMIN_ID>>;
SELECT permission_key,active FROM ita_user_permissions
 WHERE store_id=<<STORE_ID>> AND user_id=<<ADMIN_ID>>
 AND permission_key IN ('asset.read','access.manage','scope.store');
SELECT COUNT(*) AS inventory_rows FROM ita_user_permissions
 WHERE store_id=<<STORE_ID>> AND user_id=<<ADMIN_ID>> AND permission_key LIKE 'inventory.%';
-- B THỬ: TRỌN KHỐI một lần Go (phpMyAdmin không giữ connection giữa các Go).
-- Điều kiện đúng thì inserted_rows=4, revision tăng1 trong transaction.
-- Lần thử kết thúc ROLLBACK; SELECT cuối phải quay lại inventory_rows=0.
-- Khi đã kiểm đạt: chạy lại CÙNG KHỐI, chỉ thay ROLLBACK bằng COMMIT;
-- SELECT cuối khi đó inventory_rows=4. SQL lỗi: DỪNG, không bấm COMMIT tiếp.
START TRANSACTION;
SELECT auth_revision FROM ita_user_roles
 WHERE store_id=<<STORE_ID>> AND user_id=<<ADMIN_ID>> AND enabled=1 FOR UPDATE;
INSERT INTO ita_user_permissions(store_id,user_id,permission_key,active,updated_by)
 SELECT r.store_id,r.user_id,k.permission_key,1,r.user_id
 FROM ita_user_roles r
 CROSS JOIN (SELECT 'inventory.read' AS permission_key UNION ALL SELECT 'inventory.create'
 UNION ALL SELECT 'inventory.record' UNION ALL SELECT 'inventory.close') k
 WHERE r.store_id=<<STORE_ID>> AND r.user_id=<<ADMIN_ID>> AND r.enabled=1
 AND (SELECT COUNT(*) FROM ita_user_permissions p WHERE p.store_id=r.store_id
 AND p.user_id=r.user_id AND p.active=1 AND p.permission_key IN ('asset.read','access.manage','scope.store'))=3;
SELECT ROW_COUNT() AS inserted_rows;
UPDATE ita_user_roles r SET r.auth_revision=r.auth_revision+1
 WHERE r.store_id=<<STORE_ID>> AND r.user_id=<<ADMIN_ID>> AND r.enabled=1
 AND (SELECT COUNT(*) FROM ita_user_permissions p WHERE p.store_id=r.store_id
 AND p.user_id=r.user_id AND p.active=1 AND p.permission_key IN ('inventory.read','inventory.create','inventory.record','inventory.close'))=4;
SELECT permission_key,active FROM ita_user_permissions
 WHERE store_id=<<STORE_ID>> AND user_id=<<ADMIN_ID>> AND permission_key LIKE 'inventory.%';
ROLLBACK;
SELECT COUNT(*) AS inventory_rows FROM ita_user_permissions
 WHERE store_id=<<STORE_ID>> AND user_id=<<ADMIN_ID>> AND permission_key LIKE 'inventory.%';
-- C SAU khi COMMIT: 4quyền active=1, revision tăng1; đăng xuất/đăng nhập lại.
-- D GỬI: mã P16-03, số dòng/revision trước-sau, ROLLBACK hay COMMIT, errno; không secret.
