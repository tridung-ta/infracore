# F18.UI17 — Focus nổi rõ và rà bố cục đăng nhập

## Kết quả

- Focus giữ nền sáng, tăng opacityảnh từ.65 lên.96 và contrast/saturation tĩnh; sắc sky/lilac khai báo trong tokens, đặt trong cùng lớp parallax. Không thêm xoay/nhấp nhô/khung ảnh.
- Sửa ảnh signin gần biến mất: gradientmask bên trái của ambient và scrim `.login-story::before` từng che scene sau khi scene chuyển xuống lớp nền. Signin bỏ hai lớp che này; ảnh vẫn có alpha mép riêng. Welcome giữ cấu trúc cũ.
- Signin giảm opacitynetwork Focus xuống.28 để đường mạch không tranh chữ. Desktop hai cột; <=900px form trên tối đa480px, story dưới tối đa560px. Mobile form trước; điều khiển tối thiểu44px.
- Không đổi nội dung form, autocomplete, auth/permission/session/CSRF hoặc SQL. CacheCSS/tokens tăng ở entrypoint access.

## Kiểm chứng thật trên local

PlaywrightCLI qua `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/<suite>.js`:

| Suite | Kết quả | Phạm vi |
|---|---|---|
| ita_focus_art_visibility_browser |22 đạt|Focus welcome/signin×1366/768/390; ảnh sau cuộn, scrim/mask, màu nền, console|
| ita_signin_layout_browser |66 đạt|Hai theme×ba viewport; boundingbox/no overlap/thứ tự, input/nút>=44px, keyboardTab/Enter hiệnẩnpassword, nativevalidation|
| ita_access_steps_preview_browser |76 đạt|18views/ảnh; ba bước, console/CSP sạch, confirmationassigned bằng POST vào fakeSQLtransport|
| ita_login_focus_slate_browser |31 đạt|Contract hiện tại Focus sáng; contrastbody/muted/input và bounds; workspacepalette giữ|
| ita_blend_slide_browser |50 đạt|Chạy lại sau breakpointtablet cuối; unifiedparent/delta/scroll/resize và slide/form/gates|

Đã nhìn desktopFocus và mobileFocus sau cuộn: ảnh không bị che, form rõ. Fullpage screenshot không dùng để kết luận ảnh fixed bị mất: nó chỉ ghi lớp fixed tại vị trí viewport đang đứng, phần dưới fold sẽ trống/cắt. Suitevisibility chụp viewport sau scrollIntoView để xác minh ảnh thật. Kiểm bố cục dùng boundingbox và computedstyle, không chỉ ảnh.

`git diff --check` phạm vi thay đổi đạt. Impeccable detector chỉ cảnh báo Inter phổ biến, giữ font theo DESIGN.md đã duyệt. Reviewagent độc lập rà source không thấy findingchặn, không tự chạy browser riêng. Fixture local không chứng minh DB/host hoặc hiệu năng GPU thiết bị thật. Chưa upload; ZIP26file cũ không có các thay đổi mới.
