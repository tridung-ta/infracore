# Phase18 — Chuẩn bị luồng ba bước tuần tự

06/11/2026. User yêu cầu Giới thiệu → Đăng nhập → Phân quyền; đã chốt tự xác định quyền rồi xác nhận để vào hệ thống, không tự chọn chế độ. Thay đổi này thay thế chính sách chọn chế độ thấp hơn cho luồng mới; không sửa quyền trong DB.

## Đã làm FE trước gate bổ sung

- Thanh3bước đánh số, hiện cả mobile; đánh dấu bước hiện tại/đã qua/chưa tới. Là chỉ báo workflow, không phải3link cho phép đi tắt.
- Welcome có3khối nội dung công việc để giảm khoảng trống; signin có phần giải thích quy trình. Nền mạch tăng rõ trở lại:opacity0,62 desktop/0,4 mobile; gradient cục bộ giữ vùng đọc, form vẫn nền đặc.
- Màn cuối bỏ role picker, chỉ tóm tắt quyền và POSTcontext=assigned tới contract server đã có; customrole không hiển thịAdmin chỉ từ metadata. Nút hủy giữ nguyên.
- Không ảnh mới/bitmap/config/SQL/PHP. Auth/session cũ vẫn giữ nguyên. Chưa tuyên bố chặn bỏ qua intro hoặc loại mode cũ ở server.

## Verify thật

`tests/ita_access_steps_preview_browser.js`:75 kiểm đạt/18ảnh Command/Focus ×3màn ×1366/768/390, qua application/auth/session hiện tại với SQLtransport giả, khôngDB. Kiểm stepper mobile/bounds/opacity, welcomecontent/signincontent, khôngrolepicker, summarycustom khôngAdmin, keyboardPOSTassigned; không lỗiJS. node --check và diff --check đạt.

Lượt đầu phát hiện documenttràn4px trên390: pseudo nền đọc inset24 vượt padding20. Đo boundingbox xác minh nguyên nhân; chỉnh inset16 ởmobile, giữ assertionbounds, không overflowhidden toàntrang. Lượt sau đạt75. Ảnh `.tmp/access-build/steps-*.png`; đã xem desktop/tablet/mobile. Bản75 không chạy phép xác nhận strict-order chưa được triển khai.

## BUILD sau phê duyệt

User đã duyệt BUILD bổ sung. POSTintro+CSRF/marker, signin/login guards, assigned-only server, flowversion2 và invalid phiên cũ đã triển khai, kiểm và review; summary quyền/phạm vi lấy từ server. KhôngSQL/migration. Kết quả cuối PHASE18_SEQUENTIAL_VERIFY.md; hướng dẫn host PHASE18_SEQUENTIAL_HOST_UAT.md. Phần verify75 trước gate phía trên là bằng chứng lịch sử; lượt mới sau guard tiếp tục đạt76/18ảnh, thêm114HTTP/158unit và7smoke.
