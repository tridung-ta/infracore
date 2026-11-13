# F18.ACCOUNTDELETE01 — Xóa vĩnh viễn tài khoản

## Hành vi

Admin IT có quyền quản lý tài khoản và phạm vi toàn đơn vị mới thấy và được server cho dùng nút **Xóa vĩnh viễn**. Không chỉ dựa vào capability `access.manage`; vai trò khác có capability này cũng bị chặn. Hoạt động trong cả chế độ quyền vai trò và quyền chức năng, đồng bộ Command/Focus.

Preview kiểm tra tài khoản và liên kết dữ liệu trước khi mở xác nhận. Theo yêu cầu bổ sung, hộp xác nhận hiển thị tên tài khoản đích nhưng chỉ yêu cầu mật khẩu của Admin đang thao tác, không bắt nhập lại tên tài khoản. Payload vẫn lấy ID/tên/version từ preview và server kiểm tra lại. POST có CSRF, rate limit xác thực lại và phiên bản HMAC được kiểm tra lại dưới khóa quyền ITA. Chặn tự xóa, khác đơn vị, tài khoản quản trị nền (type khác 1), engine chưa hỗ trợ và liên kết nghiệp vụ chưa xử lý an toàn. Chặn tự xóa và tái kiểm tra Admin IT còn hoạt động bảo đảm luôn còn Admin IT thực hiện thao tác.

Xóa vật lý đúng tài khoản `dc_users` và các hàng quyền của tài khoản đó trong `ita_user_roles`, `ita_user_scopes`, `ita_user_permissions` (nếu có). Không xóa tài sản, bàn giao, bảo trì hay lịch sử. Các quan hệ user_id, *_by, technician_id, assigned_to, dc_estores.owner_id và FK thực được kiểm tra. Quan hệ còn dữ liệu sẽ chặn xóa; không tự cascade hoặc gán sang người khác. Không tái sử dụng ID tài khoản đã xóa.

Thành công: tải lại danh sách và đưa thông báo thành công vào hệ thống thông báo chung. Nếu kết quả lỗi mạng/5xx chưa rõ, khóa thử lại trong phiên; yêu cầu kiểm tra DB/nhật ký, không tự retry.

## Phiên đang đăng nhập

Auth hiện hành đọc lại `dc_users` ở mỗi request: khi hàng đã bị xóa, request tiếp theo không còn được xác thực và session ITA được xóa. Watcher GET `session-status` mỗi 10 giây đưa trang đang mở về login khi nhận 401, kể cả không bấm chức năng. Kiểm tra lại khi focus/hiện tab/BFCache; lỗi mạng hoặc 5xx không bị coi là bằng chứng tài khoản đã mất.

Heartbeat gọi `current(false)` nên không gia hạn `ita_seen`: vẫn giữ giới hạn idle 30 phút và tuyệt đối 8 giờ. Khoảng chuyển hướng là nhịp kiểm tra, không phải push tức thời; tab bị trình duyệt treo/ngủ hoặc máy mất mạng chỉ kiểm tra được khi hoạt động lại. Không tuyên bố đóng phiên ứng dụng nền cũ, websocket khác hoặc request đã hoàn tất trước khi xóa.

## Engine và khôi phục

Không đổi schema/engine hoặc thêm bảng. Bảng quyền và audit phải InnoDB; native hỗ trợ InnoDB/MyISAM hiện có. MyISAM không có rollback: ghi và commit `user.delete_attempt` trước bước không thể hoàn tác, sau đó chỉ ghi `user.delete` thành công cùng transaction quyền. Nếu commit sau native DELETE thất bại, dấu vết yêu cầu vẫn còn; API trả kết quả chưa rõ, không báo thành công giả. Không thể khôi phục tài khoản bằng hoàn tác source; cần backup DB.

Writer legacy/DBA không dùng khóa ITA và quan hệ legacy không được khai báo có thể nằm ngoài cơ chế kiểm tra này. Cần UAT bằng bản sao DB đúng cấu trúc và xác minh các writer trước khi dùng xóa thật. Không tự đổi engine hay nới guard để vượt lỗi.

## Kiểm chứng

