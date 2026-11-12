# F18.UI37 — Thông báo giữa thanh có khung nổi

Theo phản hồi user: thay chữ thường bằng khung12px, text-align center, nền semantic accent/success/danger-soft và viền rõ. Chữ dùng ita-text để giữ tương phản, shadow mềm có offset. Desktop nằm trong vùng giữa breadcrumb/actions; mobile hàng thông báo riêng. Không đổi sticky/history/nguồn tin hay menu.

Reveal280ms scale.97→1 và opacity.35→1 trên notice, hủy khi tin mới/reduced/hidden/pagehide, global-off không tạo animation. Không cản input, không đổi layout.

Verify: tests/ita_topbar_feedback_browser.js qua Playwright assetday12 localRAM:65 đạt, gồm sticky2theme3width, bounds, text center/border, reveal280ms, reducedcancel, textcontrast>=4.5 ở trạng thái CSS đích (không đo transientalpha), longmobile và các contract feedbackUI36. Node syntax đạt, xem ảnh desktop/mobile. Không host/DB; login marker chỉ presentation fixture. Gói upload trước chưa chứa UI36/UI37.
