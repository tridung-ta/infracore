# Nhật ký dọn dẹp Phase 0

Ngày 16/10/2026.

- Đã chạy git status, branch, log và git clean -n -d với safe.directory chỉ áp dụng cho từng lệnh.
- main chưa có commit; clean dry-run liệt kê source chưa tracked, không phải danh sách rác được phép xóa.
- Không xóa hoặc di chuyển file nào. Dung lượng xóa: 0 byte.
- Không sửa .gitignore vì đã có quy tắc loại config, dump, license, backup và runtime output; sẽ rà tiếp trước baseline.
- Không tìm thấy reparse point ở thư mục cấp gốc; chưa coi đó là kiểm tra toàn cây.
- .source-backup là backup trong repo, không thay thế yêu cầu sao lưu ngoài repo.
- Chưa tạo tag backup vì chưa có commit/HEAD. Chưa đánh dấu F0.1 hoàn tất.
- Tài liệu source-preparation mô tả các lần dọn trước; không tính những thao tác đó là thao tác của audit này.

### 13/11/2026 — F18.FILECLEAN01 dọn workspace
F18.FILECLEAN01 [x] Repo: lưu trữ 843 tệp/119.517.079 byte ngoài webroot, SHA-256 đạt; di chuyển SQL tham chiếu và cập nhật fixture. PHP lint + HTTP guard 109 đạt; không xóa source/DB/config. Xem WORKSPACE_CLEANUP_20261113.md.

F18.FILECLEAN02 [x] Repo: lưu trữ thêm 121 tệp/10 thư mục cache Python và bản đóng gói tạm; SHA-256 khớp. HTTP guard 109 đạt, không đổi source/DB/host. Xem WORKSPACE_CLEANUP_20261113.md.


## Dọn gói upload đã sử dụng
Theo xác nhận của người dùng đã upload các bản cập nhật, chuyển 6 thư mục gói upload trong artifacts (90 tệp, 394.001 byte) sang D:\InfraCore-Archive\uploaded-packages-20261113. MANIFEST.json/SUMMARY.json xác nhận toàn bộ SHA-256 khớp. Giữ artifacts/source-xml-20261113 và mã nguồn gốc. Không sửa runtime, DB hoặc host; không chạy lại kiểm thử chức năng vì chỉ chuyển bản sao đóng gói.


## Xóa bản trùng ở gốc theo yêu cầu người dùng
Đã xóa 13 bản có hậu tố Sao chép sau khi so SHA-256 với file gốc: gitattributes, gitignore, ita-enabled, legacy-hidden, user.ini, DESIGN.md, offline.html, pm-launch.php, pm_ajax.php, PRODUCT.md, project-start.php, router.php, service-worker.js. Đã xóa UPLOAD-HUONG-DAN-43b7b54.zip đã sử dụng. Không có tracked file bị xóa; toàn bộ 13 file gốc giữ nguyên hash sau thao tác. Giữ XML kết nối host và các entrypoint gốc. Metadata chi tiết ở .tmp/removed-root-duplicates-20261113.json, không chứa nội dung cấu hình. Không thay đổi runtime nên không chạy lại test chức năng.
