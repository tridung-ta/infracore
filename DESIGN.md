# InfraCore — hướng A: Kính mờ / Ánh sáng

User chọn A ngày02/11/2026 và chốt ngày03/11/2026 dùng A làm giao diện chính. `html[data-ita-theme="a"]` có sẵn trong layout/login/error, không còn preference/nút bật tắt A hoặc kính mờ. Chỉ giữ Command/Focus theo cờ motion hiện có. Đây không phải chứng nhận host.

- Nhận diện Command navy/cyan và Inter cục bộ giữ nguyên. Focus cập nhật theo ảnh mẫu user06/11/2026: nền xanh trời/lavender/mint/peach, chữ xanh than, điểm nhấn cyan, kính trắng, viền cyan2px rõ theo chỉnh sửa tiếp của user và bóng xanh mềm. Thay hướng viền tím2px/bóng sâu đã thử trước đó; bốn KPI độc lập cùng hàng desktop, hai cột mobile. Màu chỉ khai báo trong ita-tokens.css.
- Kính giới hạn ở sidebar/topbar và ánh sáng tĩnh trong vùng giới thiệu/biểu đồ chính. Bảng/form/secret dialog dùng nền đủ đặc. Reduced-motion hoặc thiếu backdrop-filter có nền đặc; không animate blur.
- Surface radius16px, control9px; dialog/login20px. Spacing theo4/8/12/16/24/32/48; section rộng, field nhóm gần nhau. Body14px, control14–16px, heading27–36px; metadata không nhỏ đến mức phải đoán. Bảng giữ cột và cuộn cục bộ khi cần.
- Motion chỉ transform/opacity: view exit140/enter340ms, feedback220ms, diagram hữu hạn. Không animate từng dòng bảng hoặc counter giả. Ngoại lệ user đã duyệt: Focus được có hai lớp nền galaxy lặp chậm32/46giây; task/view/form motion vẫn tắt. ItaMotion quản lý cả enabled và ambientEnabled; reduced-motion/UI_MOTION_ENABLED=false/tabẩn/pagehide/màn mạng tắt nền động. Không thêm nút điều khiển mới.
- View Transitions cùng document chỉ khi A/motion bật. Bỏ snapshot khi modal/dialog mở, field password có giá trị, key giấy phép đang hiện hoặc vào/rời mạng. Không opt-in MPA login/logout. Thiếu API vẫn dùng render hiện có.
- Accessible name, label/name/value, hidden/inert, focus, native required/reset và disabled giữ contract. Màu không thay chữ trạng thái. Checkbox và input nội bộ Tom Select không nhận chiều cao field44px.
- Mỗi màn một commit; giữ source/tag cũ để hoàn tác khi cần, không đặt công tắc theme phụ trong sản phẩm. Không nới assertion quyền/CSRF/version/payload để đạt kiểm thử.

Preview so sánh A/B/C giữ ở design/phase15; triển khai A ở assets/ita/css/ita-redesign*.css và assets/ita/js/ita-redesign.js. Kiểm chứng và phần chưa chạy ở docs/PHASE15_BUILD_VERIFY.md; phase chưa nghiệm thu Apache/DB/host.

Cập nhật06/11/2026: Command dùng cùng hệ khung kính/viền2px/geometry dashboard của Focus với token navy/cyan riêng trong ita-command-glass.css; nền gradient tĩnh, giữ motion tác vụ. Dropdown filter của cả hai mode dùng Tom Select kính trong suốt với chữ đục, không phụ thuộc ngưỡng option; editor giữ ngưỡng cũ. Nền đặc khi reduced-motion/tăng tương phản hoặc thiếu backdrop-filter.