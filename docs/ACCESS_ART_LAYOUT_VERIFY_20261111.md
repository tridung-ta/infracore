# F18.UI11 — Tách vùng minh họa3D khỏi form đăng nhập

11/11/2026, user phản hồi bố cục chưa logic. Source nềnc045bef. FE-only, không PHP/auth/session/SQL/config/deploy.

Đã tái hiện trên ảnh trước: rack ởgiữa2cột nền, form che một phần mô hình; trang welcome đồng thời có SVGminh họa vàrack nền. Chuyển đúng scene hiện có vào vùng riêng, không clone hoặc tạo mô hình thứhai. Welcome đặt model trong figure cột hìnhảnh, ẩn SVGcũ chỉ sau JSready; signin đặt model dưới nội dung giới thiệu, tách khỏi form bênphải. Nền mạng dịu lại, nội dung/form đứng yên. Quyền xác nhận không đặt thêm model.

Desktop/tablet cột trên thẳng hàng, mô hình không chồng form. Mobile<=700px dùng grid một cột và đưa form lên trước, phần giới thiệu/model/hướng dẫn phía dưới. Mô hình giữ kích thước có chỗ riêng, không scale nhỏ rồi lẫn vào chữ. Không sửa factual copy hoặc hành vi3bước.

Stage inert/aria-hidden; IntersectionObserver dừng float và bỏ pointertilt khi stage ngoài viewport. Motion selector được cập nhật cho scene đã chuyển khỏi root background; reduced/global/hidden/pagehide giữ gates. Nếu JS không nâng cấp stage, stage rỗng ẩn và SVGwelcome cũ còn. Không thêm thư viện.

## Kiểm local thật

Lệnh `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/<suite>.js` trên actualapplication18773/faketransport, không DB/host:

- ita_access_art_layout_browser.js:40kiểm đạt welcome/signin ×Command/Focus ×1366/768/390; một scene trong stage, không tràn document, không chồngform, welcome một minh họa chính, mobile form trước, visible/offscreen gate.12ảnh `.tmp/access-stage-*`.
- ita_login_signal_browser.js:53kiểm đạt. Điều chỉnh phép đo input vềviewport sau resize và số animation theo stage đang nhìn thấy, vì float được chủ động dừng ngoài màn hình; không bỏ kiểm input/animation/gates. Kiểm tilt chỉ chạy khi visible, góc orbit/form/pointer giữ nguyên.
- ita_access_steps_preview_browser.js:76kiểm đạt/18ảnh; thứ tự ba bước, bounds, nội dung, assigned confirmation/keyboard và console ởhai theme/ba viewport giữ đúng.
- Vòng xem ảnh đầu phát hiện rule mobile cũ display:block khiến grid-row mới không có tác dụng; đã đặt display:grid đúngscope, thêm kiểm vị trí form trước story. Không dùng overflow để giấu lỗi.
- Smarty render, node syntax3JS runtime/test và diff check đạt; Impeccable detectorCSS mới trả[]. Review độc lập không phát hiện defect chặn, đã xem desktop/tablet/mobile và xác nhận rack không bị che.

Chỉ local/giả lập, chưa kiểm DB/host hoặc GPUthiết bịthật. Runtime5file: ita-access-layout.css mới, ita-login-background-motion.css, ita-login-background.js và2template access/login cachestage1. Hoàn tác5file từcommit cha, bỏ includeCSS mới trước khi bỏ asset; không dữ liệu. Không upload test/ảnhQA/tài liệu vào runtime.
