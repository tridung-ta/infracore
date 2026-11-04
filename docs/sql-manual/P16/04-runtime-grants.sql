-- USER MANUAL / HOST. Chưa chạy. Không dùng credential ứng dụng để làm DDL.
-- A TRƯỚC: đúng schema và hai bảng mới; user kiểm tên account runtime trong panel riêng.
SELECT DATABASE() AS selected_schema;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES
 WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_stocktakes','ita_stocktake_items');
-- User thay <<SCHEMA_DANG_CHON>> đúng kết quả DATABASE(), không có USE.
-- <<RUNTIME_USER>>/<<RUNTIME_HOST>> là account đã tồn tại trong panel, không tạo account/password.
-- B LỆNH: chỉ khi panel cho phép quản lý grant. Nếu access denied: dừng, dùng panel host.
GRANT SELECT,
 INSERT(store_id,department_id,title,due_date,created_by),
 UPDATE(state,revision,closed_by,closed_at)
 ON `<<SCHEMA_DANG_CHON>>`.ita_stocktakes TO '<<RUNTIME_USER>>'@'<<RUNTIME_HOST>>';
GRANT SELECT,
 INSERT(store_id,stocktake_id,asset_id,snapshot_code,snapshot_name,snapshot_location,snapshot_status),
 UPDATE(outcome,note,revision,recorded_by,recorded_at)
 ON `<<SCHEMA_DANG_CHON>>`.ita_stocktake_items TO '<<RUNTIME_USER>>'@'<<RUNTIME_HOST>>';
-- C SAU: chỉ các quyền nêu trên (hoặc quyền runtime có sẵn do host quản lý).
-- Không thêm DELETE/DROP/CREATE/ALTER/GRANT OPTION. Không cần FLUSH PRIVILEGES.
SHOW GRANTS FOR '<<RUNTIME_USER>>'@'<<RUNTIME_HOST>>';
-- D GỬI: P16-04 + đã cấp bảng/quyền nào hoặc errno.
-- Không gửi nguyên SHOW GRANTS nếu có mật khẩu/hash/credential; chỉ tóm tắt quyền đã lọc.
