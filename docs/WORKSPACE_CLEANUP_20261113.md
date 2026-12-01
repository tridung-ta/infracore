# Dọn workspace ngày 13/11/2026

## Đợt bổ sung sau khi xuất XML

- Chuyển thêm 121 tệp/812.261 byte trong 10 thư mục: 8 bản đóng gói tạm `.tmp/host-upload-*` và 2 cache Python `tests/__pycache__`, `scripts/__pycache__`.
- Nơi lưu: `D:\InfraCore-Archive\cleanup-extra-20261113`; `MANIFEST.json` ghi đường dẫn, kích thước và SHA-256; `SUMMARY.json` xác nhận mã băm sau chuyển khớp toàn bộ.
- Không thấy tham chiếu tới các bản đóng gói tạm này trong scripts/tests/includes/assets ITA được tìm kiếm. Không chuyển file tracked, mã nguồn hay gói bàn giao trong artifacts.
- Giữ `host-infracore.xml` do người dùng vừa xuất cho kết nối host; không đọc hoặc đưa nội dung kết nối vào báo cáo/Git. Giữ các môi trường local và dependency còn dùng.
- Kiểm tra sau chuyển: HTTP guard cô lập 109 đạt; không có tracked file bị xóa. Không kiểm DB/host trong tác vụ này.

## Đã thực hiện

- Chuyển 843 tệp (119.517.079 byte), thuộc 622 mục, sang `D:\InfraCore-Archive\cleanup-20261113\payload`. Không xóa vĩnh viễn.
- Phạm vi: kết quả kiểm thử cũ trong `tmp`, cache Smarty `templates_c`, `.playwright-cli`, `.cache` và bản SQL kiểm thử `DBkiemthu_dung_infracore.sql` ở gốc. Giữ các tệp bảo vệ/cấu trúc thư mục.
- Kiểm tra SHA-256 toàn bộ tệp trước và sau chuyển; kết quả `hashes_verified: true`. Thư mục lưu trữ được giới hạn quyền truy cập.
- Chuyển `dung_infracore.sql` còn được fixture sử dụng vào `database/reference/`, sửa đúng đường dẫn đọc trong `tests/ita_phase02_fixture.php`. SHA-256 trước/sau: `ab734082bbe5ce451f91e3c6f7516a3f5f4bf1d48ca4cbd59b227901c8c0a083`. SQL vẫn bị Git ignore và không phải migration triển khai.

## Giữ lại có chủ đích

Giữ source, cấu hình riêng, uploads, dependencies, tests, scripts, docs, artifacts bàn giao và môi trường QA hiện dùng trong `.tmp`/`.tools`. Tests có thể tạo lại cache/output mới.

Các entrypoint `admin.php`, `index.php`, `ajax.php`, `router.php`, `project-start.php`, `pm-launch.php`, `pm_ajax.php`, các marker và cấu hình server vẫn thuộc chuỗi khởi động/khôi phục nền cũ. Không xóa mã chức năng cũ theo AGENTS.md.

`manifest.webmanifest`, `service-worker.js`, `offline.html` còn được template/PWA nền cũ tham chiếu nên giữ nguyên. Không suy luận file không có tiền tố ITA là file rác.

## Khôi phục

Archive có `PLAN.json`, `JOURNAL.json`, `SUMMARY.json` và cấu trúc `payload` giữ đường dẫn tương đối. Dừng tiến trình ghi cache trước khi khôi phục; kiểm mã băm và chỉ chuyển từng mục về đúng đường dẫn khi đích chưa tồn tại. Không ghi đè output mới tự động. SQL tham chiếu có thể chuyển về gốc và hoàn tác đường dẫn fixture nếu cần.

## Kiểm chứng và giới hạn

- `php -l tests/ita_phase02_fixture.php`: đạt. Không chạy fixture ghi DB.
- `python tests/ita_phase11_guard_http.py`: 109 kiểm tra HTTP PHP cô lập đạt, không DB/host.
- Playwright `tests/ita_menu_all_views_browser.js`: 30 kiểm tra đích menu trên Command/Focus đạt, local mock không DB/host; log `.tmp/cleanup13-after-archive.log`.
- Không có file tracked bị xóa trong `git diff --name-only --diff-filter=D`.
- Không sửa runtime PHP, auth, routing, cấu hình hoặc DB. Không deploy/push.
- Đây là dọn output và sắp xếp tài liệu tham chiếu; không khẳng định đã loại bỏ toàn bộ mã nền cũ. Các thay đổi chưa commit không liên quan của người dùng được giữ lại.


## Dọn gói upload đã sử dụng
Theo xác nhận của người dùng đã upload các bản cập nhật, chuyển 6 thư mục gói upload trong artifacts (90 tệp, 394.001 byte) sang D:\InfraCore-Archive\uploaded-packages-20261113. MANIFEST.json/SUMMARY.json xác nhận toàn bộ SHA-256 khớp. Giữ artifacts/source-xml-20261113 và mã nguồn gốc. Không sửa runtime, DB hoặc host; không chạy lại kiểm thử chức năng vì chỉ chuyển bản sao đóng gói.


## Xóa bản trùng ở gốc theo yêu cầu người dùng
Đã xóa 13 bản có hậu tố Sao chép sau khi so SHA-256 với file gốc: gitattributes, gitignore, ita-enabled, legacy-hidden, user.ini, DESIGN.md, offline.html, pm-launch.php, pm_ajax.php, PRODUCT.md, project-start.php, router.php, service-worker.js. Đã xóa UPLOAD-HUONG-DAN-43b7b54.zip đã sử dụng. Không có tracked file bị xóa; toàn bộ 13 file gốc giữ nguyên hash sau thao tác. Giữ XML kết nối host và các entrypoint gốc. Metadata chi tiết ở .tmp/removed-root-duplicates-20261113.json, không chứa nội dung cấu hình. Không thay đổi runtime nên không chạy lại test chức năng.
