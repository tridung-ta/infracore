# F18.UI22 — Bố cục bước3 phân quyền

Theo ảnh user: khối xác nhận cũ lệch trái, bên phải trống, nútHủy tách ngoài card và bị đẩy xuống. Giữ quyền tự xác định và toàn bộ giá trịserver, không thêm chọnrole.

Rolesmain1040/card960 căn giữa. Card desktop chia role/diễn giải/phạmvi bên trái, danh sách chức năng2cột bên phải; footer chung chứa2form POST độc lập cho assigned/cancel, ghi chú nằm trongcard. Gỡ dòng xác thực trùng, thêm nhãn danh sách chức năng. <=900px nội dung stack, <=500px danh sách1cột; nútfullwidth khi hẹp. Chuỗi role/identity/scope dài wrap, nềnrole giảmopacity để chữ dễ đọc. Sửa specificity marginnote tránh dư20px từ ruleaccesscard cũ. Không đổi nativePOST/CSRF/escape/auth/SQL.

Kiểm localPlaywright:

- `ita_permission_layout_browser.js`:47 đạt,2theme×1366/768/390 ở chiều cao768. Cardcenter, cột/order/nooverlap, footer dưới nội dung, nút>=44px, desktopactions trongviewport, keyboardconfirm→cancel, không nestedform/giữ2CSRF, longstrings và cancelPOST303.
- `ita_access_steps_preview_browser.js`:76 đạt/18views, assignedPOST và ba bước giữ nguyên, console/CSP sạch.
- Đã nhìn Commanddesktop, Focusdesktop và Focusmobile; nút cùngkhối, danh sách rõ; không bỏ chức năng khi hẹp. Screenshot có tên fixture chứa scripttext được escape, không dữ liệu thật.
- Diffcheck đạt; detector chỉ warningInter theo fontđãpin trong DESIGN.md. Reviewsource độc lập không findingchặn, không tự chạybrowser riêng.

FE-only2runtimefiles: access.tpl.html và ita-access-layout.css, không BE-GATE mới. Chưa DB/host/deploy; các ZIP cũ chưa có sửa bước3 này.
