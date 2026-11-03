# InfraCore — ngữ cảnh sản phẩm cho lớp giao diện

Nguồn: docs/PROJECT_BRIEF.md, source ITA và quyết định user đến03/11/2026. Tài liệu này không mở rộng quyền BE/deploy.

InfraCore phục vụ đội IT quản lý hồ sơ thiết bị, bàn giao/thu hồi, phần mềm/giấy phép, bảo trì/ticket, vòng đời, dự báo và báo cáo. Tác vụ chính là tìm đúng thiết bị trong phạm vi rồi xử lý công việc có xác nhận và lịch sử. Người dùng gồm Admin IT, Quản lý hệ thống và Hỗ trợ kỹ thuật; capability và phạm vi server quyết định quyền thực tế.

Chế độ thiết kế: **Operate**. Dữ liệu, thông báo kết quả, trạng thái đang xử lý và đường quay lại quan trọng hơn trang trí. Tiếng Việt là ngôn ngữ chính, VND và ngày/giờ Việt Nam theo contract hiện có. Không thêm claim giám sát mạng tự động, dữ liệu realtime hay chức năng chưa có.

Stack đã chốt: Smarty4.5.5, Bootstrap5.3.8, JavaScript thuần, dependency cục bộ; production không Node build/jQuery/GSAP. Tom Select và Swiper giữ phạm vi đã duyệt. Theme A là giao diện chính, chỉ giữ Command/Focus; không thay auth, API, SQL, version, CSRF, payload hay quyền server.

Các mock/preview chỉ minh họa bằng dữ liệu giả, phải có nhãn rõ và ngoài gói runtime. Kết quả browser mock không chứng minh DB/host; hồ sơ kiểm thật và giới hạn ở docs/PHASE15_BUILD_VERIFY.md.
