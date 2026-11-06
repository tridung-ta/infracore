# Bản vá Phase18 — ba bước tuần tự, 8 file runtime

Áp dụng lên gói Phase18 source380cd71 (bản30file) hoặc tương đương đã có trên host. Có thể đã cài bfaed90 layout2file; bản này chứa đầy đủ CSS/template mới nên không cần cài bfaed90 riêng. Không phải gói cài toàn bộ hệ thống.

Gói: `artifacts/ita-phase18-sequential/infracore-phase18-sequential-8files.zip`. Source cố định, inventory, SHA256 từng file và baseline trong MANIFEST.json; hashZIP và kết quả đọc lại ở VERIFY.json cạnh gói. Không có SQL/config/session/log/mock/test/vendor trong runtime.

| Runtime | Mục đích |
|---|---|
| assets/ita/css/ita-access-entry.css | Ba bước, nền rõ và bố cục nội dung |
| templates/admin/ita/access.tpl.html | IntroPOST, form riêng, xác nhận quyền tự động |
| classes/security/itasession.class.php | Markerintro/pending/fullversion2, rotation/expiry |
| classes/security/itaaccesscontext.class.php | Tóm tắt quyền/phạmvi thực và functional grant check |
| classes/services/itaapplication.class.php | Dispatch, guard thứ tự, assigned-only confirmation |
| classes/services/itaauthservice.class.php | Vô hiệu phiên flow/mode cũ, giữ revalidation |
| includes/ita_mode.inc.php | Allowlist POSTaccess-intro |
| modules/admin/ita.module.php | HTMLerror boundary cho actionintro |

Backup đúng8file trùng manifest ra ngoài webroot. Trong cửa sổ bảo trì, upload **nội dung runtime/** vào root có sẵn, giữ đường dẫn; assets/templates/classes trước, includes/modules sau. Không tạo thư mục runtime trên host; không upload ZIP, manifest hoặc giấy tờ bàn giao. Nếu cần tạm tắt cờ trong lúc upload, bật lại ITA_ACCESS_ENTRY_ENABLED=true sau khi đủ file; cấu hình riêng không nằm trong gói. Ctrl+F5 hoặc cửa sổ riêng tư; nếu PHP OPcache chưa nhận file mới, dùng cơ chế làm mới cache của hosting đã xác minh, không tạo endpoint opcache_reset public.

User tự FileZilla/UAT theo HOST_UAT.md trong ZIP hoặc PHASE18_SEQUENTIAL_HOST_UAT.md. Không cần chạy phpMyAdmin. Mọi phiên chọn chế độ cũ phải đăng nhập lại. Rollback tắt cờ, vô hiệu toàn bộ session mới trước restore PHPcũ và khôi phục đồng bộ backup; không SQLrollback.

| Yêu cầu | Chức năng | Source |
|---|---|---|
| Bắt đầu giới thiệu rồi mới đăng nhập | F18.5 | Commit chứa tài liệu này |
| Không bỏ bước bằng URL/POST | F18.5 | Commit chứa tài liệu này |
| Tự xác định quyền, chỉ xác nhận | F18.6 | Commit chứa tài liệu này |
| Ba bước rõ, nền chuyển động và nội dung đầy hơn | F18.UI3 | Commit chứa tài liệu này |

Source/local đã verify; DB/Apache/HTTPS/host UAT chưa chạy. Không thay mức nghiệm thu10yêu cầu toàn dự án hoặc các phaseDBtrước. Agent không upload/deploy/push.
