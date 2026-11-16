# F18.ACCOUNTADMIN01 — Đồng bộ chức năng Admin IT

## Hành vi đã triển khai

Không cần bật `ITA_CAPABILITIES_ENABLED` chỉ để hiện nút. Admin IT ở chế độ vai trò có thể tạo tài khoản, sửa thông tin, đặt lại mật khẩu và thu hồi truy cập ITA. Giao diện Command/Focus dùng chung điều kiện hiệu lực. Chế độ quyền chức năng giữ cơ chế ủy quyền cũ; không tự cấp toàn quyền hay chuyển chế độ trên host.

Tạo tài khoản theo vai trò lưu chính xác Admin IT/Quản lý hệ thống/Hỗ trợ kỹ thuật vào `ita_user_roles`, ghi scopes phù hợp và không đọc/ghi bảng `ita_user_permissions` khi cờ tắt. Native luôn là staff type=1, không tạo tài khoản quản trị nền. Vai trò thấp không tạo được tài khoản hoặc tự nâng quyền.

`ItaUserObjects::access()` trả preset thật của vai trò và version cả khi tắt capability, nên profile/reset/revoke có dữ liệu phiên bản hợp lệ. Sửa/reset giữ nguyên kiểm tra nguồn gốc `user.create`, type nền, store, quyền hiện tại, CSRF, validation, reauth/rate limit và CAS. **Tài khoản cũ/PM không có nguồn gốc tạo từ InfraCore vẫn bị chặn sửa/reset**, với thông báo cụ thể; không chèn audit nguồn gốc giả để bỏ guard. Hiện nút không đồng nghĩa mọi tài khoản nền đều đủ điều kiện chỉnh sửa.

Thu hồi truy cập role mode giữ native, scope, lịch sử và chỉ tắt grant ITA/tăng auth_revision. Chặn tự thu hồi, quản trị cuối, quyền/revision đã thay đổi và revision đạt giới hạn. Khóa riêng hàng grant đích ngay cả khi native đang inactive; UPDATE có expected revision để chặn race/CAS thất bại. Capability mode vẫn đi qua service capability hiện có. Phân quyền vai trò cũ không được thay bằng backfill capability.

Không thay chức năng xóa vĩnh viễn, watcher phiên hoặc policy PM đã duyệt trước. Không đổi schema/engine hoặc cấu hình private.

## Phạm vi source

8 file runtime cập nhật cùng đợt:

- `assets/ita/js/ita-admin.js`
- `templates/admin/ita/layout.tpl.html` (cache key `20261116-admin-role1`)
- `classes/dao/itauserobjects.class.php`
- `classes/services/itaaccessservice.class.php`
- `classes/services/itaapplication.class.php`
- `classes/services/itausercreationinput.class.php`
- `classes/services/itausercreationservice.class.php`
- `classes/services/itauserprofileservice.class.php`

Đã rà các thay đổi dở dang cùng phạm vi có sẵn trong workspace, hoàn thiện khóa/CAS và kiểm chứng lại ngày 16/11. Không stage tài liệu SQL/manual, test UAT hay thay đổi không liên quan của người dùng.

## Kiểm chứng ngày 16/11/2026

PHP CLI 8.3.36, service/auth thực với transport giả; không phải kiểm persist DB thật:

| Lệnh | Kết quả | Phạm vi |
|---|---|---|
| `php tests/ita_admin_role_create.php` | 45 đạt | Ba vai trò, preset, không phụ thuộc bảng quyền chi tiết, lower-role/validation/fault |
| `php tests/ita_phase14_user_create.php` | 139 đạt | Hồi quy capability creation, transport dùng chung |
| `php tests/ita_user_profile.php --roles` | 92 đạt | Profile/reset/revoke role mode, nguồn gốc, inactive grant, overflow, CAS, auth/CSRF/fault |
| `php tests/ita_user_profile.php` | 83 đạt | Hồi quy capability profile/reset/revoke |
| `php tests/ita_s26_auth.php` | 756 đạt | Counter verifier/downstream, không đo thời gian hoặc DB |
| `php tests/ita_preupload_auth.php` | 29 đạt | Auth/session/limiter fixture |
| `php tests/ita_password_reset_race.php` | 13 đạt | Race điều khiển bằng transport giả, không concurrency DB |
| `php tests/ita_user_filters.php` | 125 + 13 đạt | Capability unit được include và contract bộ lọc |
| `php tests/ita_write_routes.php` | 19 đạt | Route allowlist |
| `php tests/ita_access_context.php` / `--caps` | 76 / 82 đạt | Session/policy/DAO thật, không DB |
| `php tests/ita_user_delete.php` / `--capabilities` | 115 mỗi chế độ đạt | Hồi quy xóa tài khoản và liên kết PM |
| `python tests/ita_phase11_guard_http.py` | 109 đạt | HTTP PHP cô lập, không Apache/DB/host |
| `php -d sys_temp_dir=D:/InfraCore/.tmp tests/ita_phase03_render.php` | Đạt | Render Smarty thật, escaping |
| PHP lint 10 file PHP liên quan; Node syntax JS quản trị và bài browser | Đạt | Cú pháp |
| Playwright `tests/ita_admin_role_browser.js` | 252 đạt | Hai chế độ × Command/Focus × 1366/768/390; tạo theo role, sửa/readback escape, reset, revoke/hủy, clear password, bounds, vai trò thấp/forced click |

