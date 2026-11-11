# F18.UI20 — Ảnh chuyển vị trí mượt và điểm sáng gọn

User phản hồi ảnh khựng khi bấm Đăng nhập và điểm sáng cần cải tiến. Giữ bố cục và ảnh/nền cùng parent. Sharedplane tiến22% khoảng cách mỗi frame, chốt khi<.05px rồi dừng; cursor vẫn dùng tọa độ chuột chính xác, không lerp. Quầng120px thay180px, tâm8px, opacityfade140ms, không tăng ánh sáng.

Welcomeformsubmit chỉ ghi hình học scene/viewport và hạn6giây vào sessionStorage. NativePOST/CSRF không bị chặn hoặc thay đổi. Signin đọc một lần, dùng geometry để FLIPscene520ms từ vị trí cũ về slot mới, không chụp nội dung, không SPA hóa auth. Không lưu credential/PII. Storage bị chặn thì bỏ hiệu ứng, form vẫn native. Reduced/global/hidden/offscreen bỏ chuyển động; resize/pagehide hủy entry. Assetchậm vẫn có fallbackhiện, không đợiCSS để mở form. Giới hạn: đây là chuyển hình học sau điều hướng server, không phải snapshot liên tục xuyên MPA; mạng chậm vẫn có thời gian chờ trang.

Kiểm local qua PlaywrightCLI:

- `ita_art_continuity_browser.js`:17 đạt, cảCommand/Focus; lerp/đích/tâm120px, POSTintro thực vào fakeSQLfixture, entry520ms/visible/storageconsumed/formusable, resizegiữaentry và reduced.
- `ita_login_signal_browser.js`:53 đạt,2theme×1366/768/390, pointerorbit/nền/gates/khônglỗiJS.
- `ita_signin_layout_browser.js`:66 đạt,2theme×3viewport, bounds/order/44pxtargets/keyboardshowhide/nativevalidation.
- Đã nhìn ảnh tại200ms entryFocus: scene đang về slot, form đứng yên; không phủ tương tác. Nodecheck2controller/diffcheck đạt; detector3file `[]`.
- Reviewagent không findingchặn; đề xuất resizecancel đã áp dụng và kiểmcase17. Review không chạy browser riêng.

Không PHP/SQL/config mới, không BE-GATE; fixture không host/DBthật. Chưa GPUthiết bị thật, chưa deploy. ZIP26file cũ không chứa các sửa mới.
