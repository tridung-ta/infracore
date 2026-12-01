# Kiểm kê chức năng cũ

Nguồn: module hiện có; route là ứng viên theo dispatcher, chưa phải chứng minh truy cập thành công. Tất cả đang bị .legacy-hidden chặn trước bootstrap. Không xóa module hoặc template.

| Chức năng | Route/URL | File module | Template | Cách ẩn | Cách khôi phục |
| --- | --- | --- | --- | --- | --- |
| accessdenied | admin.php?op=accessdenied | modules/admin/accessdenied.module.php | coreaccessdenied.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| admin | admin.php?op=admin | modules/admin/admin.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| dashboard | admin.php?op=dashboard | modules/admin/dashboard.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| editorial | admin.php?op=editorial | modules/admin/editorial.module.php | editorial.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| index | admin.php?op=index | modules/admin/index.module.php | index.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| intpage | admin.php?op=intpage | modules/admin/intpage.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| invalidurl | admin.php?op=invalidurl | modules/admin/invalidurl.module.php | invalidurl.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| login | admin.php?op=login | modules/admin/login.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| logout | admin.php?op=logout | modules/admin/logout.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| manage | admin.php?op=manage | modules/admin/manage.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pm | admin.php?op=pm | modules/admin/pm.module.php | pm.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmallocations | admin.php?op=pmallocations | modules/admin/pmallocations.module.php | pm-allocations.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmaudit | admin.php?op=pmaudit | modules/admin/pmaudit.module.php | pm-audit.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmcosts | admin.php?op=pmcosts | modules/admin/pmcosts.module.php | pm-costs.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmimports | admin.php?op=pmimports | modules/admin/pmimports.module.php | pm-imports.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmnotifications | admin.php?op=pmnotifications | modules/admin/pmnotifications.module.php | pm-notifications.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmprojects | admin.php?op=pmprojects | modules/admin/pmprojects.module.php | pm-projects.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmreports | admin.php?op=pmreports | modules/admin/pmreports.module.php | pm-reports.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmtimesheets | admin.php?op=pmtimesheets | modules/admin/pmtimesheets.module.php | pm-timesheets.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| pmusers | admin.php?op=pmusers | modules/admin/pmusers.module.php | pm-users-v2.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| profile | admin.php?op=profile | modules/admin/profile.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| report | admin.php?op=report | modules/admin/report.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| system | admin.php?op=system | modules/admin/system.module.php | xem module/dispatcher con | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |
| updatestatistic | admin.php?op=updatestatistic | modules/admin/updatestatistic.module.php | dashboard.tpl.html | project_gate + .legacy-hidden | theo SOURCE_PREPARATION.md, sau khi kiểm DB/config |

## Nhóm ngoài admin

- index.php: public site và chế độ PM; module con ở modules/, template ở templates/.
- ajax.php, pm_ajax.php: entrypoint AJAX cũ; cần allowlist theo từng endpoint trước khi mở ITA.
- cron/pm-reminders.php và cron/editorial-*.php: giữ nguyên, không chạy trong audit.
- .htaccess/router.php: cô lập URL; không đổi hoặc bỏ cờ trước khi có BE-GATE.

Khôi phục theo docs/source-preparation/SOURCE_PREPARATION.md. Không bật cờ thử trên cấu hình nguồn cũ.