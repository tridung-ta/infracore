# Nền tương tác login — 06/11/2026

User yêu cầu hình nền động phù hợp hạ tầngCNTT, có hiệu ứng theo chuột và làm trước ở login. Bản triển khai chỉ gắn vào login, không đổi dashboard hoặc background các màn khác. Dùng SVG/CSS/JS thuần và thư viện hiện hữu, không raster/GIF/video/canvas/dependency mới.

## Hành vi

- Một minh họa trang trí mạng kết nối với thiết bị/server, không lấy hoặc biểu diễn topology thật. `aria-hidden`, `inert`, pointer-events:none, lớp fixed phía sau nội dung. Không nội dung mới trong form.
- Sáu luồng sáng chạy trên đường nối bằng CSS transform/opacity chu kỳ8s. Màu từ token hiện có: cyan trên Command navy; cùng geometry mờ hơn trên Focus. Không thay title/spacing, lớp nền vuông hero vẫn đã bỏ.
- Chuột mouse/fine/hover: parallax tối đa12px mỗi trục trên riêng plane nền; ánh sáng mềm theo con trỏ. Không thay con trỏ thật hoặc di chuyển chữ/form. Mỗi đợt pointer event chỉ xếp một requestAnimationFrame; không có vòng JS chạy liên tục khi chuột đứng yên.
- Dừng và reset pointer khi reduced-motion/globaloff/tabẩn/pagehide; BFCache pageshow phục hồi. Increased contrast ẩn decoration và dừng packets. Coarse/touch không có mouse parallax; mobile giảm opacity nền. Focus chỉ thêm chuyển động trang trí đã được yêu cầu, motion tác vụ không đổi.
- Không đọc giá trị form, không request mạng, không đăng nhập, telemetry hoặc lưu preference mới. Bỏ JS vẫn có hình minh họa tĩnh.

## File

`partials/login-background.tpl.html` chứa SVG; `ita-login-background.css` chứa vật liệu/geometry; `ita-login-background-motion.css` tách animation; `js/motion/ita-login-background.js` điều phối cờ và pointer. `login.tpl.html` nạp5file runtime trong phạm vi này (tính cả template chính). Cache tài nguyên mới `20261106-interactive1`.

## Kiểm thật

- `php83 .tmp/render-ui.php`:layout/login Smarty render đạt, không DB.
- `.tools/pw-ui.ps1 -s=loginblend run-code --filename=tests/ita_login_background_browser.js`:33 kiểm đạt. Packet animation time thực tăng, properties chỉ transform/opacity; pointer parallax giới hạn, pointerleave xóa spotlight, foreground đứng nguyên, elementFromPoint vẫn chạm input. Fill username/password giả và toggle mật khẩu hoạt động, CSRF giữ nguyên, khôngPOST hoặc background request. Hai mode ×1366/768/390 không tràn; gates reduced/contrast/global/visibility/pagehide/BFCache đạt; touch context không parallax. Visibility/BFCache là event mô phỏng, không chứng minh mọi browser lifecycle thực.
- Hồi quy `tests/ita_redesign_swiper_browser.js`:37 kiểm đạt, gồm autoplay/hover/focus/pause/reduced, loginCSRF, guidekeyboard/modalfocus/bounds, console/runtime/CSP nguồn. Không sửa assertion cũ.
- Node syntax controller/test đạt; detector haiCSS trả[]; `git diff --check` tập thay đổi đạt. Đã xem ảnh Command desktop và Focus mobile; không đổi identity hoặc typography theo ảnh để chữa test.

Log `.tmp/login-background-test.log`, `.tmp/login-background-swiper.log`; ảnh `.tmp/login-background-<mode>-<width>.png`. Dữ liệu nhập QA trong ảnh là giả và không gửi. Self-review không thấy blocker. Không benchmark GPU/CPU trên thiết bị thật, không Apache/host/DB/auth integration hoặc UAT người dùng. Đây là minh họa SVG tương tác trong ứng dụng, không phải fileGIF/video xuất độc lập.

Preview: `http://127.0.0.1:18768/login`, fixture local không đăng nhậpDB thật. Chưa đóng gói/upload/deploy bản này.

## Cập nhật06/11 — nổi bật và bám con trỏ hơn

Sau yêu cầu tiếp của user: opacity scene desktopCommand0,58/Focus0,32; mobile vẫn giản lược như trước. Halo600px dùng tokencore/halo riêng, vòngtâm40px. Parallax tăng từ12 lên18px; node trong200px phản hồi opacity theo proximity, tínhscreenCTM trước writes và bù delta parallax. Tâmhalo không theo parallax nên khớp chính xác tọa độmouse. Không đọc/đổi form. Pointerleave/disabled/reset xóa cảhighlight node. Cập nhật contract test độdịch18px theo brief, giữ các assertions form/CSRF/gates. `ita_login_background_browser.js`36 kiểm đạt, gồm tâmsáng sai số<1px và node gần chuột sáng lên; Smarty/node/diff đạt, detectorCSS[]. Đã xem ảnh `.tmp/login-pointer-response.png`; chưa benchmarkGPU/host/auth hoặc đónggói/upload bản này.
## Cập nhật tiếp06/11 — quầng nhỏ, mạch là trọng tâm

User giảm yêu cầu spotlight: halo180px, corealphaCommand36/255 vàFocus28/255, vòngtâm14px/opacity0,25. Mạch desktopCommandopacity0,78/Focus0,48, stroke1,6/opacity0,75; mobile vẫn giảm. Parallax tối đa32px, inset40px. Overlay dùng lại path qua SVGuse với maskalpha r140SVGunit, chỉ làm sáng nétmạch gần chuột, không chiếu sáng toàn vùng nền. Masktransform dùng screenCTM inverse bùdelta parallax, do đó tâm khớp viewportcursor; cả mask/halo/node reset khi pointerleave hoặc gateoff. Tất cả chuyển động vẫn transform/opacity; stroke thay tĩnh, không animate thuộc tính đó. Bộ kiểm mới39 đạt, gồm tâmmask/halo lệch<1px, nodeopacity theo khoảng cách sau parallax và halo nhỏ/dim; Smarty/node/diff đạt, detectorCSS[]. Đã xem ảnh desktop; chưa benchmarkGPU/host hoặc đónggói/upload bản này.