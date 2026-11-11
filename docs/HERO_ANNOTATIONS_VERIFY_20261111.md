# F18.UI27 — Chú thích trong khoảng trống cạnh hình3D

User gửi ảnhcrop và yêu cầu thiết kế thêm khoảngtrống giữa intro và cụm3D. Chỉ welcome thêm3chúthích nghiệp vụ có trong sản phẩm: Hồsơthiếtbị, Phânbổ&thuhồi, Bảotrì&hỗtrợ; iconstroke/leaderline nối vào render. Không có hộp/nền/viềnbao, không thêm thốngkê/claimgiám sát thật. Danhsách ariahidden/inert/pointereventsnone vì là chúgiải trangtrí lặp thôngtin đãcó, không giả làm shortcut trướcauth.

Chúthích tuyệtđối trong gutterdesktop từ1200px; <=1199ẩn, không ép vào bố cục nhỏ. Không đổi vị trí scene/CTA, nội dung/form/quyềnserver, controllerPCB hay trangsignin/phânquyền.

Kiểm localPlaywright:

- `ita_hero_annotations_browser.js`:53đạt,2theme×1366/1200/1199/768/390. Đủ3nhãn, đúngbreakpoint, khônginteractive, đo khôngchồng copy/CTA, khôngoverflow.
- `ita_access_steps_preview_browser.js`:130đạt/18views; ba bước/contrast/bounds/assignedPOST/consoleCSP giữ.
- Đã nhìn Commanddesktop, Focusdesktop/mobile: labels lấp gutter và khớp ảnh, mobilekhôngbổsungclutter. Diffcheckđạt. Detector báo Inter đãpin và staticglow của vệtquétaccentUI26 trong stylesheetđượcload; không thêm shadow trong annotations, giữglowđúngđiểmnhấn theo brief, không ghi detectorPASS sạch.
- Reviewsource độc lập không findingchặn, reviewer không chạybrowser riêng.

FE-only2runtimefiles:accessTemplate và access-layoutCSS. Không PHP/SQL/config/DB/host, khôngBE-GATE mới. Chưa deploy/GPUthiếtbịthật. ZIPcũ chưa có các sửa mới.
