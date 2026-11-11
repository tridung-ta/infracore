# F18.UI8 — Cụm hạ tầng trung tâm và luồng sáng có hướng

11/11/2026, user yêu cầu tiếp tục nâng cấp nền đăng nhập nổi bật/đẹp hơn. Source nềnbf29859; chỉ FE, không PHP/auth/SQL/config/deploy.

Thêm2vòng quỹ đạo ởhub máy chủ830/440, bán kính118/156SVGunit, quay ngược chiều28/40giây. Vòng cung/điểm chuyển động tạo điểm nhấn hạ tầng giữa nội dung và form; form surface/mask giữ vùng đọc.

Giữ6tuyến dữ liệu/nhịp8giây, thay circle đơn bằng group gồm đầu sáng, halo12unit và đuôi26unit xoay đúng góc của tuyến. Đây là luồng tín hiệu trang trí, không mô phỏng dữ liệu thật. Giữ nguyên JSparallax32px/spotlight180px nhỏ, không thêm xử lý mỗi frame. Không thêm thư viện, ảnh/video hoặc màu ngoài token.

Orbit/packet chỉ animate transform/opacity, dùng cùng data-running gate. Reduced/global/ẩn trang/pagehide vẫn dừng theo core hiện có; static artwork còn khi không chạy. Hai theme dùng chung SVG/CSS và quy tắc, không tách nghiệp vụ.

## Kiểm chứng local thật

- `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/ita_login_signal_browser.js`:36kiểm đạt trên actual app fixture18773 với fake transport. Command/Focus ×1366/768/390;2orbit/6tail;6animation signal/orbit/depth; time chạy thật, chỉ transform/opacity, form/bounds, reduced/globaloff.6ảnh `.tmp/login-signal-*`.
- `tests/ita_login_background_browser.js`:39kiểm hồi quy đạt trên actual Smarty18768, packet6lifecycle, pointeralignment/reveal/node/halo nhỏ, input/password/CSRF, touch và motion gates. Visibility/BFCache là event giả lập.
- Smarty render, node syntax test và diff check đạt. Impeccable detector2CSS trả[]. Review độc lập không phát hiện defect và xác nhận tâm/góc tuyến; đã xem Command1366/Focus390, chữ và form dễ đọc, không cản thao tác.

Không DB/host, chưa benchmark GPU hoặc thiết bị vật lý; không khẳng định hiệu năng production. Không sửa auth/session, không đổi thứ tự3bước hoặc payload.

Runtime5file: SVG partial login-background, background CSS/motion CSS và2template access/login cache20261111-core2. Hoàn tác cả5file từ commit cha, không dữ liệu. User xem local18773/admin.php?op=ita&act=login; chỉ fixture, không tài khoản thật. Test/tài liệu/ảnh QA không đưa vào runtime upload.