- Syntax: 7 file PHP lint đạt, 5 file JS/CJS syntax đạt; HTTP guard cô lập 109 checks đạt.
- PHP 8.3: `tests/ita_user_delete.php`, chạy quyền vai trò và `--capabilities`: **57 checks mỗi chế độ**, transport giả, service/auth thật. Bao gồm MyISAM/InnoDB, audit còn sau commit lỗi, phụ thuộc, self/admin/store/version/password/rate limit, GET/CSRF, phiên bị xóa và idle không bị heartbeat gia hạn.
- Hồi quy `tests/ita_user_profile.php`: 77; `tests/ita_s26_auth.php`: 756; `tests/ita_preupload_auth.php`: 29; `tests/ita_write_routes.php`: 19, đều đạt bằng fixture/transport giả, không DB.
- Smarty render/escape đạt: `php -d sys_temp_dir=D:/InfraCore/.tmp tests/ita_phase03_render.php`.
- Browser: **150 checks đạt** với `tests/ita_user_delete_browser.js`, log `.tmp/user-delete-browser.log`; kiểm cả hai theme thực, 1366/768/390 và hai chế độ phân quyền. Ảnh `.tmp/delete-*.png`.
- Review độc lập đã phát hiện ba điểm về quan hệ, audit và idle; đã sửa và rà lại, không còn finding chặn trong phạm vi đọc source.
- Chưa chạy SQL/DB thật, Apache/FPM/host, quyền DELETE thực, race DB hoặc UAT nhiều phiên thật. Không deploy/push.

## SQL để người dùng kiểm tra riêng trên phpMyAdmin

Các file runtime cần cập nhật từ source gốc, giữ đúng đường dẫn (không upload tests/docs/private config):

- `classes/services/itauserdeletionservice.class.php` (mới)
- `classes/services/itaapplication.class.php`
- `classes/services/itaauthservice.class.php`
- `classes/services/itaauditservice.class.php`
- `includes/ita_mode.inc.php`
- `assets/ita/js/ita-admin.js`
- `assets/ita/js/ita-audit-view.js`
- `assets/ita/js/ita-session-watch.js` (mới)
- `templates/admin/ita/layout.tpl.html`
- `templates/admin/ita/partials/dialogs.tpl.html`

Cập nhật trọn bộ trong thời gian bảo trì, giữ bản source trước cập nhật ngoài webroot; không trộn UI mới với backend cũ. Không khẳng định đã upload các thay đổi này. Preview model trong repo chỉ phục vụ local, không phải endpoint production.

Chọn đúng DB, sao lưu trước UAT. Các lệnh dưới đây **chỉ đọc**, không xóa dữ liệu:

```sql
SELECT DATABASE() AS current_database, VERSION() AS database_version;
SHOW GRANTS FOR CURRENT_USER;
SELECT TABLE_NAME, ENGINE
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME IN ('dc_users', 'ita_user_roles', 'ita_user_scopes', 'ita_user_permissions', 'ita_audit_logs');
SELECT id, store_id, username, status, type
FROM dc_users
ORDER BY id;
```

Lưu ý SHOW GRANTS trong phpMyAdmin có thể là tài khoản khác runtime PHP; không dùng kết quả đó để khẳng định runtime có quyền DELETE. Không cần lệnh thêm bảng/cột. Nếu runtime thiếu quyền DELETE, DBA phải cấp đúng user/schema sau khi đối chiếu cấu hình; không phát lệnh GRANT với tên user đoán sẵn.

## UAT host do người dùng thực hiện

1. Backup DB, dùng tài khoản thử nghiệm không liên kết nghiệp vụ; mở nó trong trình duyệt riêng và Admin IT ở trình duyệt khác.
2. Vai trò khác không thấy nút; POST trực tiếp không được vượt guard. Admin không có nút tự xóa, người quản trị cuối không thể tự loại mình.
3. Admin mở preview, kiểm tên đích đang hiển thị, thử hủy/sai mật khẩu: tài khoản vẫn còn. Với nhiều Admin, nhập mật khẩu của chính người đang đăng nhập; mật khẩu của Admin khác không được chấp nhận. Tài khoản có bàn giao/ticket/quan hệ store phải bị chặn và không mất dữ liệu.
4. Với tài khoản thử đủ điều kiện, xác nhận xóa: có thông báo thành công, dòng biến mất; đọc DB xác nhận native và hàng quyền đã mất, audit vẫn còn.
5. Tab tài khoản vừa xóa tự về login theo nhịp khoảng 10 giây khi tab hoạt động; thử thao tác ngay phải bị từ chối. Không đăng nhập lại được. Thử cả Command/Focus và tab ngủ rồi mở lại.
6. Nếu 503/mất phản hồi: không bấm lại; kiểm bản backup, DB và `user.delete_attempt`/`user.delete` để xác định kết quả. Không coi nút bị khóa là bằng chứng rollback.
