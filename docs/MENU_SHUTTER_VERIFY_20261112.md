# F18.UI32 — Màn chắn gập để lộ trang mới

Theo phản hồi user, thay hoàn toàn profiles trượt/đi lên/zoom UI31 bằng shutter reveal. Nội dung main đứng yên; overlay trang trí token màu gập rotateY/rotateX và tan đi, 12 mảng desktop hoặc 6 mobile, 430ms + độ trễ tối đa109ms từ giữa ra. Không còn scan trong điều hướng chức năng; hiệu ứng đổi Command/Focus ở login giữ nguyên.

Overlay fixed, inert/aria-hidden/pointer-events none; không snapshot dữ liệu, không trì hoãn hash/API. Bỏ hiệu ứng khi dialog/modal mở; hủy khi resize/reduced/hidden/theme/pagehide hoặc chuyển tiếp. Không PHP/DB/auth/config.

Verify local RAM18767: node --check đạt; tests/ita_menu_shutter_browser.js 46 đạt (2theme × 1366/768/390; main không animation/transform, tile frames, geometry/overflow, cleanup, resize/reduced/global-off). Suite menu tự thu cập nhật contract overlay mới 67 đạt. Xem midpoint desktop/mobile; review độc lập không blocker. Test tên variants giữ entrypoint lịch sử nhưng xác minh shutter mới, không tuyên bố profiles UI31 còn hoạt động.

Chưa host/DB/GPU thiết bị thật; test điều hướng không thay thế nghiệm thu nghiệp vụ. Gói upload cũ chưa chứa thay đổi này.

Kiểm bổ sung tests/ita_menu_all_views_browser.js: 30 đạt, toàn bộ mục menu hiện và điều hướng nhanh hai theme. Tổng143 kiểm tra local.
