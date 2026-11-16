# BE-GATE F18.ACCOUNTADMIN01 — Đồng bộ quản lý tài khoản cho Admin IT theo vai trò

Trạng thái: người dùng duyệt “Duyệt đồng bộ Admin IT” ngày 16/11/2026. Đã triển khai và kiểm thử local; xem ADMIN_ROLE_MANAGEMENT_VERIFY_20261116.md. Chưa deploy hoặc thực thi SQL trên host.

## Nguyên nhân đã đối chiếu source

ita-admin.js dùng ItaPolicy.enabled() để ẩn tạo/sửa/reset/revoke. ItaUserCreationService và ItaUserProfileService cũng chặn khi capabilitiesEnabled=false; access-revoke trong ItaApplication tương tự. Vì vậy chỉ bỏ ẩn nút không giải quyết backend. Không suy ra tài khoản dung thiếu Admin IT hoặc tự bật rollout flag cho cả hệ thống.

## Phạm vi xin duyệt

- Giữ host ở role mode nếu chưa bật capability. Admin IT được tạo tài khoản theo ba vai trò hiện hành, sửa thông tin, reset mật khẩu và thu hồi truy cập; vai trò thấp không được tăng quyền. Capability mode giữ cơ chế ủy quyền hiện có.
- File dự kiến: assets/ita/js/ita-admin.js, template access nếu cần; ItaUserCreationService/Input, ItaUserProfileService, ItaUserObjects version DTO và ItaApplication/ItaAccessService cho revoke theo role. Không chỉ đổi UI.
- Server recheck vai trò/quyền/revision/store; CSRF, password reauth/rate limit reset, optimistic version, self/last-admin, MyISAM uncertainty và audit giữ nguyên. Không fake audit user.create hoặc bỏ nguồn gốc quản lý tài khoản nền để vượt chặn. Tài khoản nền được bảo vệ/không đủ điều kiện phải giải thích rõ.
- Role-mode creation ghi role đã chọn vào ita_user_roles/scopes; không mặc định tạo support rồi cấp quyền khác ngầm, không phụ thuộc bảng quyền chi tiết chưa tồn tại. Nếu schema cần thay thì mở gate bổ sung trước migration.
- Không đổi private flag/config hoặc grants trên host. Không tự chuyển mọi tài khoản sang capability, không bulk backfill/cấp full quyền.

Migration: dự kiến không thêm bảng/cột. Nếu phát sinh SQL thủ công, gửi riêng cho user theo môi trường thực; agent không chạy DB/host. Backup DB trước UAT; native MyISAM không bảo đảm rollback chung với audit.

Verify: role/capability matrix, vai trò thấp, provenance/protected user, role creation/last-admin/CSRF/password/session faults bằng PHP transport giả và browser Command/Focus/3 widths đã chạy. Kết quả/lệnh/giới hạn thực tế ở ADMIN_ROLE_MANAGEMENT_VERIFY_20261116.md. DB/host UAT còn riêng.

Gate PM ACCOUNTDELETE04 đã được duyệt và triển khai riêng. Gate ACCOUNTADMIN01 này được duyệt sau đó, không tự bật rollout flag hoặc thay đổi chính sách mọi tài khoản trên host.
