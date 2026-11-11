# F18.UI12 — Minh họa hệ sinh thái InfraCore chi tiết

11/11/2026, user thấy khối CSS3D chưa nổi bật/đẹp và chưa truyền đạt được web. Source nềneec91b1. Dùng skill Image Generation, built-in tool, tạo original asset mới; không stock image hoặc CLI/API fallback. Prompt và PNG gốc ở design/phase18/ecosystem/PROMPT.md và infracore-ecosystem-v2.png.

Minh họa mới gồm máy chủ, laptop, switch, màn hình/máy in/điểm truy cập và đường dữ liệu cyan trên cùng platform;3panel icon gợi hồ sơ thiết bị, bảo trì và phân quyền. Không chữ/metrics giả trong ảnh, không topology thật. Caption welcome nêu Tài sản/Bàn giao/Bảo trì/Phân quyền, đều là nghiệp vụ hiện có. Hai theme dùng cùng asset nền alpha và token hiện có; form/mobile priority/vùng minh họa riêng giữ nguyên.

Đây là ảnh render3D được nghiêng bằng CSS perspective, không phải mesh/WebGL tương tác mọi phía. Giảm tilt để không làm méo chi tiết: pitch-10→2°, yaw-20→4°, scale.92, float/gates/IO theo scene hiện có. CSS3D rack18mặt cũ vẫn giữ làm fallback, không xóa chức năng.

## Asset và tải dần

PNG RGBA1448×1086,1718674bytes, alpha extrema0/255; SHA2568935be769f63f6af1cd794c42425b8ef109efa66d0118653967b8fcc50819790. Copy nguyên byte từ output built-in vào workspace, không raster edit/convert. Derived ita-ecosystem-art.css2291640bytes, dataPNG decode trùng nguyên bản. Không để runtime phụ thuộc đường dẫn CodexHome.

Static allowlist hiện chỉ mở CSS/JS/font; dùng CSS riêng nhúng dataPNG đúng CSP hiện tại, không sửa PHP/.htaccess. JS thêm stylesheet media print rồi chuyển all khi load, mới bật ảnh và ẩn primitive; stylesheet lỗi hoặc còn chờ thì CSS3D fallback vẫn hiện. Không thêm link chặn render vào head template; asset không tải ở màn xác nhận quyền không có stage. PNG/prompt trong design không phải runtime upload.

## Kiểm chứng thật

Lệnh `.tools/pw-ui.ps1 -s=assetday11 run-code --filename=tests/<suite>.js`, actual app18773/fake transport, không DB/host:

- ita_ecosystem_art_browser.js:59kiểm đạt. Giữ stylesheet pending để kiểm CTA dùng được/fallback hiện; release thì nâng cấp; Command/Focus ×1366/768/390 ×welcome/signin, nhúng local, một request mỗi page, primitive ẩn, bounds/form không chồng; fault-injection abort stylesheet giữ fallback/CTA.12ảnh `.tmp/ecosystem-*`, đã xem Commanddesktop/Focusmobile.
- ita_login_signal_browser.js:53kiểm đạt sau await ảnh tải, fallback geometry vẫn giữ; tilt/orbit/gates/offscreen/form và bounds hai theme/ba viewport.
- ita_access_steps_preview_browser.js:76kiểm đạt/18ảnh, assigned confirmation, keyboard, ba bước và console/CSP bình thường sạch.
- PNG metadata/alpha và exact base64 roundtrip xác minh; node syntax3file/Smarty render/diff check đạt. Impeccable detector2CSS trả[]. Review độc lập không phát hiện defect, xác nhận kiểu ảnh chứ không mesh và lưu ý payload CSS2,29MB.

Chưa đo tốc độ mạng/cache/GPU trên host hoặc thiết bị vật lý. Asset lớn hơn CSS primitive nên được tải riêng sau giao diện, không tuyên bố chi phí mạng bằng0. Không PHP/SQL/schema/auth/config/dependency/deploy. Runtime7file: ita-ecosystem-art.css mới, ita-login-background.css, ita-access-layout.css, motionJS, partialSVG và2template access/login cacheecosystem2. Hoàn tác7file từ commit cha, bỏ request/include asset mới trước bỏ file; không dữ liệu. Không upload design/test/docs/ảnh QA như runtime.
