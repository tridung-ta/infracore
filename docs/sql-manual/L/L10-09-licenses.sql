-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Hai giấy phép giả, không giả mã hóa GCM bằng SQL
-- Tài khoản: setup/DDL. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: cảhai0
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) n FROM ita_licenses; SELECT COUNT(*) n FROM ita_license_allocations;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
START TRANSACTION;
SET @fixture_day=CAST('<<NGAY_GIA_YYYY_MM_DD>>' AS DATE);
INSERT INTO ita_licenses(id,store_id,software_name,license_key_enc,license_type,total_seats,expire_date,created_by) VALUES (7001,1,'TEST License 7001',NULL,'per_device',2,DATE_ADD(@fixture_day,INTERVAL 30 DAY),900001),(7002,1,'TEST License 7002',NULL,'per_device',2,DATE_SUB(@fixture_day,INTERVAL 1 DAY),900001);
INSERT INTO ita_license_allocations(store_id,license_id,asset_id,allocated_by) VALUES (1,7001,3001,900001);

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: 2license,7001used1/2;keyNULL
SELECT id,software_name,total_seats,expire_date,(license_key_enc IS NULL) AS khong_co_key FROM ita_licenses ORDER BY id; SELECT license_id,asset_id,released_at FROM ita_license_allocations;
-- D. DÁN KẾT QUẢ: mã L10-09-licenses.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- SAU C: chỉ khi mọi kết quả đúng, chạy riêng COMMIT; để chốt. Nếu có lỗi/bất ngờ, chạy riêng ROLLBACK; trên CÙNG connection; không chạy tiếp file sau.
-- COMMIT;
-- ROLLBACK;
-- SQL MariaDB không thay AES-256-GCM/AAD v1 của ItaLicenseCrypto. NULL có chủ ý: CHƯA KIỂM chức năng reveal key. Không lưu plaintext hoặc dùng AES_ENCRYPT giả ciphertext app. Nếu cần reveal, user tự cung cấp ciphertext GCM đúng context qua kế hoạch riêng, không gửi key/secret cho agent.
