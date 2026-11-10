# F18.UI4 — Bố cục và cuộn menu trái

Ngày10/11/2026, theo lựa chọn user: phát triển menu trái, bố cục/cuộn/hiển thị. FE-only, không đổi PHP/auth/quyền/SQL. Giữ palette kính Command/Focus đã duyệt.

Sidebar cố định logo và tài khoản, chỉ danh sách chức năng cuộn. Vùng cuộn có min-height, overscroll containment và scrollbar theo token. Nhãn dài được xuống dòng; icon/badge không bị co. Màn thấp620px ẩn badge workspace và trạng thái phụ để dành chỗ cho chức năng; không ẩn chức năng. Rail tablet/desktop thu gọn giữ nút hiệu ứng và tài khoản trong khung; link có accessible name và title từ nhãn sẵn có. Không thêm/xóa quyền hoặc route.

Preview có lỗi riêng: thanh LOCAL MOCK che logo do rule inset theme thắng top của preview. Đã sửa selector chỉ ở assets/ita/preview/review.css. File này chỉ phục vụ local, không đưa vào runtime upload.

## Kiểm chứng thật

- Playwright CLI: `tests/ita_sidebar_layout_browser.js`43kiểm đạt, Command/Focus ở1366×768,768×768,390×720,390×480. Đo nav/profile/brand, focus tới mục cuối tự cuộn vào vùng nhìn thấy, nhãn rail và thông báo mock không che logo; không JS error. Có8ảnh `.tmp/sidebar-*`, đã xem desktop Focus và mobile Command.
- `tests/ita_sidebar_keyboard_browser.js`:10kiểm đạt, vòng Tab thuận/ngược, nút và Escape ở390/600px.
- `tests/ita_layout_refine_browser.js`:74kiểm hồi quy đạt, hai theme1366/768/390px.
- Node syntax runtime/test đạt; diff check liên quan đạt. Impeccable detector CSS: `[]`.
- Lượt ảnh đầu phát hiện preview che logo; sửa specificity, bổ sung assertion rồi chạy43kiểm trên. Không gọi lượt đầu là kết quả cuối.

Các lệnh browser dùng `.tools/pw-ui.ps1 -s=navrefine run-code --filename=tests/<suite>.js`. Server127.0.0.1:18767 chỉ RAM/mock, không DB/host; chưa UAT tài khoản thật hoặc TLS host. Context Impeccable đọc được PRODUCT/DESIGN nhưng báo schema tài liệu cũ; không sửa schema ngoài phạm vi.

Runtime2file: ita-sidebar.css mới và layout.tpl.html; tăng cache key. Hoàn tác về commit cha bằng các file tương ứng, bỏ include CSS mới trước khi bỏ asset; không tác động dữ liệu.

Review độc lập phát hiện nút hiệu ứng rail bị rule font-size và margin ngang cũ ép hẹp; đã sửa specificity/margin và bổ sung assertion rail hai theme. Bỏ loop nhãn JS trùng vì source hiện có đã gán nhãn/title; không thay JS runtime.
