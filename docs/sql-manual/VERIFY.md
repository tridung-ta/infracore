# Kiểm gói thủ công — 02/11/2026

**Chỉ soạn và kiểm tĩnh. Chưa kết nối DB, chạy SQL/browser hoặc dùng credential.** Không có ZIP, import, schema/user/grant/seed hoặc đổi ini/server config do agent trong lượt này.

## Kiểm đã chạy

```powershell
python -X utf8 tests/ita_sql_manual_contract.py
node --check tests/ita_local_uat_browser.js
git -c safe.directory=D:/InfraCore diff --check
```

- **1.928 static checks đạt, 71 file SQL**: banner L/H, bốn phần pre/action/post/return, DATABASE() trong kiểm tra, không lệnh đổi schema/SOURCE/DELIMITER/DROP/TRUNCATE/DELETE, không IF NOT EXISTS, không tên schema ghi cứng trong SQL đang hoạt động; password luôn giữ placeholder trong repo.
- 7 SHA-256 migration gốc khớp source-manifest.json (lưu hash byte quan sát và hash LF để không nhầm chuyển CRLF/LF của Git thành sửa source); 17 CREATE TABLE local và5 CREATE TABLE ứng viên host khớp nội dung định nghĩa gốc, chỉ chuẩn hóa line ending khi đối chiếu. Không thêm/sửa constraint để test qua.
- Gói H không có active SQL DML seed/GRANT/REVOKE/fault transaction/global isolation. H2 chưa được chọn theo host thật; cần H1 user gửi metadata trước.
- L12 khoảng5KB, thêm4994 từ6 lên5000; PDF category500 và kỳ vọng tickets506/events1011. Đây là kiểm nội dung file, không phải số đã import.
- Browser mới parse được. Mặc định guard từ chối trước mọi request; role fallback, fixture6/scope3 và CSRF/version/payload có assertion rõ. Bài cũ giữ nguyên. **Chưa có kết quả PASS runtime cho bài mới**; native-inactive/cross-store-row/TomSelect>8 có giới hạn/phase riêng nêu trong README.
- Không có diff PHP/migration gốc/.htaccess hoặc tests/ita_phase02_browser.js. Giữ nguyên thay đổi riêng docs/LOCAL_RUN.md và docs/PHASE11_SECURITY_TEST_20.md ngoài scope commit này.

## Review và sửa trước bàn giao

Review Agent chỉ đọc tìm3 lỗi: shell mặc định overview khiến browser chờ bảng ẩn; gate L0 thiếu hostname/datadir; hướng dẫn RESTORE status1 còn câu của bước inactive. Đã sửa bằng điều hướng Tài sản trước wait visible, bổ sung metadata kiểm đích và mô tả phục hồi đúng. Không nới assertion hoặc chạy DB để làm test qua.

Biến thể generatedSQL007 ban đầu có newline lặp do CRLF; đã chuẩn hóa generator và đối chiếu DDL sau chuẩn hóa line ending, không thay câu lệnh. Kiểm tĩnh không phải parser MariaDB: cú pháp/grant semantics/schema native thật, error4025, rollback/audit/isolation, EXPLAIN và tải5000 vẫn **chưa chạy**, chỉ user thực hiện theo từng bước khi đúng môi trường.

SQL không có cơ chế tự dừng theo SELECT kiểm trước: operator phải chạy A, đối chiếu rồi mới B. DML ITA không tự COMMIT trong file; user chọn COMMIT riêng sau C đúng hoặc ROLLBACK riêng nếu lỗi. Native MyISAM có thể ghi dở không rollback được. Không tự chạy lại/reset hoặc tuyên bố phục hồi từ một SELECT.

Repo có ignore `*.sql` để tránh đưa dump vào Git. Chỉ các file SQL mới trong docs/sql-manual, đã kiểm placeholder và source/provenance ở trên, được stage tường minh theo yêu cầu soạn gói; không đổi .gitignore hoặc force-add SQL/secret khác. Người vận hành phải thay placeholder trong bản private trên D ngoài Git/webroot, không điền password thật vào bản tracked.
