# BE-GATE F18.ACCOUNTDELETE04 — Liên kết tài khoản nhập từ PM

Trạng thái: người dùng đã duyệt “duyệt bắt đầu BUILD”. Đã triển khai source và kiểm thử transport giả; chưa chạy SQL/DB/host. Nguồn: ảnh host báo chặn `dc_pm_import_results`.

## Bằng chứng source

- `classes/dao/pmimports.class.php::results()` dùng LEFT JOIN tài khoản; kết quả vẫn tồn tại nếu không còn hàng dc_users.
- `classes/services/pmimportservice.class.php::apply()` bỏ qua các dòng terminal `applied`/`skipped_duplicate`, batch completed chỉ đọc lại kết quả. `ownedUser()` dùng INNER JOIN, tài khoản mất sẽ không còn đủ điều kiện provision password.
- Schema tham chiếu dc_pm_import_results có user_id nullable và status; không tự suy rằng host có schema/FK hoàn toàn giống bản tham chiếu.
- Import còn tạo dc_pm_user_roles; chỉ nới guard ở bảng kết quả sẽ không xử lý hết tài khoản có quan hệ quyền PM.

## Thay đổi xin duyệt

1. Sửa service xóa tài khoản để phân biệt lịch sử import đã kết thúc và liên kết đang hoạt động. Giữ nguyên mọi dòng import, user_id lịch sử, staging, audit; không xóa lịch sử import. Trạng thái pending/failed/không nhận diện hoặc FK có thể tác động lịch sử vẫn chặn. Chỉ cho ngoại lệ khi kiểm chứng cấu trúc/status đúng và không có FK cascade/restrict chưa xử lý an toàn.
2. Mở rộng phạm vi dọn thông tin xác thực sang đúng các hàng dc_pm_user_roles của tài khoản đích trong cùng store, sau kiểm tra engine/phiên bản/phân quyền. Đây là bảng ngoài ba bảng quyền ITA đã duyệt trước đó; không tự thao tác cho tới khi gate này được xác nhận. Chặn tài khoản có vai trò quản trị PM được bảo vệ, không để xóa gây mất quản trị hệ thống PM.
3. Vẫn chặn project membership, allocation, timesheet, ticket, bàn giao, owner và các quan hệ nghiệp vụ; không tự cascade/gán lại dữ liệu. Kiểm tra writer/import lock để không xóa trong lúc batch đang thay đổi tài khoản. Giữ xác nhận mật khẩu của actor, self/last-admin/store/CSRF/version và nhật ký MyISAM hiện tại.

File dự kiến: classes/services/itauserdeletionservice.class.php, test fixture/service, tài liệu; chỉ sửa UI nếu cần giải thích rõ trạng thái chặn. Không đổi module PM cũ hoặc schema/engine để làm lối tắt.

## SQL, backup, giới hạn

Không đề nghị thêm bảng/cột. SQL DELETE bổ sung chỉ là xóa hàng dc_pm_user_roles của đúng ID/store tại thời điểm Admin xác nhận xóa tài khoản; không phát DELETE hàng loạt bảng import. Agent không chạy bất kỳ SQL host nào. Nếu host cần cấp quyền riêng, cung cấp hướng dẫn theo tài khoản/schema thực đã xác minh, không đoán tên user.

User sao lưu DB trước UAT, thử đúng tài khoản test sau khi kiểm liên kết. Xóa native MyISAM không hoàn tác được bằng rollback; cần backup. Trường hợp không chứng minh được an toàn phải chặn và giải thích thay vì nới guard tùy tiện.

Verify dự kiến: import terminal giữ lịch sử, pending/failed/batch đang chạy/FK thật vẫn chặn, PM role bảo vệ, chỉ xóa đúng actor target/store, bảo vệ lỗi hậu ghi và session; PHP/scripted/browser local trước, DB/host UAT do user thực hiện riêng. Chưa chạy các test thay đổi vì chưa triển khai.

Trả lời mong muốn: OK / OK với chỉnh sửa / Không.
