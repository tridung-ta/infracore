# F18.UI29 — Focus dịu hơn, giảm trắng

User phản hồi Focus còn trắng. Chỉ chỉnh semanticpalette trong ita-tokens, không đổi layout/scene/PCB/motion. Bg#dce7ef thay#eff4ff, surface#ecf2f7 thaytrắngtinh, surface2/chrome/heading/table/glass tint xanhghi. Giữ text/accent và toàn bộ alpha glass gốc(a3/ad/b8/80), không làm mất trong suốt userđãchốt. Outline#5d829c rõ hơn trên nền mới. Dùng chung tokens login/workspace để tránh Focus trước/sauđăngnhập lệch; Command giữ nguyên. Bốnentrytemplate tăngtokenCSScachekey.

Kiểm localPlaywright:

- `ita_login_focus_slate_browser.js`:31đạt (tênsuite lịch sử), welcome/signin2theme×1366/768/390; body/muted/inputcontrast>=4.5, lightpalette vàworkspace cùngbg#dce7ef, bounded.
- `ita_focus_calm_states_browser.js`:10đạt; luminancebg<.85/surface<.95, border vàfocus>=3, textbuttonnormal/hover/disabled/error>=4.5, Commandbgkhôngđổi và formgeometry giữ. Disabled/error là trạngthái CSS được inject trongfixture, không phải kiểmbackendvalidation.
- `ita_focus_filter_select_browser.js`:25đạt; menu tints nhưngalpha.5/blur16/viền2px/textopacity1 giữ, keyboard/reset/disabled/payload/nativefallback/XSSlabeltest.
- `ita_access_steps_preview_browser.js`:130đạt/18views, cả3bước/2theme/3viewport, contrast vàPOSTgiữ.
- Đã nhìn welcome/signinFocusdesktop vàworkspacefilter; nền dịu, không thay bố cục. Diffcheck trướccommit. DetectorInterpinned/scanaccenttheobrief, không ghiPASSsạch.
- Reviewsource độc lập không findingchặn, không chạy browser riêng. Tokenchung ảnhhưởng các mànFocus khác; chưa kiểm lại mọi màn nghiệp vụ, không coi các suite trên là nghiệm thu toànbộworkspace.

FE-only5runtimefiles(tokens+4templatecachekeys), không PHP/SQL/config/BE-GATE. Fixture không DB/host/UAT/GPUthật; chưa deploy. ZIPcũ chưa có các sửa mới.
