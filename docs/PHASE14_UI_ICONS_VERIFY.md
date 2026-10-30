# Phase 14 UI — Bootstrap Icons, 30/10/2026

Trạng thái: source và browser local đã kiểm; **kiểm Apache: chưa chạy**. Không DB/host/đóng gói/upload/push/merge.

## Phạm vi

- Bootstrap Icons 1.13.1, phát hành 09/05/2025, MIT đọc từ LICENSE trong gói thật.
- CSS upstream và WOFF2 chép nguyên byte từ artifact npm chính thức; kiểm SHA-512 SRI registry trước khi tính SHA-256. Không tuyên bố nhà phát hành công bố SHA-256.
- Sidebar/topbar dùng icon font; giữ nguyên route, ID, nhãn và form CSRF. Sprite SVG cũ được giữ cho những vùng đang dùng.
- Không sửa PHP/server/CSP/DB; không bỏ fallback WOFF trong CSS upstream vì browser không yêu cầu WOFF.
- Provenance, file size/SHA-256 và đường dẫn artifact: `PHASE14_BOOTSTRAP_ICONS_MANIFEST.json`.

## Lệnh và kết quả thực

| Kiểm | Lệnh | Kết quả |
|---|---|---|
| Artifact | `python -B -X utf8 .tmp/prepare-icons.py` | SRI chính thức đúng; 3 file đích khớp byte/SHA-256 với member artifact |
| Smarty thật | `php -d sys_temp_dir=D:/InfraCore/.tmp/process .tmp/render-ui.php` | Render layout/login với dữ liệu giả; không DB |
| Login escape | `php -d sys_temp_dir=D:/InfraCore/.tmp/process tests/ita_login_render.php` | 14 checks đạt |
| Layout escape | `php -d sys_temp_dir=D:/InfraCore/.tmp/process tests/ita_phase03_render.php` | Đạt render/escape |
| Browser | `& .tools/pw-ui.ps1 -s=ita-ui-qa run-code --filename=tests/ita_ui_icons_browser.js` | 27 checks đạt; Network có WOFF2, không WOFF; không console error/CSP violation |
| Detector | `impeccable.cmd detect --json templates/admin/ita/partials/sidebar.tpl.html templates/admin/ita/partials/topbar.tpl.html assets/ita/css/ita-icons.css` | `[]` |
| Whitespace | `git -c safe.directory=D:/InfraCore diff --check` trên các file liên quan | Lượt đầu báo blank line EOF ở DEPLOY_LOG; đã sửa và kiểm lại đạt |

Browser kiểm Command/Focus tại 1366/768/390, đo overflow/bounds, icon pseudo-content/font, menu Escape, nhãn truy cập và giữ CSRF/action login/logout. Sáu ảnh nằm trong `.tmp/pw-output/`; đã nhìn ảnh desktop Command và mobile Focus, không thấy lỗi icon/bố cục trong vùng đổi.

Harness bổ trợ: HTML được render bằng Smarty thật; Node loopback 18768 dùng CSP đọc từ source `modules/admin/ita.module.php`. **Đây không phải Apache/rewrite/ita_mode hoặc auth integration**. Hai test PHP dùng PHP CLI hiện có, không chứng minh PHP8.3/Apache trên host.

## Selector và lỗi trong quá trình kiểm

Không đổi selector hoặc assertion của test cũ. Test browser mới ban đầu kỳ vọng sai nhãn menu desktop và breakpoint; sửa theo `ita-shell.js` (desktop nhãn Thu gọn, menu mobile dưới768). Click giữa backdrop bị sidebar che; đổi thao tác đóng sang Escape và thêm kiểm `aria-expanded=false`. Không sửa sản phẩm để làm test đạt.

Harness Node ban đầu so đường dẫn Windows khác dấu slash, gây404/MIME; sửa root bằng `path.resolve`, khởi động lại rồi chạy trọn bài. Không quy lỗi harness thành lỗi runtime ứng dụng.

Review Agent không phát hiện lỗi actionable; còn giới hạn Apache/host. `.gitattributes` giữ nguyên byte vendor qua checkout để manifest không lệch do core.autocrlf.

## F11.5 — dependency mới và checklist host

Payload dự kiến chỉ thêm đúng ba file upstream trong manifest, `assets/ita/css/ita-icons.css` và template đã đổi. Không allow toàn bộ package; không đưa tgz, metadata thô, script tạm hoặc profile/browser output vào gói. `.tools/` và `.tmp/` đã ignore và phải bị loại khỏi mọi gói.

- [ ] Apache/Laragon HTTPS local, rewrite/ita_mode đúng và source trùng commit: chưa chạy.
- [ ] Host GET/HEAD CSS/WOFF2 không redirect hoặc trả HTML; `.woff2` có `font/woff2`: chưa chạy.
- [ ] CSP HTML thực có `font-src 'self'`; không header khác chặn font: chưa chạy.
- [ ] Kiểm font/glyph/Console/Network trên host: chưa chạy.
- [ ] ZIP thật đối chiếu tập file/hash/CRC với manifest độc lập: chưa chạy; chưa được giao tạo gói.

Đối với SVG file, MIME cần là `image/svg+xml` khi user duyệt riêng extension. Phương án A hiện dùng SVG inline, không tải SVG/ảnh ngoài.
