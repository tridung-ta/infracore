# F18.ACCOUNTDELETE02 — Bảng tài khoản trống sau cập nhật

## Bằng chứng và sửa lỗi

Ảnh host: không có hàng tài khoản, bộ lọc nằm sau bảng, không có trạng thái tải. Không dùng ảnh này để kết luận DB trống hay tài khoản thiếu quyền.

Tái hiện local: dùng JS b15924f và HTML thật nhưng bỏ `user-delete-dialog`. JS báo `Cannot read properties of null (reading 'addEventListener')`; số hàng 0, filterAfterTable=true. Listener mới được gắn trước đoạn đăng ký tải dữ liệu/di chuyển bộ lọc nên thiếu markup làm dừng cả bộ quản lý tài khoản.

Sửa `ita-admin.js`: kiểm tra dialog và toàn bộ ID cần thiết; nếu thiếu, tạo lại bằng DOM tĩnh an toàn, không chèn dữ liệu tài khoản bằng HTML. Giữ dialog hiện có nếu đầy đủ, không nhân đôi. Bump phiên bản JS trong layout thành `20261113-delete2`. Không thay quyền server, payload, SQL, cách xóa hoặc dữ liệu DB.

Sau sửa trên cùng fixture: errors=[], số hàng 3, filterAfterTable=false. Đây là một nguyên nhân được tái hiện tương ứng ảnh, chưa xác minh trực tiếp cache/file/console trên host.

## Kiểm chứng

- `node --check` cho JS chính và bài browser: đạt.
- `tests/ita_user_delete_browser.js`: 322 checks đạt; HTML đủ/thiếu dialog × Command/Focus × 1366/768/390 × quyền vai trò/chức năng. Có hủy, sai mật khẩu, xóa thành công, kết quả 503 và watcher phiên; routed mock, không DB/host.
- Logs: `.tmp/delete-missing-dialog-before.log`, `.tmp/delete-missing-dialog-after.log`, `.tmp/user-delete-compat-browser.log`.
- Review độc lập: không thấy lỗi chặn mới trong phạm vi fallback.

## Cập nhật host

Bản vá dựa trên gói 10 file b15924f đã gửi trước đó, gồm 3 file runtime: JS quản trị, layout và partial dialog chuẩn. Upload đủ theo đường dẫn tương đối, sau đó Ctrl+F5. Không chạy SQL, không xóa tài khoản để thử kết nối. Giữ nguyên cấu hình riêng. Nếu vẫn trống, lấy lỗi Console và phản hồi request `act=users` để chẩn đoán tiếp, không suy lại mặc định là cache.

Rollback: phục hồi ba file đã backup trước cập nhật. Không có tác động DB hoặc triển khai host từ agent.
