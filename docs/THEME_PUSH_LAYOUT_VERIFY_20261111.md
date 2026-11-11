# F18.UI19 — Slide toàn khung và giữ bố cục

User yêu cầu hiệu ứng rõ hơn và nhắc bố cục là ưu tiên. Giữ controller/guards; CSS đổi sang pushhai trang±100%,760ms ease(.65,0,.35,1), scale1↔.985 rất nhẹ trên snapshot. Bỏ opacityfade của trangcũ để không có lớp xám. Chưa hỗ trợ snapshot vẫn dùng fallback cũ. Không animate kích thước hoặc DOMlayout; không xoay ảnh3D.

Kiểm layout phát hiện nútCommand wrap làm header126.78px so vớiFocus110.39px, CTA nhảy8.19px. Chờ fontready vẫn tái hiện nên không kết luận do font. Sửa nút184×48px, nowrap/padding16px; nhãn không đổi kích thước header. Fontready vẫn được chờ để đo ổn định.

- `ita_theme_slide_browser.js` qua PlaywrightCLI:44 đạt ở1366/768/390 cả hai chiều; đo boundingbox CTA/header trước/trong/sau, cleanup/rapid/password/reduced/network/maincomputedstyle/fixedsidebar.
- `ita_signin_layout_browser.js`:66 đạt; form/bố cục và keyboard trên2theme×3viewport.
- Đã nhìn snapshot tại380ms: hai trang pushđồng bộ và màu giữ rõ. Scale tạo khe nền mảnh giữa snapshot, chỉ trong hiệu ứng, không phải thay đổi layout thật.
- Detector hai CSS `[]`, diffcheck đạt. Reviewagent không thấy lỗi chặn, không chạy browser riêng; assertion header cuối44đạt từ agentchính.

FE-only, không PHP/SQL/config/DB/host. Chưa benchmark GPU thiết bị thật. Chưa deploy; ZIP26file cũ chưa chứa các sửa đổi mới.
