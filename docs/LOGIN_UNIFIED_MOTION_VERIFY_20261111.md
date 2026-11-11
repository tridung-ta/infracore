# F18.UI16 — Một lớp chuyển động ảnh và nền

User yêu cầu ảnh3D và nền thành một chuyển động chung. Scene được đưa vào cùng `.login-ambient-parallax` với SVGnetwork; bỏ handler dịch riêng world. Vùng placeholder giữ bố cục; scene nền được neo theo boundingbox của vùng này khi cuộn/resize/ResizeObserver. IO tắt hiển thị scene ngoài viewport; reset/gates dùng chung. Không xoay hoặc nhấp nhô ảnh; CSSfallback cũng không nhấp nhô. Các luồng tín hiệu của SVG vẫn giữ hiệu ứng nội bộ, toàn cảnh và ảnh cùng một transform theo chuột.

Kiểm local:

- `tests/ita_blend_slide_browser.js` qua Playwright CLI:50 đạt. Hai theme×1366/768/390, cùng parent và đo delta ảnh/SVG bằng nhau; neo cuộn/resize, slide/form/focus/reduced/globaloff/fixedsidebar vẫn đạt.
- `tests/ita_login_signal_browser.js`:53 đạt, nền/orbit/reduced/global/không lỗi JS; world không có pointertransform riêng.
- Node syntax controller đạt, Impeccable detector `[]`; đã nhìn ảnh Commanddesktop sau thay đổi. Không kiểm GPUthiết bị thật hoặc host/DB.

FE-only, không BE-GATE mới, không PHP/SQL/config. Gói26file cũ chưa bao gồm thay đổi. Review cuối thực hiện trong luồng chính; agentreview trước đó đã báo hết hạn mức nên chưa có reviewđộc lập mới.