Browser dùng HTML/CSS/JS thực và API RAM được route để mô phỏng role mode; persistence SQL được kiểm riêng qua PHP transport giả. Không gọi browser là E2E DB. Log `.tmp/admin-role-browser-20261116.log`; ảnh `.tmp/admin-role-*.png`, `.tmp/admin-password-*.png`. Đã nhìn lại ảnh desktop Command và form mobile Focus. Review độc lập không tìm thấy lỗi chặn; khóa grant inactive được rà lại sau khi bổ sung.

Một lần gọi nhầm `ita_phase02_checks.php` (integration cũ có ghi fixture) đã bị dừng ở bước chờ MySQL handshake: cổng 18767 được xác minh là process Node phục vụ RAM mock, không phải MySQL; chưa tới SQL. Không tính lần đó PASS, không chạy lại. Cần luôn đọc target/runtime trước khi gọi script test cũ. Không kết nối hoặc thực thi SQL trên DB host trong tác vụ này.

## Cập nhật và UAT host

Baseline: source InfraCore hiện có với auth/migrations 001–005 và các lớp account hiện hành, không phải bộ cài trống. Giữ các vá xóa tài khoản/PM trước nếu đã upload. Backup source/config riêng/DB ngoài webroot, chọn thời gian bảo trì, upload đủ 8 file theo đúng đường dẫn. Không trộn UI mới với service cũ. Ctrl+F5 và đăng nhập lại; nếu PHP giữ OPcache, dùng thao tác refresh được nhà cung cấp hỗ trợ.

Không cần thêm bảng/cột, không chạy lại backfill hay tự bật capability flag. Runtime DB vẫn cần SELECT/INSERT/UPDATE đúng các bảng native/account/scopes/audit hiện có; quyền DB khác quyền Admin IT trong ứng dụng. phpMyAdmin có thể dùng DB user khác runtime. Nếu thiếu grants, xác minh đúng user/schema rồi xử lý riêng; không cấp DELETE/DDL toàn schema để chữa lỗi này.

UAT bằng tài khoản thử được phép:

1. Đăng nhập Admin IT ở cấu hình role mode hiện tại: có Thêm tài khoản, Phân quyền, Sửa thông tin, Đặt lại mật khẩu và Xóa quyền ITA ở hàng đang được cấp truy cập; nút xóa vĩnh viễn vẫn theo guard cũ.
2. Tạo từng vai trò, kiểm lại role thật/scope từ lần tải mới. Support/Manager phải chọn bộ phận; Admin IT có phạm vi toàn hệ thống.
3. Với tài khoản vừa được InfraCore tạo, sửa profile và reset bằng mật khẩu của chính Admin đang đăng nhập. Password cũ không dùng được, phiên ITA đích bị vô hiệu theo revision. Không thử trên tài khoản thật làm bước đầu.
4. Tài khoản nền protected, thiếu provenance, scope sai, vai trò thấp, giả CSRF/password/version phải bị từ chối; không thêm quyền ngầm để thử.
5. Thu hồi ITA: native và lịch sử vẫn giữ, phiên đích mất quyền; không tự thu hồi hoặc loại quản trị cuối. Có lỗi 503/mất phản hồi sau ghi thì không gửi lại, đối chiếu DB/audit trước.
6. Thử Command/Focus và mobile; không dùng MOCK để khẳng định host đã cập nhật.

Chưa chạy MySQL/MariaDB thật, FPM/Apache, kiểm grants, EXPLAIN, race/lock thật hoặc UAT host trong đợt này. Native MyISAM có thể đã ghi dù transaction ITA rollback; hoàn tác source không phục hồi mật khẩu hoặc tài khoản mới. Rollback code bằng các file đã backup; xử lý dữ liệu bằng backup/quy trình riêng, không restore dump đè dữ liệu mới tự động. Agent chưa deploy hoặc push.
