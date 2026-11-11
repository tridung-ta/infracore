# F18.UI18 — Chuyển cảnh toàn giao diện Command/Focus

User phản hồi trượt nhẹ40px gần như chỉ đổi nền. Trình duyệt hỗ trợ ViewTransition giờ chuyển snapshot toàn cảnh: trang cũ dịch25% và mờ dần, trang mới trượt100% từ mép vào,620ms, đảo hướng theo Command/Focus. Không đổi route/session hay submitform.

Chặn snapshot nếu password có giá trị (kể cả Hiện dùng autocompletecurrent-password), modal/dialog mở, licensekey hiện hoặc mànnetwork. Thiếu API dùng livefallback đã có, không snapshot. Reduced/globaloff/contrastmore/hidden đổi ngay. Revisionguard + skip giữ lựa chọn cuối khi đổi nhanh; pagehide/reduced/hidden/ita:view hủy và dọn lớp. `whenThemeSettled` giúp test đợi đúng lifecycle.

CSS phải thắng rule `view-transition-name:ita-main` của route. Selector có `[data-theme-direction]` tăng specificity; khi themeVT chạy, main nhập root snapshot để nội dung và nền trượt cùng nhau. Không transform body trên workspace nên sidebarfixed giữ vị trí.

## Kiểm chứng local

- `tests/ita_theme_slide_browser.js` qua PlaywrightCLI:32 đạt, Command/Focus×1366/768/390; old/newanimation620ms/cleanup/bounds; formpassword khôngsnapshot, rapidtoggle, reduced, workspacecomputedstyle/fixedsidebar/networkguard.
- `tests/ita_blend_slide_browser.js`:50 đạt với startViewTransition tắt trong testcontext để kiểm livefallback/unifiedart; không tắt API trong sản phẩm.
- Hồi quy `tests/ita_access_steps_preview_browser.js`:76 đạt/18views; `tests/ita_signin_layout_browser.js`:66 đạt hai theme/ba viewport, đợi lifecycle mới thay fixedwait.
- Đã nhìn screenshot dừng tại200ms: ảnh/nội dung/nền cùng trượt rõ; không chỉ đổi màu nền.
- `node --check assets/ita/js/motion/ita-core.js` đạt; Impeccable detector CSS/controller `[]`.
- Reviewagent xác nhận sửa specificity/networkguard/lifecycle, không findingchặn khác; không tự chạy browser riêng. Testworkspace32 của agentchính xác nhận computedrule thắng.

Không PHP/SQL/config mới, không BE-GATE. Fixture dùng fakeSQLtransport, không host/DB thật, chưa đo GPUthiết bị thật. ZIP26file cũ chưa có các chỉnh sửa mới.
