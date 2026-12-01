-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Phục hồi bắt buộc sau01a
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: @events_before khôngNULL; cùngconnection01a, bấtkểINSERTlỗi haythànhcông
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT @events_before AS baseline_cung_connection; SELECT COUNT(*) n FROM ita_ticket_events WHERE store_id=1 AND ticket_id=4001;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
ROLLBACK;

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: count trước=sau,invalid0; auto_incrementgap chấpnhận
SELECT COUNT(*) AS sau_rollback,@events_before AS truoc FROM ita_ticket_events WHERE store_id=1 AND ticket_id=4001; SELECT COUNT(*) AS invalid_expected_0 FROM ita_ticket_events WHERE note='TEST invalid CHECK';
-- D. DÁN KẾT QUẢ: mã L11-01b-rollback-check.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Nếu mấtconnection thìtransactionInnoDB tựrollback khi đóng, nhưng vẫn cần readback bằng connection mới và baselineđãghi; không giả @events_beforeNULL làđạt.
