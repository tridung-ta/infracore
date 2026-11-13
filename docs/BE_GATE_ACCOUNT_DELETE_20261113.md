# BE-GATE F18.ACCOUNTDELETE01 — Xóa vĩnh viễn tài khoản

Trạng thái: phạm vi được người dùng xác nhận qua yêu cầu tiếp tục: chỉ Admin IT, thông báo thành công, buộc tài khoản bị xóa quay về đăng nhập. Cho phép build backend và SQL tại thời điểm người dùng bấm xác nhận xóa trong ứng dụng; không cho phép agent chạy xóa trên host. Không cần migration trong triển khai này.

## Yêu cầu đã xác nhận

Người dùng yêu cầu xóa hẳn tài khoản khỏi DB, thay cho chỉ thu hồi quyền; nút chỉ dành cho Admin IT/quyền cao nhất. Áp dụng đồng bộ Command/Focus và cả chế độ quyền vai trò/capability hiện có. Đây là ngoại lệ có phạm vi cho quy tắc giữ tài khoản cũ; không cho phép xóa dữ liệu nghiệp vụ hàng loạt.

## Phạm vi triển khai đề nghị

- Thêm service `classes/services/itauserdeletionservice.class.php`, tích hợp route preview GET `user-delete-preview` và POST `user-delete` trong `classes/services/itaapplication.class.php`; cập nhật allowlist trong `includes/ita_mode.inc.php` và lớp phân quyền nếu cần.
- UI `assets/ita/js/ita-admin.js` và `templates/admin/ita/partials/access.tpl.html`: nút Xóa vĩnh viễn, preview phạm vi và hộp xác nhận; không giả định ẩn nút là bảo mật.
- Server yêu cầu vai trò Admin IT thực còn hiệu lực, cùng quyền access.manage/scope.store khi bật capability; không trao quyền xóa chỉ vì có access.manage. Không dùng một ID hoặc tên tài khoản cố định để nhận diện quyền cao nhất.
- Chặn tự xóa, quản trị viên cuối cùng, khác đơn vị và tài khoản nền được bảo vệ. Preview phải nêu rõ tài khoản không đủ điều kiện thay vì cho thực hiện một phần.
- Bắt buộc CSRF, nhập lại mật khẩu quản trị với rate limit, nhập đúng tên tài khoản đích; version kiểm tra lại ngay khi POST để tránh xóa theo dữ liệu cũ.
- Xóa đúng một hàng `dc_users` theo ID/store và các hàng quyền của chính tài khoản trong `ita_user_roles`, `ita_user_scopes`, `ita_user_permissions` nếu bảng đã được bật/tồn tại. Không cascade toàn bộ lịch sử hay tài sản.
- Giữ lịch sử kiểm toán và nghiệp vụ; kiểm tham chiếu trước xóa và chặn khi có quan hệ chưa xử lý an toàn. Không tự gán lại hoặc xóa phiếu/bàn giao/tài sản để vượt kiểm tra. Thông báo UI phải giải thích lý do chặn.
- Engine `dc_users` có thể là MyISAM trong nền cũ: không giả định transaction có thể hoàn tác native DELETE. Kiểm engine và phụ thuộc khi preflight, bảo vệ thứ tự ghi, xử lý kết quả không rõ bằng kiểm tra lại thay vì tự retry. Nếu không chứng minh được quy trình an toàn thì từ chối thao tác, không báo thành công.

## Migration, backup và hoàn tác

Chưa đề nghị đổi schema/engine. Nếu khảo sát triển khai cho thấy cần migration thì mở gate bổ sung, không tự đổi bảng nền. Trước UAT ghi thật trên host, người dùng sao lưu DB và xác nhận môi trường/tài khoản thử nghiệm. Không tự kết nối hoặc xóa tài khoản production trong phạm vi build này. Xóa vĩnh viễn chỉ phục hồi được từ backup; hoàn tác mã nguồn không phục hồi dữ liệu.

## Kiểm chứng dự kiến

PHP lint; kiểm service với transport giả: quyền vai trò/capability, self/last-admin/store/version, CSRF và reauth/rate limit, phụ thuộc/engine/error-after-write. Browser mock Command/Focus ở 1366/768/390: nút, preview, hủy, xác nhận, lỗi và danh sách sau xóa. Chưa chạy các kiểm thử này vì chưa triển khai. UAT DB/host do người dùng thực hiện sau khi có hướng dẫn riêng.

Trả lời mong muốn: OK / OK với chỉnh sửa / Không.
