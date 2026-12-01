-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- CHECK enforcement, lỗi4025 phải đúng constraint ck_ita_events_transition
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: check_on1,InnoDB,ticket4001store1; ghi count trước (seedmới=2); dùng cùngconnection cho01a/01b
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT @@SESSION.check_constraint_checks AS check_on; SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_ticket_events'; SELECT id,store_id FROM ita_tickets WHERE id=4001; SELECT COUNT(*) n FROM ita_ticket_events WHERE store_id=1 AND ticket_id=4001;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
SET @events_before=(SELECT COUNT(*) FROM ita_ticket_events WHERE store_id=1 AND ticket_id=4001);
START TRANSACTION;
INSERT INTO ita_ticket_events(store_id,ticket_id,from_status,to_status,user_id,note) VALUES (1,4001,'resolved','pending',900001,'TEST invalid CHECK');

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: INSERT phải lỗi4025 nhắc ck_ita_events_transition; count bằngtrước; nếuINSERTđượcnhận thìKHÔNGĐẠT; lỗiFK/permission/syntaxkhác không chứngminhCHECK
SELECT COUNT(*) AS n_trong_transaction,@events_before AS n_truoc FROM ita_ticket_events WHERE store_id=1 AND ticket_id=4001;
-- D. DÁN KẾT QUẢ: mã L11-01a-check-ticket-events.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Dù lỗi hay INSERTđượcnhận, tiếp L11-01b trênCÙNG connection để ROLLBACK, không COMMIT. GUI có thể dừng batch tại lỗi, tự chọn phầnC rồi01b. Không chạy HOST.
