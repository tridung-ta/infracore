# F18.GUIDE01 — Cẩm nang sử dụng trong ứng dụng

Ngày: 13/11/2026. FE-only, không sửa PHP/DB, không deploy.

Nút dấu hỏi có nhãn “Hướng dẫn”; mở modal cuộn với ba thẻ nhanh và 12 chủ đề mở/đóng bằng details. Chủ đề gồm bắt đầu/quyền/MOCK, tra cứu, thêm/sửa, import, bàn giao, bảo trì, giấy phép, cảnh báo/vòng đời/ngân sách, báo cáo, QR/kiểm kê, quản trị và lỗi thường gặp. Hướng dẫn đối chiếu template hiện hành; quyền thực tế vẫn do server quyết định.

Kiểm chứng:

- `node assets/ita/preview/build-preview.cjs`: đạt, mở rộng include cẩm nang vào preview.
- `playwright-cli -s=ita-guide run-code --filename tests/ita_manual_browser.js`: 42/42 đạt trên Command/Focus, 1366/768/390 px. Kiểm 12 chủ đề, click/Enter, cuộn/overflow, bounding box modal, carousel và Esc trả focus. Lần chạy đầu test giữ details mở giữa các vòng; sửa reset trạng thái fixture và chạy lại đạt; không phải lỗi ứng dụng.
- Kiểm riêng topbar 390 px: nút Hướng dẫn nằm x=153.53–270 trong viewport 390; document không tràn ngang. Đã xem ảnh mobile modal và topbar.
- Console không có error trong phiên; có cảnh báo verbose về username trong form mật khẩu có sẵn, ngoài phạm vi.
- Review Agent: không thấy blocker tĩnh. Góp ý điều khiển carousel dễ nhầm đã xử lý: đặt Trước/Tiếp ngay dưới carousel, footer chỉ đóng hướng dẫn.
- `git diff --check`: đạt (Git cảnh báo chuẩn hóa LF/CRLF).

Giới hạn: browser trên static MOCK local 18766; chưa kiểm PHP/Smarty runtime, đăng nhập từng vai trò, DB, hosting hoặc UAT với người dùng mới. Không sửa các tài liệu/SQL/UAT đang có thay đổi trước nhiệm vụ. Không đưa preview hoặc test vào gói production.
