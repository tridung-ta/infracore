# F18.ACCOUNTDELETE04 — Xóa tài khoản có kết quả import PM

## Thay đổi theo gate đã duyệt

`ItaUserDeletionPmLinks` giữ mọi dòng import; chỉ coi là lịch sử an toàn khi kết quả là applied/skipped_duplicate và batch completed. Pending/failed/trạng thái khác, batch partial/in_progress/staged/mất batch vẫn chặn. Actual FK tới tài khoản không được bỏ qua, kể cả lịch sử đã completed; không đổi FK/engine để vượt chặn.

Chỉ dọn `dc_pm_user_roles` của đúng user_id/store_id khi toàn bộ vai trò PM là EMPLOYEE đang hoạt động. ADMIN/PM/HR/custom/role mất hoặc inactive bị bảo vệ. Các bảng PM cần thiết phải InnoDB. Phát hiện quyền PM ở đơn vị khác sẽ chặn.

Thao tác dùng cùng tên advisory lock `pmidentity:<sha256(database:store)>` trên cùng connection với PmUserIdentityService và import/provision PM; bận lock thì trả 409 trước khi xóa. Metadata PM và phiên bản preview bao gồm các hàng quyền/kết quả import. Sau khi khóa ITA, đọc lại PM bằng FOR UPDATE và kiểm phiên bản. DELETE native vẫn có NOT EXISTS chặn kết quả/batch chưa kết thúc nếu trạng thái thay đổi. Khóa được release cả nhánh thành công/lỗi. Khi legacy UI đang bật thì từ chối xóa dùng chung, vì không phải mọi writer legacy cùng tuân thủ advisory lock.

Vẫn chặn dữ liệu nghiệp vụ. Bổ sung explicit `dc_pm_projects.manager_id` và `dc_pm_tasks.assignee_id` bên cạnh user_id/*_by/technician_id/owner cũ. Không xóa membership, allocation, timesheet, task/project, lịch sử import hoặc audit. FK thật kiểm không bỏ lọt tham chiếu khác store; quyền FK thuộc bảng được dọn cũng kiểm hàng ngoài store.

Quyền Admin IT, reauth mật khẩu actor, self/last-admin, HMAC/CSRF/rate limit, audit ý định MyISAM, cảnh báo kết quả chưa rõ và watcher phiên giữ nguyên.

## Kiểm chứng thực tế

- PHP 8.3 `tests/ita_user_delete.php`: **115 checks** quyền vai trò; `--capabilities`: **115 checks**; `--legacy-pm`: **2 checks**, đều đạt. Service/auth thật, transport giả, không DB.
- Bao gồm giữ nguyên lịch sử, PM EMPLOYEE cleanup đúng scope/lock; role quản trị/mất/inactive, import pending/failed/unknown, batch chưa completed, FK thật, engine/schemamissing, business references, lock bận, role/version đổi, đổi import dưới lock, CAS/cleanup/commit/release fault và audit MyISAM.
- Hồi quy profile/password/revoke 77, auth 756, routing 19 đạt; lint ba file PHP thay đổi đạt. Review độc lập không finding chặn trong phạm vi source.
- Không thay giao diện/JS ở đợt này. Browser trước đó 370 kiểm tra thuộc đợt PASSWORD_ONLY, không coi là test DB mới.
- Chưa chạy MySQL/MariaDB thật, grants/metadata visibility, lock concurrency thực, FPM hoặc host. Chưa deploy hay push. Cần kiểm schema/privileges và UAT trên bản sao DB/host do user làm.

## Upload và SQL kiểm tra riêng

Upload cùng lúc hai file, giữ đúng đường dẫn:

- `classes/services/itauserdeletionservice.class.php`
- `classes/services/itauserdeletionpmlinks.class.php` (mới)

Baseline: chức năng xóa b15924f đã có; giữ các vá UI a0a3a58/e5a0acc đã upload. Backup DB/source ngoài webroot trước UAT, không dùng bản vá này để xóa tài khoản thật làm thử nghiệm đầu tiên. Không cần thêm bảng/cột, không có lệnh DELETE lịch sử hoặc GRANT đoán user.

Các lệnh sau chỉ đọc, người dùng chạy ở đúng DB trong phpMyAdmin:

```sql
SELECT DATABASE() AS current_database, VERSION() AS database_version;
SELECT TABLE_NAME, ENGINE
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('dc_users','ita_user_roles','ita_user_scopes','ita_user_permissions','ita_audit_logs',
                     'dc_pm_user_roles','dc_pm_roles','dc_pm_import_results','dc_pm_import_logs');
SHOW GRANTS FOR CURRENT_USER;
```

Tài khoản phpMyAdmin có thể khác runtime PHP: phải kiểm quyền SELECT metadata/PM history/roles, DELETE đúng dc_pm_user_roles và các bảng tài khoản/quyền đã được duyệt. Không cấp DELETE toàn schema để làm lối tắt. Nếu cần thay grants, xác minh đúng runtime user/schema rồi yêu cầu DBA xử lý riêng.

UAT: tài khoản test imported EMPLOYEE chỉ có lịch sử completed phải xóa được, dòng import/status/ID lịch sử vẫn giữ, native và grants mất, tab test về login. Có task/manager/membership/allocation/timesheet hoặc PM admin role phải bị chặn. Với batch chưa hoàn tất phải hoàn thành/xử lý batch theo nghiệp vụ, không sửa status giả để xóa. Nếu commit/lỗi mạng chưa rõ: không retry; đối chiếu DB/audit và backup.

Rollback source: phục hồi service cũ và bỏ helper mới nếu trước đó chưa tồn tại. Không thể hoàn tác xóa MyISAM hoặc phục hồi tài khoản bằng rollback code; chỉ từ backup DB. Không chạy đồng thời các writer PM legacy/DBA không theo khóa; bật giao diện PM cũ bị chặn rõ ràng.

## Vì sao Admin IT host thiếu nút so với MOCK

MOCK đang mô phỏng capability mode; host trước đó hiển thị Vai trò IT. Code hiện tại còn yêu cầu capability flag ở cả UI và service tạo/sửa/reset/revoke. Vai trò Admin IT cao nhất không tự bật rollout flag. Không phải thiếu role; cũng chưa có chứng cứ thiếu file. Không bật cờ trên host hoặc chỉ hiện nút để bỏ qua backend. Việc hỗ trợ đủ quản lý tài khoản trong role mode là phạm vi riêng, không nằm trong gate dọn liên kết PM này.
