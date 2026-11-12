# F18.UI34 — Thu/mở menu chậm và liên tục

Thay nhịp dịch10/6px trước bằng FLIP chiều rộng rail76/mở272, 380ms ease-out cubic lấy mẫu32 đoạn. Chỉ animate transform; main không thay kích thước. Directchildren bù scale ngược và tọa độ old/new để chữ không bị kéo giãn, pin không nhảy/cắt đầu mở. Rê ra/vào giữa hiệu ứng lấy chiều rộng đang thấy làm điểm bắt đầu. Mobile không dùng FLIP; reduced/global-off tức thì; resize/pagehide hủy.

Verify: node --check đạt. Playwright local RAM18767, tests/ita_sidebar_unfold_browser.js: 33 đạt ở Command/Focus1366/768; đo midpoint/end, pin0ms continuity và150ms containment, scale chữ, main đứng yên, reduced. Suite sidebar67 đạt sau tăng nhịp380ms (trước bổ sung bù tọa độ child); sau bù tọa độ chạy lại suite33. Xem ảnh midpoint. Reviewer tái hiện pin bịclip/nhảy khi chỉ bù scale; đã bổ sung positional FLIP, test mới xác nhận xử lý.

Giới hạn: browser fixture, chưa host/DB hoặc FPS thiết bị thật. Gói upload trước chưa chứa thay đổi này. Không thay hiệu ứng chuyển chức năng, auth hoặc nghiệp vụ.
