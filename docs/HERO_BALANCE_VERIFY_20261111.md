# F18.UI28 — Thu khoảng trống giữa chữ và cụm3D

User khoanhđỏ vùnggiữa vẫn trống sau UI27. Chỉnh tỷlệ thay vì thêm chi tiết: >=1200px copycolumn420px, gutter24px, artwork nhận phầncòn lại (~676px tại1366), stage500px thay360px. Tophero36px thay64px. Ảnh lớn và gần copy hơn; không transform/offset âm vào cộtchữ.

Ba chúthích đưa về flow thành hàng dưới ảnh, không còn nhãn/leader đứng rời giữa gutter. LeaderSVG cũ giữsource nhưngẩn; captiontrùng ẩn ởdesktop, màn nhỏ giữ caption/bố cục trước. Không thêm hộp/nền hoặc đổi form/PCBcontroller/themeeffect.

Kiểm localPlaywright:

- `ita_hero_annotations_browser.js`:61đạt,2theme×1366/1200/1199/768/390. Gutter16..32px, artwork>=1.4 lầncộtcopy, legenddướiảnh/contained, không lấn copy/CTA, breakpoint/bounds/noninteractive.
- `ita_access_steps_preview_browser.js`:130đạt/18views. Three-step/authpresentation/contrast/bounds/assignedPOST/consoleCSP khôngđổi.
- Đã nhìn Commanddesktop, Focusdesktop/mobile; ảnh lấp vùnggiữa, mobilegiữnhánhcũ. Diffcheckđạt; detectorInterpinned và scanaccentUI26 theo brief, không detectorPASSsạch.
- Reviewsource độc lập không findingchặn; reviewer không chạy browser riêng.

FE-only2runtimefiles:access-layoutCSS và accessTemplatecachekey. Không PHP/SQL/config hoặc BE-GATE mới; chưa DB/host/deploy/GPUthật. Không đóng trong các ZIP cũ.
