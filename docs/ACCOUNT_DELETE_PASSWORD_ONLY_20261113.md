# F18.ACCOUNTDELETE03 — Chỉ xác nhận bằng mật khẩu Admin

Người dùng yêu cầu bỏ bước nhập lại tên tài khoản đích. UI vẫn hiển thị rõ tài khoản sẽ xóa; chỉ còn một ô mật khẩu của Admin IT đang đăng nhập. JS loại bỏ ô tên cũ nếu partial Smarty còn lưu phiên bản trước, hoặc dựng dialog mới khi thiếu. Giữ đúng ID/tên/version từ preview trong payload, không thay validation server hay SQL.

Nhiều Admin được hỗ trợ: xác thực lại theo ID của chính actor trong phiên. Hai mật khẩu khác nhau đã được kiểm thử: dùng mật khẩu Admin khác bị từ chối; Admin thứ nhất xóa Admin thứ hai và ngược lại đều giữ actor còn tồn tại. Self-delete vẫn bị chặn; tài khoản nền được bảo vệ/liên kết nghiệp vụ vẫn theo guard cũ. Nếu hai Admin đặt trùng mật khẩu thì không thể phân biệt chuỗi mật khẩu giống nhau; hệ thống vẫn kiểm đúng hàng credential của actor.

Kiểm chứng local: PHP service/auth **62 checks mỗi chế độ** quyền vai trò và capability; transport giả, không DB. Smarty render thật đạt. Browser **370 checks đạt**, kiểm cả HTML cũ còn ô tên, thiếu dialog và cả hai theme/ba kích thước; xem `.tmp/user-delete-password-only.log`. Không đổi PHP runtime, không migration, không truy cập hay xóa host.

Gói vá chỉ cần 3 file: `assets/ita/js/ita-admin.js`, `templates/admin/ita/layout.tpl.html`, `templates/admin/ita/partials/dialogs.tpl.html`. Áp dụng sau gói chức năng b15924f; backup file trước upload, giữ đường dẫn từ runtime vào gốc web và Ctrl+F5. Không cần SQL.
