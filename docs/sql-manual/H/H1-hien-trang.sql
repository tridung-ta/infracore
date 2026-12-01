-- HOST ONLY — chỉ DB HOST dung_infracore; chỉ khi user sẵn sàng deploy.
-- phpMyAdmin dùng được cho DDL tự commit; mỗi lần Go có thể là connection mới.
-- Không dựa vào SET SESSION/transaction từ lần Go trước; xem quy tắc README.
-- HOST inventory chỉđọc, chọn migrationthiếu bằngmetadata
-- Tài khoản: userHOST chỉđọc. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: đãbackupH0,đúngDBHOSTuserchọn; không LOCAL; khôngphảideploykhiuserchưasẵnsàng
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
SELECT TABLE_NAME,ENGINE,TABLE_COLLATION FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND LEFT(TABLE_NAME,4)='ita_' ORDER BY TABLE_NAME;
SELECT TABLE_NAME,COUNT(*) AS fk_count FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_TYPE='FOREIGN KEY' GROUP BY TABLE_NAME ORDER BY TABLE_NAME;
SELECT COUNT(*) AS total_ita_fk FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_TYPE='FOREIGN KEY' AND LEFT(TABLE_NAME,4)='ita_';

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: ghi bảng/cột có/thấtthiếu,engine,FKcounts; không córowcredential. 005thêmroles/scopes/limiter;006network_links;007user_permissions; KHÔNG ALTERcộtdc_users
SELECT TABLE_NAME,COLUMN_NAME,COLUMN_TYPE,IS_NULLABLE,COLUMN_DEFAULT,EXTRA FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_user_roles','ita_user_scopes','ita_login_limits','ita_network_links','ita_user_permissions') ORDER BY TABLE_NAME,ORDINAL_POSITION;
SELECT COLUMN_NAME,COLUMN_TYPE,IS_NULLABLE,COLUMN_DEFAULT FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='dc_users' AND COLUMN_NAME IN ('id','store_id','username','email','fullname','status','type','password','password_hash','last_login') ORDER BY ORDINAL_POSITION;
-- D. DÁN KẾT QUẢ: mã H1-hien-trang.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- GửimetadataH1đãlọc, khôngrows/dump/credential. Khôngtựkếtluậnthiếudựa vào lỗiUI hoặc migrationfilename. H2chưalàgóithiếuduyệtchoHOSTnày.
