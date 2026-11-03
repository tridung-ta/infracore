# Phase 15 A — bàn giao source/local, 03/11/2026

Cập nhật mới nhất: Focus đã đổi thành **Galaxy sáng**, user cho phép nền động nhẹ; Command giữ nguyên, chỉ một nút Command/Focus. Reduced/globaloff/hidden/network tắt nền động. Xem PHASE15_FOCUS_GALAXY_VERIFY.md; các số liệu source/hash hiện hành ở inventory, các commit/bản so sánh cũ bên dưới là lịch sử.

**A đã là giao diện chính theo chốt mới ngày03/11/2026, chỉ giữ Command/Focus; không còn hai nút A/kính mờ. Chưa nghiệm thu Apache/DB/host hoặc triển khai production.** Source ban đầu `df2442a9c9ba745296d4af2fca7c562a3ba91eec` đã được cập nhật theo quyết định này; source hiện hành xem PHASE15_RUNTIME_INVENTORY.json. Nhánh `feature/ita-redesign`, baseline `backup/pre-phase15-20261102`.

## Xem ngay trên máy này

- Shell RAM mock: http://127.0.0.1:18767/#overview
- Login Smarty có guard không gửi tài khoản: http://127.0.0.1:18768/assets/ita/mock/login-preview.html

A tự áp dụng khi mở trang. Chỉ dùng nút **Command/Focus** hiện có: Command navy/kính/chuyển động, Focus sáng/giảm chuyển động. Mobile mở menu để thấy nút này. Bản local có nhãn MOCK, chỉ dữ liệu giả; không nhập credential thật. Hai server loopback đã để chạy cho user xem, browser QA đóng khi bàn giao. Sau reboot cần chạy lại helper local ignored, không phải dùng server này cho production.

## Commit theo màn

| Phần | Commit | Kiểm trong phạm vi fixture |
|---|---|---|
| Khung/token/controls |4e32304|theme19, motion cũ23|
| Đăng nhập |b513c55|Swiper/login/guide37|
| Chuyển view |12cc884|native/fallback; bản cuối transition8|
| Dashboard |23f4c2e|9 +bảng44|
| Tài sản |85408b9|30 +Tom Select22|
| Ticket |50c425a|70 +thống kê49|
| Import/Export |12c581e|38|
| Phân bổ |682331b|35|
| Giấy phép |7fa87f3|32|
| Vòng đời |f9625fb|63 +nhóm30|
| Dự báo |10e8939|42 +hàng24|
| Tài khoản/quyền |30d2dc6|quyền15/create28/profile21/filter12|
| Nhật ký |c3d2d3c|formatter8 +responsive14|
| Cảnh báo |53d16f8|17|
| Báo cáo |b04cfc4|15|
| Khung mạng |229ac6c|live35 +2D12 +3D23|
| Hướng dẫn nhanh |e5acfb2|37 chạy lại sau CSS guide|
| Trang lỗi |5e2bb9f|41|
| Tổng kiểm/hardening |df2442a|matrix98 +confirm12 +theme19 +motion cũ23 +transition8|

Không cộng các số thành một số “test duy nhất”: có assertion được chạy lại qua nhiều suite. Lệnh/log/selector ledger/lỗi đầu và kết quả cuối ở PHASE15_BUILD_VERIFY.md. 78 ảnh matrix và9ảnh xác nhận nằm `.tmp/phase15-build/final`; ảnh login/guide/editor/error nằm thư mục cha. Detector cuối8CSS trả []; contrast16cặp tối thiểu5.255; CPU4× một lượt523ms, không đại diện GPU yếu.

## Giới hạn và bước nghiệm thu tiếp

Chưa Firefox/Safari/screen reader/forced-colors, GPU yếu, background tab thật trên mọi browser; chưa Apache phục vụ tài nguyên Phase15 mới, DB/session/role/CSRF/version thật hoặc host. Không đổi PHP/SQL/API/server/.htaccess. Print/PDF không đổi. Các bài fixture không thay kiểm backend/UAT.

Rủi ro hiện hữu được phát hiện: cảnh báo thao tác tài khoản uncertain giữ trong Set ở document hiện tại, hard reload làm mất. Test mới kiểm rời/quay lại view và giữ assertion khóa gửi lại, không coi hard reload đạt. Summary ngân sách lớn có thể xuống dòng; giá trị đầy đủ giữ ở bảng. Cần user review mức độ đọc với dữ liệu thật.

## F11.5 — chưa đóng gói

`PHASE15_RUNTIME_INVENTORY.json` hiện liệt kê chính xác **16 đường dẫn DELTA** tại source `39eb625` so với baseline, với size/SHA-256 working tree và Git blob. Sau khi bỏ hai nút phụ, sidebar trở lại đúng baseline nên không còn trong delta (trước đó17file). Git autocrlf có thể làm byte khác; khi được giao đóng gói phải chọn source cố định và hash đúng byte đưa vào gói. Manifest này không chứa secret/config và **không phải manifest toàn runtime hoặc file upload**.

Khi user giao nhiệm vụ release riêng: cập nhật allowlist/manifest F11.5 theo16path hiện hành và toàn bộ dependency runtime đã review; dựng gói CỘNG DỒN từ commit release cuối, kiểm ZIP đọc lại/exact files/CRC/hash/path, không dùng delta để upload. Builder/allowlist thực thi chưa thay đổi hoặc chạy trong nhiệm vụ BUILD. Không thêm `vendor/**` hay `design/**` vào allowlist.

Không mang tests/design/docs/PRODUCT/DESIGN/.tmp/.tools/cache/log/mock/private/config vào runtime; giữ dependency pinned hiện có. Kiểm CSS/JS mới trên Apache, WOFF2/CSP và `.htaccess` theo checklist trước triển khai khi được giao. Chưa ZIP/upload/push/merge/deploy.

Hoàn tác source khi cần dùng commit/tag đã kiểm, không còn nút tắt A trong sản phẩm. Tag baseline chỉ bảo toàn source tracked, không khôi phục untracked/config/uploads/DB. Không reset working tree hoặc dùng tag như bản backup toàn bộ hệ thống.
