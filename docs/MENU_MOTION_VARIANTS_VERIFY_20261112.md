# F18.UI31 — Chuyển chức năng đa dạng

FE-only theo yêu cầu thêm hiệu ứng ngoài scan. Profiles cố định theo nhóm, không random: slide ngang cho tài sản/giấy phép/tài khoản/nhật ký/kiểm kê; đi lên cho import/phân bổ/bảo trì/cảnh báo; zoom nhẹ cho vòng đời/dự báo/báo cáo; scan cho tổng quan/hạ tầng mạng. Hướng slide theo thứ tự menu. Khoảng dịch 24px desktop, 12px mobile, zoom .985; 360ms, scan 420ms. Cả Command và Focus dùng cùng quy tắc.

Main animate transform/opacity; sidebar/topbar không đổi. Clipping ngang chỉ trong lúc hiệu ứng, xóa khi xong/hủy. Dialog/modal đang mở chỉ fade. Không snapshot, không trì hoãn route/API, không sửa form/quyền/DB. Giữ reduced/global-off/contrast/hidden/pagehide/đổi theme; resize hủy ngay.

Verify: node --check đạt; tests/ita_menu_motion_variants_browser.js qua Playwright CLI session assetday12: 99 đạt, 4profiles × 2theme × 3width1366/768/390, frames đúng/rail đứng yên/không overflow/transform trả none, resize và reduced hủy. tests/ita_menu_all_views_browser.js: 30 đạt, toàn bộ menu hiện ở RAM fixture và chuyển liên tiếp. Xem ảnh midpoint desktop/mobile. Review độc lập không finding chặn, không tự chạy browser.

Giới hạn: fixture local18767, chưa host/DB thật, không chứng nhận mọi nghiệp vụ hay hiệu năng GPU thiết bị thật. Chưa cập nhật gói upload đã gửi trước.
