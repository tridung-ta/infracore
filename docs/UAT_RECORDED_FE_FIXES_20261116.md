# Sửa các lỗi FE ghi nhận trong demo — 16/11/2026

F18.UATFIX01 — chỉ FE, không PHP/SQL/DB/host.

1. Menu giấy phép: role mode navigation trước đây return ngay nên support vẫn thấy mục; nay ẩn với support và giữ cho Admin IT/Quản lý hệ thống đúng điều kiện module giấy phép. Capability mode tiếp tục dùng license.read. Không nới server guard; không ẩn menu thay cho auth.
2. Nhật ký: đã tái hiện trên DOM bằng before={status:1,enabled:0,permissions:[asset.read]}, after={enabled:true}: status/permissions hiện Chưa có sai nghĩa. Nay absent thành Không ghi trong sự kiện, ghi chú rằng không đồng nghĩa đã xóa; null/chuỗi rỗng giữ Chưa có, [] giữ Không có. Enabled0/1/bool thành Không/Có; nhãn quyền dịch nếu có catalog. Không rewrite audit hoặc suy đoán các trường còn thiếu là giữ nguyên.
3. Hai CSS ita-redesign-motion.css (898 bytes), ita-redesign-assets.css (3141 bytes) có trong source, được đóng gói bổ sung đúng đường dẫn. HTTP local trả200 cả hai. Chưa xác nhận host hết404; user upload và kiểm lại Network. Không xóa tham chiếu để che lỗi.

Verify: Playwright formatter/menu16 checks đạt gồm role/capability, absent/null/empty, nhãn, XSS/sensitive/prototype/malformed; Node syntax2file và git diff --check đạt. Log .tmp/uat-audit-menu-fixes-20261116.log. Không DB hoặc kiểm quyền backend độc lập; quan sát host qua ảnh user.

PDF ngân sách còn chờ BE-GATE UATPDF01 ở BE_GATE_UAT_PDF_LAYOUT_20261116.md; source shared renderer đã đọc, chưa sửa. QR/hạ tầng mạng ngoài phạm vi user đã bỏ qua. Gói FE có5runtime, manifest hash và hướng dẫn rollback; không config/dump/log/dữ liệu cá nhân.
