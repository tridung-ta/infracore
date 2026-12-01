-- LOCAL ONLY — MariaDB LOCAL 127.0.0.1:3307; chọn infracore_local_uat trong GUI.
-- Phiên bắt buộc: HeidiSQL/mariadb.exe bền vững; không dùng phpMyAdmin cho Gói L.
-- Giữ cùng connection cho A/B/C, biến SQL, SET SESSION và transaction; mất phiên thì DỪNG.
-- EXPLAIN SELECT inventory/querycontract thật, khôngghi/indexDDL
-- Tài khoản: runtime local. Agent CHƯA CHẠY, không kết nối DB.
-- Chỉ chọn và chạy từng phần A/B/C; KHÔNG import cả thư mục/cả file liên tiếp.
-- Nếu A khác kỳ vọng hoặc bất kỳ lỗi nào: DỪNG. DDL implicit commit, không tự retry.
-- Không gửi password/hash/key/JSON private, hoặc nguyên văn SHOW GRANTS có xác thực.
-- A. TRƯỚC — CHỈ ĐỌC. Kỳ vọng: ghidatasetsize6hoặc5000,filter/store/scope/time/cache; dùngruntimeprincipal, khônglấyrootplan làmruntimegranttest
SELECT DATABASE() AS schema_dang_chon, @@port AS server_port, VERSION() AS server_version, CURRENT_USER() AS account_thuc;
SELECT COUNT(*) AS assets FROM ita_assets; SELECT department_id,COUNT(*) n FROM ita_assets GROUP BY department_id;

-- B. LỆNH — chỉ chạy sau khi A khớp, đúng môi trường ghi ở đầu file.
EXPLAIN SELECT a.*,c.name category_name,c.maintenance_cycle_months,d.name department_name FROM ita_assets a JOIN ita_asset_categories c ON c.store_id=a.store_id AND c.id=a.category_id LEFT JOIN ita_departments d ON d.store_id=a.store_id AND d.id=a.department_id WHERE a.store_id=1 AND a.is_deleted=0 AND a.department_id IN (1001) ORDER BY a.id DESC LIMIT 5;
EXPLAIN SELECT COUNT(*) FROM ita_assets a WHERE a.store_id=1 AND a.is_deleted=0 AND a.department_id IN (1001);

-- C. SAU — CHỈ ĐỌC. Kỳ vọng: rowcountkhôngđổi;ghiid/table/type/possible_keys/key/rows/Extra;ALL/filesortkhôngtựlàFAIL
SELECT COUNT(*) AS assets_khong_doi FROM ita_assets;
-- D. DÁN KẾT QUẢ: mã L11-04-explain.sql; LOCAL/HOST; schema/port/version; kết quả A/C;
--    thông báo số dòng/errno/tên constraint, thời điểm; không gửi dữ liệu bí mật.
-- Source ItaAssetObjects::SELECT/scope/page, bindfake1/1001/LIMIT5. Kiểmchức năngkhác/EXPLAINsau5000 làlượt riêng; khôngALTERINDEXtựđộng hoặc chạyANALYZEđọcghi đểlấyPASS.
