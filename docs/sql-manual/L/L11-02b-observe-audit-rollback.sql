-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- Readback fault quaUI, KHÔNG tự môphỏng SQLwriter
-- Tài khoản: root/connectionđọcđộc lập. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: so sánhbaseline02a; phiênadminfakeđãlogintrướcREVOKE
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT id,name FROM ita_assets WHERE store_id=1 AND id=3001; SELECT COUNT(*) n FROM ita_audit_logs WHERE store_id=1 AND entity_type='asset' AND entity_id=3001;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
-- Trong UI thật: sửa TÊN asset3001 thành TEST AUDIT FAULT 3001, giữversionhiện tại rồiLưu.
-- KỳvọngHTTP503 tại biên, khôngchỉtoast. Không tạoassetmới để cònfixture6.
-- Không cóSQLghi ởfilequan sát này; nếu chưa làmUI thìghi CHƯA KIỂM.

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: name/countauditgiữnguyênbaseline từconnectionđọcđộc lập; nếu503nhưngnameđổi làlỗirollback; cuối cùngLUÔN02c
SELECT id,name FROM ita_assets WHERE store_id=1 AND id=3001; SELECT COUNT(*) n FROM ita_audit_logs WHERE store_id=1 AND entity_type='asset' AND entity_id=3001;
-- D. DÁN KẾT QUẢ: mã L11-02b-observe-audit-rollback.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Không chứngminhrollbacknativeMyISAM bằngtestasset. SaufaultPHẢIkhôiphụcgrant02c.
