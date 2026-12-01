-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- KHÔI PHỤC INSERTaudit bắtbuộc, dùngcả khi02b thấtbại
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: đúnginstanceLOCAL3307/principalruntime/ma trậntrước02a
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT GRANTEE,TABLE_NAME,PRIVILEGE_TYPE FROM information_schema.TABLE_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_audit_logs';

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
GRANT INSERT ON `<<SCHEMA_DANG_CHON>>`.`ita_audit_logs` TO 'ita_local_runtime'@'127.0.0.1';

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: runtimeSELECT+INSERTaudit,khôngUPDATE/DELETE; UI sửaassetthửlại200 vàdata+auditđồngbộ, sauđóUItrảtêngốcbằngversionmới
SELECT GRANTEE,TABLE_NAME,PRIVILEGE_TYPE FROM information_schema.TABLE_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_audit_logs';
-- D. DÁN KẾT QUẢ: mã L11-02c-RESTORE-audit.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Nếukhôiphụckhôngđược,dừngUATgiữserverprivate, báo lỗi; không đểruntimefaultvàtiếptest khác. Không gửiSHOWGRANTSrawhash.
