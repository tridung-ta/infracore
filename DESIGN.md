# InfraCore — hướng A: Kính mờ / Ánh sáng

User chọn A ngày02/11/2026 và cho BUILD; bản ghi này chốt hệ thị giác, không phải chứng nhận host. Theme tùy chọn `html[data-ita-theme="a"]`, mặc định tắt, preference `ita.redesign`. Command/Focus vẫn gắn với cờ motion hiện có.

- Nhận diện navy/cyan, Inter cục bộ. Command dùng nền navy, chữ sáng; Focus dùng nền sáng/chữ navy. Màu chỉ khai báo trong ita-tokens.css; các sheet dùng semantic tokens và alias có sẵn.
- Kính giới hạn ở sidebar/topbar và ánh sáng tĩnh trong vùng giới thiệu/biểu đồ chính. Bảng/form/secret dialog dùng nền đủ đặc. Reduced-motion, giảm kính hoặc thiếu backdrop-filter có nền đặc; không animate blur.
- Surface radius16px, control9px; dialog/login20px. Spacing theo4/8/12/16/24/32/48; section rộng, field nhóm gần nhau. Body14px, control14–16px, heading27–36px; metadata không nhỏ đến mức phải đoán. Bảng giữ cột và cuộn cục bộ khi cần.
- Motion chỉ transform/opacity: view exit140/enter340ms, feedback220ms, diagram hữu hạn. Không animate từng dòng bảng, không background loop, không counter giả. ItaMotion là nguồn cờ/cancellation duy nhất.
- View Transitions cùng document chỉ khi A/motion bật. Bỏ snapshot khi modal/dialog mở, field password có giá trị, key giấy phép đang hiện hoặc vào/rời mạng. Không opt-in MPA login/logout. Thiếu API vẫn dùng render hiện có.
- Accessible name, label/name/value, hidden/inert, focus, native required/reset và disabled giữ contract. Màu không thay chữ trạng thái. Checkbox và input nội bộ Tom Select không nhận chiều cao field44px.
- Mỗi màn một commit; theme off là đường trở về CSS cũ. Không xóa lớp cũ hoặc nới assertion quyền/CSRF/version/payload để đạt kiểm thử.

Preview so sánh A/B/C giữ ở design/phase15; triển khai A ở assets/ita/css/ita-redesign*.css và assets/ita/js/ita-redesign.js. Kiểm chứng và phần chưa chạy ở docs/PHASE15_BUILD_VERIFY.md; phase chưa nghiệm thu Apache/DB/host.
