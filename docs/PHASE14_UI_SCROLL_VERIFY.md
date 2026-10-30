# Phase14 UI — Motion cuộn native

Source/local; Apache/host/DB chưa chạy. Không GSAP/ScrollTrigger/Flip, package mới, PHP hoặc server/config.

`ita-scroll.js` quan sát hai summary lifecycle/forecast bằng IntersectionObserver; rAF gom callback, gọi `ItaMotion.play` hiện có (opacity/transform180ms). WeakSet bảo đảm một lần/node. Observer/frame ngắt khi tắt cờ, reduced-motion, tabẩn, pagehide hoặc network; nội dung mặc định không bị ẩn. Pageshow/ita:view khôi phục quan sát phần chưa phát. Forecast bỏ registration mutation cũ để không double animation. Không animate bảng/form hoặc overlay bắt pointer.

## Verify thật

Lệnh `& .tools/pw-ui.ps1 -s=ita-ui-qa run-code --filename=<test>`:

- ita_ui_scroll_browser.js:9checks đạt; IO/rAF/WAAPI thật với targetgiả, defaultvisible, once, repeatedrefresh, motionoff/reduced/re-enable/cancel và detachedDOM.
- ita_phase08_browser.js:63checks, ita_phase09_browser.js:42checks và ita_ui_swiper_browser.js:37checks đạt sau tích hợp.
- ita_phase12_motion_browser.js:21checks; ita_phase12_screens_browser.js:22checks đạt.
- node --check hai motionfile, diff-check và detector đạt.

Review Agent không phát hiện lỗi actionable trong cleanup/once hoặc thay đổi probe.

Test cũ screens chỉ thay cơ chế probe forecast: không xóa record lần vào vùng nhìn để đòi mutation replay; scrollIntoView summary rồi giữ nguyên assertion180ms/opacity/transform và tắt motion hủy hiệu ứng. Không đổi selector hoặc assertion quyền/CSRF/version/payload.

Browser dùng Smarty thật/Node sourceCSP và API mock. Không chứng minh Apache rewrite, MIME/font-src cuối hoặc DB/auth thật. F11.5 cần bao gồm newscrollJS và motionforecast/template đổi; không có dependency mới hoặc ZIPthật.
