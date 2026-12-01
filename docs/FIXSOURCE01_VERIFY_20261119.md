# FIXSOURCE01 — 19/11/2026

User yêu cầu sửa sau khi đã nêu phạm vi PHP. Không DB/SQL/schema/config/host.

Tái hiện: itacategoryservice.class.php khai báo nhầm ItaAssetValidation, bootstrap lỗi Cannot declare class. Git HEAD còn service danh mục chuẩn; đã sao lưu nguyên trạng vào .tmp/fixsource01-backup-20261119 rồi khôi phục đúng service từ HEAD. itaassetvalidation.class.php giữ nguyên hash trước/sau; không làm mất thay đổi của user.

admin.php gọi isAdmin trước include session; UserInfo native cũng không có phương thức này. Nay khởi tạo null trước include session, chạy guard sau include, yêu cầu instance UserInfo hoạt động và isSiteAdmin hoặc isSiteFounder theo quy ước native checkPermission. Không dùng role ITA làm native admin, không thêm phương thức giả hoặc nới quyền. Route khác giữ nguyên. Native admin route có thể đã bị chuẩn hóa về login bởi aops; không mở rộng route đó trong bản sửa này.

Verify thực tế: php -l admin.php/category service đạt; nạp includes/ita_bootstrap.inc.php và kiểm hai class đạt. tests/ita_fixsource01.php17, tests/ita_phase03_unit.php39, tests/ita_phase11_category_pagination.php69 đạt, tất cả pure/scripted không DB. Guard test dùng UserInfo thật không constructor, status0/1 và type1/2/3/4/8, null/string/false, route ita; không mô phỏng toàn bộ HTTP/session native thật. Lỗi IDE nếu còn cần reindex sau sửa; chưa xác minh Intelephense UI, Apache/host, session end-to-end.

Không khôi phục/reset repo, không sửa DB hoặc file session. admin.php vốn là file native untracked trong repo, bản sửa chỉ thay guard, không stage toàn file cùng lịch sử cũ của user.
