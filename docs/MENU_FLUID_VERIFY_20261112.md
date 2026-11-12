# F18.UI33 — Cuộn menu và chuyển cảnh mềm hơn

FE-only. Menu không hủy hiệu ứng mở khi focusin lặp mà trạng thái không đổi; giữ mục đầu đang nhìn thấy và offset khi đổi rail/mở (giới hạn tại biên scroll). Nhịp mở 240ms, biên dịch giảm còn10/6px, opacity .9. Không đổi cột nội dung.

Controller wheel riêng ở js/motion/ita-menu-scroll.js: ease các bước line/page và pixel100/120 thông dụng, tích lũy target, đổi hướng ngay, clamp biên. Vị trí tích lũy số thực tránh vòng rAF không kết thúc do scrollTop làm tròn. Delta nhỏ/lẻ/ngang hoặc60px không bị chặn; pointer/keyboard/touch/resize/reduced/hidden/pagehide và đổi view ngắt. Touch cuộn gốc. WheelEvent không định danh thiết bị: nhận diện best-effort, một trackpad phát đúng bước100/120 vẫn có thể được ease; không cam kết mọi thiết bị đều nhận diện chính xác.

Shutter giữ kiểu gập đã duyệt, đổi easing mở nhanh rồi chậm, opacity đầu .86, thêm keyframe giữa, 380ms + stagger tối đa57ms (trước539ms tổng, nay437ms). Wheel/touchmove/pointerdown/Tab/Escape hủy để nhường thao tác. Nội dung không animate/snapshot.

Verify local RAM18767 qua Playwright CLI assetday12: tests/ita_menu_fluid_browser.js xác minh rAF có bước trung gian/monotonic, delta lẻ và60px native, keyboard ngắt, focus không hủy mở, stagger, wheel hủy shutter, overflow và reduced; 2theme ×1366/768/390. Suite sidebar67 và toàn menu30 đạt sau thay đổi. Node --check 3JS đạt; xem ảnh desktop/mobile. Review độc lập chỉ ra heuristic trackpad quá rộng; đã thu hẹp và kiểm delta60px.

Giới hạn: synthetic WheelEvent + browser mouse wheel trong fixture, không đo FPS/GPU hay phần cứng touchpad thật; chưa host/DB. Native scroll ghi nhận bằng không preventDefault cho sự kiện tổng hợp, không coi là chứng nhận mọi OS. Gói upload trước chưa bao gồm UI33.

Kết quả cuối: suite mới60 đạt, cộng67+30 hồi quy =157 kiểm tra local đạt. Logs .tmp/menu-fluid-result.log, .tmp/sidebar-fluid-result.log và .tmp/menu-all-fluid-result.log.
