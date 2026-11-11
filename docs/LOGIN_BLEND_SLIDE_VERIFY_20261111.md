# F18.UI15 — Hòa minh họa vào nền và chuyển Command/Focus

Theo yêu cầu user: giữ ảnh hiện có, bỏ xoay nghiêng/nhấp nhô, bỏ bóng nổi Focus, mép alpha mờ và opacity theo theme để hòa với nền. Chuột chỉ dịch nhẹ ảnh tối đa8px ngang/6px dọc; đường mạch giữ tương tác hiện có. Không thay ảnh gốc hay auth.

Đổi Command/Focus dùng slide hai hướng420ms trên nội dung sống, không snapshot mật khẩu/secret. Giữ focus/giá trị form, hủy chuyển cảnh cũ khi đổi liên tiếp. Reduced-motion/global-off/tabẩn không chạy; pagehide hủy. Theme được áp ngay, không trì hoãn thao tác. Command tối/Focus sáng giữ nguyên. CSS motion chống tràn ngang trong chuyển cảnh; kích thước kiểm sau animation hoàn tất.

## Kiểm chứng local

- `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/ita_blend_slide_browser.js`:36 đạt, hai theme×1366/768/390,6ảnh; form/focus/rapid toggle/reduced/global-off và sidebar khi cuộn.
- `tests/ita_login_signal_browser.js`:53 đạt, contract mới ảnh chỉ dịch nhẹ, không nhấp nhô; mạch/orbit/gates và console sạch.
- `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/ita_login_focus_slate_browser.js`:31 đạt, contrast body/muted/input và layout welcome/signin, workspaceFocus giữ palette. Tên suite lịch sử; contract hiện tại Focus sáng. Đợi animation xong trước đo giới hạn trang; bản kiểm ngay trong chuyển cảnh từng báo overflow của transform, đã thêm clip và kiểm trạng thái cuối.
- Đã nhìn ảnh desktop hai theme và mobileFocus: mép minh họa tan vào nền, không bóng/khung ảnh; CTA và nội dung rõ.
- `node --check` hai controller: đạt; `git diff --check` phạm vi runtime: đạt; Impeccable detect4fileCSS/JS: `[]`.

Review độc lập phát hiện transform body làm fixedsidebar sai vị trí khi cuộn: đã đổi workspace sang animate #main, giữ body/sidebar không transform. Regression pause animation tại200ms sau scroll500px xác nhận top/height sidebar giữ nguyên. Cachekey CSS/JS đã tăng. Reviewer không tiếp tục được do hết hạn mức; sửa cuối được kiểm bằng regression local, chưa có lượt review độc lập lại.

Không sửa PHP/SQL/config; không BE-GATE mới. Fixture local không DB/host. Chưa đo GPU thiết bị thật hoặc nghiệm thu hosting. Gói26file đã gửi trước đó chưa chứa thay đổi này. Tài liệu PRODUCT.md là schema Impeccable cũ; không tự mở rộng nhiệm vụ sửa metadata.
