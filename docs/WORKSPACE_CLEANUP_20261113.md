# Dọn workspace ngày 13/11/2026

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
