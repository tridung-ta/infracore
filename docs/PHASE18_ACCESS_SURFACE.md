# Trang chào và luồng truy cập — hợp đồng bản xem thử

## Direction contract

THESIS: Ba màn rõ ràng: giới thiệu → form đăng nhập riêng → chọn chế độ truy cập. Trang đầu chỉ có một CTA Đăng nhập; không phơi form ngay.

OWN-WORLD: Giữ hệ kính navy/cyan và Focus sáng đã chốt, Inter cục bộ, viền cyan rõ, chữ đục; ảnh 3D riêng gồm server/laptop/network switch, không số liệu hoặc topology thật.

STORY: Người dùng hiểu InfraCore quản lý tài sản và công việc IT, xác thực danh tính rồi chỉ chọn được vùng chức năng server đã cho phép.

FIRST VIEWPORT: Brand và tiến trình ở trên; giới thiệu ngắn/CTA trái, minh họa lớn phải. Login có form riêng, không lẫn selector quyền vào credentials. Màn chọn hiển thị lựa chọn khả dụng và bị khóa, có trạng thái sau chọn.

FORM: Code-led, cấu trúc ba màn do user chỉ định trong visual world hiện hữu; không concept tournament. seed: none (unavailable).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Phạm vi

Chỉ FE/MOCK trong assets/ita/mock/access-*. Không thay login runtime hoặc PHP/session/DB trước BE-GATE18. Demo không xác thực mật khẩu; không gửi/lưu/echo credentials. Tài khoản mô phỏng Admin/Quản lý/Hỗ trợ dùng để xem trạng thái; chặn card trong JS chỉ phục vụ demo, không phải bằng chứng phân quyền server.

## Hoàn tất bản xem thử — 06/11/2026

Ba màn welcome/login/roles đã có trong `assets/ita/mock/`, dùng token Command/Focus hiện hữu. Đây là phần mở rộng bằng code trong visual world đã chốt; `PRODUCT.md`, `DESIGN.md` và hệ token toàn cục được giữ nguyên. Bố cục ba màn và ảnh giới thiệu là quyết định riêng của luồng truy cập, không trở thành quy tắc cho toàn sản phẩm.

Finish review: finding ảnh nền đục của Focus chồng lên phần chữ đã được sửa bằng cách giữ ảnh trong khung riêng. Reviewer xác nhận đã giải quyết ở 1366/768/390 px; disposition **ship cho FE/MOCK**. Browser run báo 57 checks đạt, với 18 ảnh chụp trên hai mode × ba màn × ba chiều rộng. Chi tiết bằng chứng, nguồn ảnh và giới hạn ở `docs/PHASE18_ACCESS_PREVIEW_VERIFY.md`.

Chính sách chọn mode thấp hơn vẫn chờ user xác nhận. Mapping hiện có chỉ là fixture: Admin chọn cả ba, Quản lý chọn manager/support, Hỗ trợ chọn support. Chưa có phê duyệt chính sách production hoặc kết nối auth/session/server; BE-GATE18 là hồ sơ riêng.
