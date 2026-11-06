# Phase 18 — BUILD luồng truy cập

Ngày 06/11/2026. BE-GATE #18 đã duyệt B, source/test local, không DB/deploy.

## Kết quả

- Trang chào chỉ có một CTA đăng nhập, giới thiệu và ảnh InfraCore nguyên bản. Form là trang riêng; màn chọn được render tại server sau xác thực.
- Pending server session 5 phút, chưa có full identity; rotate ID/CSRF cả khi xác thực và chọn. Lựa chọn được dựng lại từ quyền hiện tại, kiểm CSRF/allowlist/revision/scope/fingerprint. Hủy xóa phiên chờ.
- Assigned giữ đúng quyền đã cấp; Admin chỉ mở khi có đầy đủ quyền thực. Manager/support lấy giao với preset; không cập nhật role/permission DB. Tài khoản có quyền tùy chỉnh không fallback theo nhãn Admin.
- Limited contexts dùng capability guards ngay cả trong compatibility mode. Giữ role gốc làm metadata đối chiếu revision; không dùng role gốc để bypass. Refresh khi xuất file và recheck trước ghi áp lại mask.
- Assigned/Admin trong compatibility mode giữ writer cũ; không ép chuyển sang bảng quyền chức năng. Không migration, SQL mới, config hoặc .htaccess thay đổi.
- Cờ ITA_ACCESS_ENTRY_ENABLED mặc định tắt. Bật hoặc tắt rollout làm phiên không phù hợp phải đăng nhập lại; không trả toàn quyền cho phiên giới hạn khi tắt cờ.

## Kiểm chứng đã chạy

PHP: `D:/laragon/bin/php/php-8.3.36-Win32-vs16-x64/php.exe`.

| Loại | Lệnh / suite | Kết quả thật |
|---|---|---|
| Syntax | php -l 21 file PHP mới/sửa | 21 đạt |
| Policy/session/DAO fake transport | php tests/ita_access_context.php; thêm --caps | 65 + 68 đạt |
| Auth regression | php tests/ita_s26_auth.php | 756 đạt, verifier/limiter/native write contracts |
| Auth/session regression | php tests/ita_preupload_auth.php | 29 đạt |
| Pure routing | php tests/ita_write_routes.php | 16 đạt; context allowlist thêm trong suite mới |
| Import actual XLSX + scripted adapter | php -d sys_temp_dir=%TEMP% tests/ita_phase04_unit.php | 88 đạt |
| Assignment / crypto / ticket / lifecycle / forecast / dashboard | ita_phase05_unit, ita_phase06_crypto, ita_phase07_unit, ita_phase08_unit, ita_phase09_unit, ita_phase10_unit | 203 / 32 / 237 / 72 / 134 / 52 đạt |
| HTTP browser | .tools/pw-ui.ps1 -s=accessbuild run-code --filename=tests/ita_access_build_browser.js | 90 đạt, 18 ảnh Command/Focus × 3 màn × 1366/768/390 |
| JS | node --check asset controller và browser suite | đạt |

HTTP fixture chạy loopback 18773 bằng `tests/ita_access_http_fixture.php`: dùng application/auth/session/DAO thật nhưng thay transport SQL bằng fixture, không đọc config DB và không gọi mysqli. Fixture có guard cli-server + loopback + biến bật riêng; không đưa tests lên host. Cookie/session thật trong local browser không biến đây thành DB integration hoặc UAT production.

Đã thử credentials sai/empty, không echo password, username HTML escaped, pending direct API, CSRF sai, context lạ, giả Admin, replay token, đổi mode khi không pending, khóa/thu hồi revision/đổi scope giữa bước, expiry, audit failure không tạo full session, cancel, rollback, custom capability, QR return và label shell. Console chỉ có hai HTTP401 chủ động từ hai lần thử mật khẩu sai; không lỗi JS ngoài dự kiến.

Ảnh và log ở `.tmp/access-build/`; đã xem ảnh đại diện desktop/tablet/mobile, điều chỉnh header mobile, hòa mép ảnh Command, giữ tỷ lệ ảnh và nền mạch tương tác. Detector: đã sửa nhãn dưới 11px và tracking; còn cảnh báo Inter là font phổ biến, giữ theo hệ thiết kế dự án, không đổi font ngoài phạm vi. Reviewer độc lập không thấy lỗi server cần chặn BUILD; giới hạn DB/host vẫn mở.

Review cuối phát hiện P2: full session sai store làm current() trả null nhưng giữ identity, dẫn đến signin redirect lặp. Đã tái hiện bằng PHP không DB, sửa clearAccess ở nhánh identity/store mismatch; thêm unit cho store/id sai và browser caps on/off cho phiên lệch store quay về form có CSRF mới. Sáu ảnh được reviewer xem độc lập, không lỗi clipping/overlap cần chặn.

URL fixture local: `http://127.0.0.1:18773/admin.php?op=ita&act=login`. Tài khoản fixture `admin`, `manager`, `support`; mật khẩu giả `QA-only-phase18` chỉ cho fixture này, không dùng trên host hoặc với tài khoản thật.

## Lượt kiểm không đạt và giới hạn

- Lần đầu session unit dùng temp mặc định PHP ngoài vùng ghi nên bị Permission denied; fixture CLI chuyển sang thư mục riêng trong `.tmp/`, sau đó đạt. Không đổi session path production.
- Lần đầu import ép temp vào webroot nên guard staging từ chối đúng; chạy lại với temp ngoài webroot đúng contract đạt 88. Không nới guard.
- `ita_phase01_routing.php` cũ không chạy hết: server 18769 chưa mở; đồng thời còn assertion mock JSON200 trái policy hiện tại chặn mock404. Không ghi PASS hoặc sửa runtime để chiều test cũ. Routing mới được kiểm bằng pure cases; Apache/entrypoint host chưa kiểm.
- Chưa chạy MySQL/DB integration, Apache rewrite, HTTPS cookie host, dữ liệu/quyền thực, điện thoại hoặc host UAT. Không tuyên bố nghiệm thu các phase DB trước.

Nguồn hình và prompt: `PHASE18_ACCESS_SURFACE.md`, PNG gốc trong mock đã có metadata. Runtime nhúng nguyên PNG vào CSS riêng `ita-access-art.css` để dùng static allowlist hiện hữu, không cần đổi .htaccess; payload CSS khoảng 2,4MB trước nén, được cache riêng, không tải ở màn chọn.
