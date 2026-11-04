# Phase16 — user tự chạy SQL trên phpMyAdmin

BE-GATE #16 đã được user duyệt 04/11/2026. Agent chưa kết nối/chạy DB. Chỉ chạy khi user sẵn sàng kiểm host; không tạo DB local, seed hoặc dữ liệu giả trong DB. Backup bằng Export trước, giữ dump ngoài webroot/Git. Chọn schema đúng trong phpMyAdmin; không có USE/schema hardcode.

1. Chạy riêng khối TRƯỚC trong01. Dừng nếu bảng đã có, engine/unique FK không đúng hoặc chọn nhầm schema. Gửi chỉ schema/version/engine/index, không credential/dump.
2. Chạy CREATE trong01; lỗi thì dừng. DDL tự commit, ROLLBACK không hoàn tác CREATE. Chạy khối SAU.
3. Tương tự02 sau khi01đạt. Không nhập cả thư mục một lượt. Runtime cần SELECT/INSERT/UPDATE hai bảng mới; user cấp qua hosting panel đúng tài khoản ứng dụng, không cấp DROP/DELETE/DDL.
4. Kiểm quyền DB ứng dụng bằng04, user tự chạy phần GRANT khi tài khoản/panel có quyền; không thêm mật khẩu. Upload runtime đồng bộ sau01/02. Chưa chạy03 khi source host còn bản cũ vì catalogue cũ chưa nhận các quyền mới.
5. Sau upload runtime, nếu quyền chức năng đang bật: đọc03; chỉ bootstrap4quyền cho đúng Admin có asset.read/scope.store/access.manage. Placeholder tự thay, không gửi mật khẩu. Chạy toàn transaction một lần Go; bản thử ROLLBACK, kiểm ngoài transaction, rồi đổi đúng ROLLBACK thành COMMIT và chạy lại. Không dùng SQL03 nếu cờ capability tắt. Đăng xuất/đăng nhập lại, cấp quyền Kiểm kê cho người cần. QR dùng asset.read; không mở công khai.

Nếu tạo nhầm hoặc lỗi: dừng, báo tên bảng/schema và mã lỗi, không DROP. Nếu đã cấp4quyền mới mà quyết định rollback: user tự chạy05 để tắt đúng4key mới và tăng revision TRƯỚC khi restore source cũ (catalogue cũ không nhận chúng); không đổi quyền cũ. Giữ hai bảng/dữ liệu kiểm kê, không restore DB đè dữ liệu mới. Gói hiện hành/hướng dẫn upload ghi trong DEPLOY_LOG sau build. Gửi kết quả theo mã file + khối trước/sau + lỗi/số dòng + thời điểm; không gửi hash mật khẩu/key/token.
