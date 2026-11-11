# F18.UI23 — Vùng đọc hài hòa, bỏ vệt mờ sau tiêu đề

User phản hồi mảng trắng/xanh loang nhìn mờ và mỏi mắt, yêu cầu hài hòa. Bỏ pseudo-mask mềm dưới welcome/roles/story; thay bằng vùng đọc đặc với semantic token riêng: Focus xanhnhạt dịu, Commandnavy. Viền1px/bo16px thống nhất, không shadow/blur. Overview ba mục dùng một surface chung; tăng mô tả14px và featurelabel13px. Giảm hazeFocus còn một ellipse bên phải opacity.5 để nền không loang qua chữ.

Signin thêm `.login-story-copy` chỉ bao h1/p; stage3D vẫn ngoài surface, tránh lỗi cheảnh cũ. Vai trò/phạm vi/form/CSRF/POST không đổi. Không đổi ảnh/scenecontroller/motion; chỉ CSS/template.

Kiểm localPlaywright:

- `ita_access_steps_preview_browser.js`:130 đạt,18views2theme×3bước×1366/768/390, gồm surfaceopaque/no backdropblur, textcontrast>=4.5 và tắt fuzzymask, bounds/CSRFassignedPOST/consoleCSP.
- `ita_permission_layout_browser.js`:47 đạt, footerdesktop trong768px, responsive và cancelPOST.
- `ita_signin_layout_browser.js`:66 đạt, form/keyboard/bounds và image-slot.
- `ita_art_continuity_browser.js`:17 đạt, chuyểnvịtríảnh/cursor/sharedplane/reduced/resize không bị ảnh hưởng.
- Đã nhìn Focusdesktopwelcome/signin và mobilewelcome, Commanddesktopwelcome; vùng chữ không lẫn mạch nền, ảnh vẫn hiện độc lập ngoài vùng đọc. Detector chỉ warningInter đãpin theo DESIGN.md, không đổi fontngoàiphạmvi; exitwarning không ghi thành detectorPASS sạch.
- Reviewsource độc lập không findingchặn, không chạy browser riêng. Diffcheck trước commit.

FE-only3runtimefiles(tokens/layoutCSS/accessTemplate), không PHP/SQL/config/DB/host, không BE-GATE mới. Chưa benchmarkGPUthiết bị thật hoặc deploy. Các ZIP đã gửi chưa chứa bước3UI22/vùngđọcUI23 mới.
