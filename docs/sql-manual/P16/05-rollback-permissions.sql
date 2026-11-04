-- CHỈ KHI USER QUYẾT ĐỊNH ROLLBACK SOURCE PHASE16. Agent chưa chạy.
-- Code cũ không nhận 4permission mới: phải tắt chúng TRƯỚC khi restore source cũ.
-- Không xóa bảng/dữ liệu kiểm kê, không đổi các quyền cũ. Không chạy trong lần cài mới.
-- A TRƯỚC: user thay <<STORE_ID>> bằng đúng số; xem rõ toàn bộ tài khoản bị ảnh hưởng.
SELECT DATABASE() AS selected_schema;
SELECT store_id,user_id,permission_key,active FROM ita_user_permissions
 WHERE store_id=<<STORE_ID>> AND active=1
 AND permission_key IN ('inventory.read','inventory.create','inventory.record','inventory.close');
-- B THỬ: trọn khối một lần Go. ROLLBACK mặc định.
-- Kiểm trong transaction active_new_permissions=0; sau ROLLBACK phải trở lại số A.
-- Khi quyết định rollback thật: chạy lại cùng khối với COMMIT thay đúng ROLLBACK.
START TRANSACTION;
UPDATE ita_user_roles r SET r.auth_revision=r.auth_revision+1
 WHERE r.store_id=<<STORE_ID>> AND EXISTS
 (SELECT 1 FROM ita_user_permissions p WHERE p.store_id=r.store_id AND p.user_id=r.user_id
 AND p.active=1 AND p.permission_key IN ('inventory.read','inventory.create','inventory.record','inventory.close'));
UPDATE ita_user_permissions SET active=0
 WHERE store_id=<<STORE_ID>> AND active=1
 AND permission_key IN ('inventory.read','inventory.create','inventory.record','inventory.close');
SELECT COUNT(*) AS active_new_permissions FROM ita_user_permissions
 WHERE store_id=<<STORE_ID>> AND active=1
 AND permission_key IN ('inventory.read','inventory.create','inventory.record','inventory.close');
ROLLBACK;
-- C SAU: sau COMMIT thật số0; sau bản thử vẫn bằng số trước. Lỗi thì dừng.
SELECT COUNT(*) AS active_new_permissions FROM ita_user_permissions
 WHERE store_id=<<STORE_ID>> AND active=1
 AND permission_key IN ('inventory.read','inventory.create','inventory.record','inventory.close');
-- Sau COMMIT mới restore source cũ; đăng xuất/đăng nhập lại. Không restore DB đè hoặc DROP.
-- D GỬI: mã P16-05, store_id, số hàng trước/sau, ROLLBACK/COMMIT, errno; không secret.
