# F18.UI24 — Bỏ hộp đọc, hòa nội dung vào nền

User làm rõ không muốn các ô vuông/khung đọc vừa thêm. Quyết định mới thay surfaceUI23: welcome-copy, storycopy, rolesheading, overview và assurance đều transparent, border/radius0, không shadow/backdropblur. Khoảng cách và separator trên overview/assurance phân cấp nội dung; không viềnbao. Form và card xác nhận giữ surface để thao tác rõ.

Không vẽ vệt trắng mới sau chữ. Giảm nét mạch phía chữ bằng mask chỉ trên SVGnetwork với ellipse có bán kính rõ theo desktop/tablet/mobile. Scene3D là sibling trong cùng plane, không chịu maskSVG; ảnh/nền vẫn cùng chuyển động. Rootmasknone để ảnh không bịmờ phía trái. Gỡ hai tokenreading không còn dùng. Template wrapper chữ không đổi, auth/CSRF/POST giữ nguyên.

Kiểm localPlaywright:

- `ita_access_steps_preview_browser.js`:130 đạt/18views2theme×3bước×1366/768/390; contract mới transparent/no rectangle/khôngblur/khôngfuzzyheadingmask, textcontrast>=4.5, bounds/assignedPOST/consoleCSP. AssertionnềnđặcUI23 được cập nhật theo yêu cầu rõ của user, không nới securityassertions.
- `ita_signin_layout_browser.js`:66 đạt, keyboard/form/bounds/image-slot.
- `ita_permission_layout_browser.js`:47 đạt, role/footer/viewport/cancelPOST.
- Đã nhìn Focusdesktop/mobile cuối: không hộp, nền sau chữ không lẫn mạch, ảnh vẫn rõ; Commanddesktop được kiểm trong lượtảnh đầu. Ràsource độc lập không findingchặn; reviewer không chạy browser riêng.
- Diffcheck trướccommit; detector chỉ cảnh báo Inter được pin theo brief, không ghiPASS sạch cho detector.

FE-only3runtimefiles, không PHP/SQL/config hoặc BE-GATE mới. Localfixture không host/DB/UAT/GPUthiết bị thật; chưa deploy. ZIP cũ chưa có các sửa UI22–24.
