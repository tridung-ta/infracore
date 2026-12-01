# BE-GATE 1 đề xuất

Phạm vi: F1.1–F1.5 và F1.10. Chưa được phê duyệt; chưa sửa PHP, DB hoặc cấu hình hosting.

## Thay đổi dự kiến

- Migration mới trong database/migrations/: 001_ita_foundation, 002_ita_assets, 003_ita_allocations_licenses, 004_ita_operations; tách theo chức năng, có phần hoàn tác.
- Bảng mới: ita_departments, ita_asset_categories, ita_settings, ita_assets, ita_licenses, ita_license_allocations, ita_assignments, ita_tickets, ita_ticket_events, ita_audit_logs, ita_budget_plans, ita_import_batches. ita_user_scopes thuộc Phase 2.
- InnoDB, utf8mb4; store_id trong dữ liệu tenant; khóa unique mã tài sản theo store_id; tham chiếu user int có dấu và kiểm scope ở tầng ứng dụng. Không FK tới dc_users MyISAM. FK nội bộ IT kiểm cả store_id khi quan hệ cần scope tenant.
- Seed riêng dev/test 6–8 bộ phận, 300–500 tài sản, giấy phép và ticket mẫu. Không cập nhật bảng dc_ hoặc tự tạo tài khoản từ dữ liệu thật. Xác định user/store dùng seed trước khi chạy.
- Tích hợp đọc trang khung: modules/admin/ita.module.php, includes/ita_mode.inc.php mới; chỉnh admin.php, includes/project_gate.inc.php, router.php và .htaccess để thêm ITA route và thứ tự cờ. Giữ module/template cũ; mặc định ẩn, mở lại bằng ITA_LEGACY_UI_ENABLED. Giữ allowlist login/logout/ajax dùng chung và chặn endpoint nghiệp vụ cũ khi chế độ ITA bật; không mở công khai cron hoặc config.
- Chỉ tích hợp trang khung, chưa triển khai auth/RBAC Phase 2 hay CRUD Phase 3. Không đưa dữ liệu thật ra trang chưa có kiểm soát quyền.

## Rủi ro và backup

- Cờ .legacy-hidden hiện chặn trước bootstrap: cần kiểm thứ tự cờ, route vòng lặp, truy cập trực tiếp và bật lại chế độ cũ.
- dc_users/dc_trackings MyISAM: transaction không bảo vệ các bảng này. Migration/seed mới không ghi bảng cũ.
- SQL được cung cấp là cấu trúc, không phải backup dữ liệu đầy đủ. Cần backup schema + data ra ngoài repo trước khi áp dụng migration trên hosting.
- Thực hiện và thử migration trên DB local cô lập trước. Chưa tự chạy trên hosting, chưa deploy; user thực hiện hosting theo checklist sau verify.
- Hoàn tác migration chỉ ở DB test cô lập sau backup và kiểm dữ liệu mới; không tự DROP bảng chứa dữ liệu hosting. Tắt ITA mode/khôi phục file cấu hình từ backup để rollback route.

## Giả định cần xác nhận

- dung_infracore là môi trường riêng dự án như user đã xác nhận; cấu trúc xuất là nguồn tham chiếu hiện tại.
- Giữ nguyên mọi bảng dc_; không thay đổi engine/collation cũ. Tách bảng IT với scope store_id.
- Cho phép viết migration/seed, PHP và các thay đổi routing nêu trên để thử local; không bao gồm áp dụng DB hosting hoặc deploy.
- Vai trò và quyền user giữ cho gate Phase 2; không mặc định coi role PM là quyền IT.

Trả lời mong muốn: OK / OK với chỉnh sửa / Không.
## Cập nhật phạm vi user đã yêu cầu

User yêu cầu cung cấp SQL tạo bảng để user tự chạy trên hosting. Đã cho phép soạn F1.1–F1.4 và kiểm thử local. F1.5 seed, F1.10 PHP/routing và quyền agent thực thi SQL hosting chưa được duyệt. Gói gửi user tại database/host/; theo dõi SQL_PHASE01_VERIFY.md.

## Tiếp tục PHP theo chỉ đạo user

Sau gate đã trình bày, user yêu cầu «tiếp tục BUILD». Áp dụng cho việc tích hợp PHP/routing local trong gate #1 và soạn SQL user tự chạy. Đã triển khai khung Smarty MOCK trước bootstrap; auth/live API vẫn thuộc Phase 2, không mở dữ liệu thật. Store_id=1 được user xác nhận qua SELECT tổng hợp. Không có quyền agent chạy SQL hosting/deploy.
