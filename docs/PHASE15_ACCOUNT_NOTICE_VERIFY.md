# Nhật ký và phản hồi tài khoản — 03/11/2026

Nhật ký: tách audit-people-help và nút tải thêm khỏi cột Người thực hiện, đưa vào hàng phụ đầy đủ chiều ngang. Giữ ID/JS phân trang, giữ lỗi tải danh sách người dùng. Không đổi dữ liệu/query.

Tài khoản: lỗi adminStatus được focus/scroll vào vùng nhìn; lỗi giữ role alert/assertive. Thành công có nút đóng, không tự biến mất sau4giây. Error/success có viền semantic2px và padding20px; không thay cờ uncertain, khóa gửi lại, quyền/CSRF/version/payload. Cờ autoDismiss trước đó đã unhide node; vấn đề không kết luận do node bị hidden vĩnh viễn.

Lệnh thực: `.tools/pw-ui.ps1 -s=feedback run-code --filename=tests/ita_redesign_user_profile_browser.js`:21 kiểm đạt; `tests/ita_redesign_admin_audit_browser.js`:14 đạt; `tests/ita_account_notice_browser.js`:12 đạt. Log `.tmp/feedback-profile.log`, `.tmp/feedback-audit.log`, `.tmp/account-notice.log`. Test mới kiểm revoke thành công giữ quá4giây/đóng, mất mạng hiện trong viewport, chỉ1POST và chặn gửi lại, nhật ký1366/768/390 không overflow; screenshot `.tmp/audit-notice-*.png`. Test mới ban đầu chuyển hash quá nhanh khiến assertion chạy trước render; đã chờ lifecycle assets/users, không nới assertion.

Fixture RAM local, không DB/host/Apache. Bài cũ không sửa selector/assertion. Cache key layout pages/admin mới. Chưa đóng gói bản sửa này. Không PHP/SQL/API/server thay đổi. Luồng asset/ticket/import khác chưa được gọi là đã kiểm toàn ứng dụng trong lượt này.
