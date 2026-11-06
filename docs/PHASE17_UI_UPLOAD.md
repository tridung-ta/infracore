# Gói vá giao diện — 06/11/2026

User yêu cầu bản đã sửa, không upload lại toàn bộ. Gói chỉ gồm13file runtime đã sửa/thêm trong đợt Command/Focus, không phải bộ cài hoặc toàn runtime.

- ZIP: `artifacts/ita-phase17-ui-f3fad02/infracore-ui-patch-f3fad02-13files.zip`,26.407byte.
- Source cố định: `f3fad0242446a8c0d33ed5e86eca568800e57d68`.
- Nền yêu cầu: Phase17 `ffff74fe95b1f492c3aea9c7a834c4c989ea10e1` hoặc tương đương đã có trên host.
- SHA256: `d59b32bbe6c3ae41e06f944bbcba26c32660911c6f3a9b30904ea8182bd2f608`.
- Nội dung:13runtime +UPLOAD.txt +handoff/LAYOUT_REVIEW.md +MANIFEST.json/SHA256SUMS.txt =17entry. Ba CSS mới command-glass/command-motion/layout-refine;10file ghi đè.

Đã validate ZIP theo inventory riêng ngoài ZIP: exact path/count, duplicate, CRC, size/SHA256/body readback. Kiểm độc lập13runtime khớp Gitbytes source, UTF8khôngBOM; Get-FileHash khớp archivehash.76dependency asset trực tiếp từ template không gói lại vì khớp byte bản nền. Không PHP/SQL/vendor/config/key/test/mock/log/session/dữ liệu hoặc .htaccess.

Giải nén trên máy. Backup các file host theo manifest, giữ đường dẫn. Chỉ upload **nội dung runtime/** vào root InfraCore hiện có: assets/ trước, templates/ sau. Không tạo runtime/ trên host hoặc uploadZIP/metadata/handoff/UPLOAD.txt. Không chạySQL. Ctrl+F5 và kiểm Command/Focus, nền động, dropdown, KPI, bộ lọc; mobile bảng giấy phép/mạng phải cuộn và thấy nút. Giữ cấu hình/khóa host.

Hoàn tác bằng10file cũ từ backup host, đồng bộ cả asset/template; ba CSS mới có thể để lại vì template cũ không tham chiếu. Không xóa hàng loạt hoặc thayDB. Hướng dẫn chi tiết trong UPLOAD.txt.

Kiểm chức năng/UI source local ở PHASE17_LAYOUT_REVIEW.md và UI_RETEST_20261106.md; không suy thành nghiệm thuDB/host. Agent chỉ tạoZIP local, chưa upload/deploy/push/merge. Các thay đổi DEPLOY_LOG có sẵn trước lượt này được giữ, chỉ stage hunk bàn giao mới.
