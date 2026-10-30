# Phase14 UI — Swiper, 30/10/2026

Source/local đã kiểm; **kiểm Apache: chưa chạy**. Không DB/host/gói/upload/push/merge.

## Dependency và phạm vi

Swiper11.2.10 bundle, phát hành28/06/2025, MIT đọc từ artifact thật. Chỉ hai vị trí: dải tính năng đăng nhập và modal Hướng dẫn nhanh topbar. Slide HTML/CSS/SVGinline; không tải file ảnh hoặc sửa server. Không instance/entry trên network, không bọc ECharts.

Bootstrap5.3.8 hiện có chỉ CSS nên bổ sung JS bundle cùng phiên bản làm runtime modal trong commit Swiper. Artifact chính thức/SRI đã kiểm và LICENSE MIT đã đọc; CSS/LICENSE hiện có khớp sau normalizeCRLF (bytehash gốc khác vì line endings), không sửa hai file nền. Manifest riêng `PHASE14_BOOTSTRAP_BUNDLE_MANIFEST.json` ghi ngày phát hành và hashbundle. Không nâng Bootstrap hoặc cài package/build production.

## CSP và phép biến đổi CSS

Raw CSS upstream có đúng **1 `data:`**, thuộc `@font-face` swiper-icons, `data:application/font-woff`. Browser thật vẫn báo vi phạm `font-src 'self'` dù không có class `.swiper-button-next/.swiper-button-prev`. Không sửa CSP hoặc nới test.

Giữ nguyên `swiper-bundle.min.css` upstream trong source để đối chiếu, đánh dấu `runtime:false` trong manifest. Runtime dùng `swiper-bundle.csp.min.css`, bỏ đúng một font-face không dùng và giữ mọi byte khác/licenseheader. Manifest ghi upstreamhash, derivedhash, transformation và runtimeflag; contract test tái dựng phép biến đổi. Nút dùng Bootstrap Icons với ID riêng, không class mũi tên mặc định. CSS dẫn xuất có0data URI; vendorJS upstream giữ nguyên.

## Hành vi

- Login fade/autoplay6giây; hover/focus dừng, nút dừng rõ trạng thái và không tự quên lựa chọn pause. Motionoff/reduced/tabẩn hủy instance, nội dung thành card tĩnh đọc được. Bật lại theo cờ hiện có.
- Modal khởi tạo ở shown.bs.modal, update rồi enablekeyboard; hide tắt keyboard ngay, hidden destroy. Không autoplay. Reduced/motionoff dùng speed0. Focus trap/khôi phục trigger do Bootstrap quản lý; vị trí slide được thông báo qua live region.
- Chuyển network ẩn entry/hủy guide; không thay biểu đồ hoặc control mạng.

## Verify thực

`& .tools/pw-ui.ps1 -s=ita-ui-qa run-code --filename=tests/ita_ui_swiper_browser.js`: **37checks đạt**. Có đợi slide tự chuyển thực; kiểm hover/focus/pause/reduced, loginCSRF, modal show/update/keyboard/Escape/destroy/focusreturn tại1366/768/390, không selector mũi tên mặc định, không request ảnh/WOFF và không Consoleerror/CSPwarning dưới policy source.

`php -d sys_temp_dir=D:/InfraCore/.tmp/process tests/ita_login_render.php`:14checks render/escape đạt. `tests/ita_phase03_render.php`: renderlayout/escape đạt. JSsyntax đạt; detector trên partial/CSS trả `[]`. Review độc lập và kiểm contract asset ghi trong PROGRESS.

Đã xem ảnh login1366/390 và modal390 từ `.tmp/pw-output`; chỉnh nút đóng về cuối header, kiểm lại37checks. Không đổi selector/assertion của test cũ trong commit này. Test mới giữ assertion CSP và thêm chi tiết lỗi khi thất bại.

Harness Node dùng HTML Smarty thật/CSP đọc từ `modules/admin/ita.module.php`; không thay ApacheHTTPS/rewrite/ita_mode hoặc host. MIME WOFF2 và policy phản hồi cuối nằm checklisthost; chưa chạy. Test không chứng minh auth/DB/quyền server.

## F11.5

Allowlist runtime chỉ lấy `runtime:true` từ SWIPERmanifest (JSbundle, CSSdẫn xuất, LICENSE), Bootstrapbundle đúngmanifest, adapterCSS/JS và các template liên quan. RawCSSupstream chỉ tham chiếu source, không đưa vào runtime. Không wildcardvendor, không cảtgz/demo/maps/cache/.tools/.tmp. ZIPthật chưa tạo hoặc kiểm; chưa upload/push/merge.
