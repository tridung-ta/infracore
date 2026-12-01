-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Fault audit: tạm thu INSERT riêng runtime, chuẩn bị khôi phục trước
-- Tài khoản: root local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: runtimechỉSELECT/INSERTauditbảng,khôngschema/globalINSERT/rolethừakế; appđãloginadminfake trước; ghi name/count; mởsẵn02cphụchồi
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT GRANTEE,TABLE_NAME,PRIVILEGE_TYPE FROM information_schema.TABLE_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_audit_logs'; SELECT GRANTEE,PRIVILEGE_TYPE FROM information_schema.SCHEMA_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE(); SELECT GRANTEE,PRIVILEGE_TYPE FROM information_schema.USER_PRIVILEGES; SELECT id,name FROM ita_assets WHERE store_id=1 AND id=3001; SELECT COUNT(*) n FROM ita_audit_logs WHERE store_id=1 AND entity_type='asset' AND entity_id=3001;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
REVOKE INSERT ON `<<SCHEMA_DANG_CHON>>`.`ita_audit_logs` FROM 'ita_local_runtime'@'127.0.0.1';

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: runtimecònSELECTkhôngINSERT; kiểmrole/global/schema trước; nếu vẫnINSERTthìchưa cófault thật
SELECT GRANTEE,TABLE_NAME,PRIVILEGE_TYPE FROM information_schema.TABLE_PRIVILEGES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='ita_audit_logs';
-- D. DÁN KẾT QUẢ: mã L11-02a-revoke-audit-local.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Dừng appwritekhác. Giữrootconnectionđộc lập. 02c phải chạy trong finally ngay cả khi UI/testlỗi; không đổi runtime thànhsetup/root. Đây làthaygrantLOCALkhông HOST.
