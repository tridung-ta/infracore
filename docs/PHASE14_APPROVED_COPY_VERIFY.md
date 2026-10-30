# Phase 14 — Áp dụng chữ user đã duyệt, 30/10/2026

Trạng thái: source/local đã kiểm; **Apache/DB/host chưa chạy**. Không đóng gói/upload/push/merge/deploy.

## Phạm vi commit chữ

Áp dụng đúng8đoạn user duyệt trong3template: login heading và Focus; L1-D, L3-T, L3-D; G1-D2, G2-D1, G3-D1. L2-D và mọi chữ khác giữ nguyên. H2 giữ thẻ br hiện có, bỏ dấu phẩy và thay chữ; text chuẩn hóa là “Từ từng thiết bị đến cả hệ thống.”

So sánh parser trước/sau: cùng chuỗi tag/thuộc tính và biểu thức Smarty ở cả3template. Không sửa appJS, CSS, form/CSRF, markup hoặc aria. Cache key chưa đổi trong commit này; thực hiện bằng commit riêng tiếp theo.

## Kiểm thực

| Lệnh | Kết quả | Giới hạn |
|---|---|---|
|`python -B -X utf8 .tmp/apply-approved-copy.py`|8thay chữ,3cấu trúc/thuộc tính/Smarty giữ nguyên|Helper local, không đổi cấu trúc để đạt test |
|`php -d sys_temp_dir=D:/InfraCore/.tmp/process .tmp/render-ui.php`|Render Smarty thật login/layout đạt|Dữ liệu giả, không HTTP/PHP bootstrap hoặc DB |
|`php -d sys_temp_dir=D:/InfraCore/.tmp/process tests/ita_login_render.php`|14checks render/escape đạt|PHP CLI hiện có, không chứng minh PHP Apache |
|`php -d sys_temp_dir=D:/InfraCore/.tmp/process tests/ita_phase03_render.php`|Layout render/escape đạt|Không DB |
|`& .tools/pw-ui.ps1 -s=ita-copy run-code --filename=tests/ita_phase14_approved_copy_browser.js`|22checks đạt|Đúng chữ/L2giữ nguyên, accessible names thực, modal/focus |
|Cùng lệnh, `tests/ita_ui_swiper_browser.js`|37checks đạt|Autoplay thực, pause/reduced/modal/keyboard/CSP source/bounds |
|Cùng lệnh, `tests/ita_phase12_login_motion_browser.js`|9checks đạt|Login motion/password/no authentication request |
|Cùng lệnh, `tests/ita_theme_login_browser.js`|42checks đạt|Command/Focus1366/768/390, giữ input, password toggle, reduced-motion |
|`node --check tests/ita_phase14_approved_copy_browser.js`|Đạt|Chỉ test mới |
|`git diff --check` trên file liên quan|Đạt|Không stage thay đổi không liên quan |

Log browser: `.tmp/phase14-approved-copy/<tên test>.out.log`, UTF-8 không BOM. Helper18766/18768 chỉ Node loopback, HTML từ Smarty vừa render, không dùng preview login cũ. URL mock login thêm bridge JS ngoài template, chặn submit trước listener thật; test không gửi tài khoản tới PHP/DB. Preview Node không thay Apache/ita_mode.

Không đổi selector/assertion của test cũ. Test mới dùng accessible role/name thực: Swiper a11y gán “Trang trước”/“Trang tiếp theo”; nút pause đổi “Dừng trình chiếu”/“Tiếp tục trình chiếu”; giữ tên login/password/theme/modal/close và khôi phục focus. Không đổi source aria để làm test đạt.

Detector trên3template báo3warning phong cách về cặp màu token có sẵn (hai mục gray-on-color) và Inter. Không có thay đổi màu/font/CSS ở commit này; giữ nguyên theo phạm vi chỉ chữ và hệ thiết kế đã duyệt. Không ghi detector PASS. Review Agent không phát hiện lỗi actionable về chữ/cấu trúc hoặc assertion bảo mật.

## Hồ sơ và giới hạn

PHASE14_GUIDE_TEXT đồng bộ chữ đã duyệt, vẫn đánh dấu câu nghiệp vụ chưa nghiệm thu DB/host. Chữ được duyệt không thay thế kiểm scope/dữ liệu thật. Inventory33file sourcef4a49aa vẫn là delta lịch sử chỉ tham chiếu, không bao gồm hash mới của3template; khi được giao đóng gói phải chốt commit cuối và dựng gói cộng dồn/manifest toàn runtime.
