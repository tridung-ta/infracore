# F18.UI9 — Hội tụ, trôi ngang và xoay theo con trỏ

11/11/2026, user gợi ý hội tụ, trái/phải và xoay360theo chuột. Source nền3ae47b1. FE-only, không PHP/auth/SQL/config/deploy. Command/Focus dùng chung hiệu ứng.

Ba tuyến từ trái430/380, trên780/200 và phải1230/420 hội tụ830/440. Đổi chiều tuyến phải, giữ góc đuôi phù hợp177,14°. Lớp mạch phụ trôi ngang-28→28SVGunit rồi ngược lại, giữ chu kỳ24giây và transform/opacity.

Hai orbit được bọc trong group riêng: offset góc theo atan2 vị trí con trỏ quanh tâm hub trong toàn vòng360°, cộng với quay tự động của hai orbit con. Tâm tính qua SVGCTM và bù chênh lệch parallax giữa frame trước/sau; không quay chữ/form hoặc glyph máy chủ. Không nới spotlight180px, không thêm vòng JS khi chuột đứng yên. Reset xóa rotation khi pointerleave/blur/resize, reduced/contrast/global/hidden/pagehide theo gates hiện có; touch không nhận mouse parallax/rotation.

## Kiểm local thật

- `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/ita_login_signal_browser.js`:44kiểm đạt actual app fixture18773 fake transport; kiểm3tuyến hội tụ, angle theo pointer sai số<.01° ởhai điểm mỗi Command/Focus ×1366/768/390,6animationCSS, transform/opacity, form/bounds/time và reduced/global reset.6ảnh `.tmp/login-signal-*`, đã xem desktop Focus/mobile Command.
- ita_login_background_browser.js:39kiểm hồi quy đạt actual Smarty18768: alignment/reveal/node/spotlight nhỏ, form/password/CSRF, touch và các motion gates; visibility/BFCache là event giả lập.
- Smarty render, node syntax2JS runtime/test, diff check đạt. Impeccable detector2CSS trả[]. Review độc lập không phát hiện defect toán góc/gates, không tự đo lại browser hoặc GPU/host.

Chưa đo GPU/thiết bị vật lý, chưa UAT host hoặc kết nối DB. Không kết luận hiệu năng production. Runtime6file: partialSVG, backgroundCSS/motionCSS/JS,2template access/login cache20261111-converge3. Hoàn tác cả6file từ commit cha, không dữ liệu. Test/ảnh QA không upload runtime.
