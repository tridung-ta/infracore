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

Phần trên là kết quả preview tại commit18bd74a. Sau đó user đã chọn B và duyệt BUILD BE-GATE18; mapping demo vẫn chỉ là fixture, không dùng làm nguồn phân quyền runtime.

## Hoàn tất BUILD runtime — 06/11/2026

Runtime chuyển thành Smarty server-rendered `admin/ita/access.tpl.html`, controller PHP và form POST thật; không demo selector, fake auth, sessionStorage hoặc credential trong URL. Ba màn dùng lại token/typography, nền mạch theo chuột và bộ điều khiển motion hiện hữu. Header mobile wrap, chữ thương hiệu tối thiểu11px, ảnh Command được mask hòa nền; Focus giữ ảnh trong khung riêng. Giữ nguyên PRODUCT.md/DESIGN.md vì mở rộng cùng visual world.

PNG nguyên bản chứa prompt metadata được nhúng nguyên byte vào CSS riêng `ita-access-art.css`, giữ provenance và hash PNG đã ghi ở báo cáo preview. Đây là lựa chọn static allowlist, không thay .htaccess; chỉ tải artwork ở welcome/signin. Không coi hình máy chủ là topology hoặc số liệu thật.

Disposition: ship source/test local với flag mặc định tắt; host UAT còn mở. Review độc lập không phát hiện lỗi server cần chặn BUILD; kiểm browser và ảnh hai theme/ba viewport ghi ở PHASE18_BUILD_VERIFY.md. Chính sách thật: assigned giữ quyền gốc, admin kiểm toàn catalogue thực, manager/support là giao tập quyền; không dùng demo làm authorization.

## Luồng tuần tự được duyệt sau đó — 06/11/2026

User thay chọn chế độ bằng phân quyền tự động, bấm xác nhận để vào hệ thống; yêu cầu không bỏ bước giới thiệu. Gate18 bổ sung đã duyệt và BUILD. Bản mới hiển thị3bước đánh số trên mọi viewport, welcome có các nhóm công việc, signin có giải thích quy trình, bước cuối hiển thị nhóm chức năng/phạmvi từ quyền thật. Nền mạch khôi phục rõ hơn, gradient cục bộ bảo vệ vùng đọc; giữ minh họaSVG, không quay lại ảnhbitmap tối.

Nguồn quyền và guard đều server; CTAintroPOST cóCSRF/marker, credential/pending/full sessionversion2 và confirmationassigned. Hủy/expiry quay đúng workflow, không cho modePOST cũ. UI76/18ảnh, HTTP114, unit76+82, smoke7 đạt; review độc lập sửa thiếu nhómalert-only và xác nhận4ảnh cuối không clipping/overlap. Disposition ship source/local, hostUAT mở. PRODUCT.md/DESIGN.md không thay vì giữ visualworld hiện hữu; artwork mới là SVGcode không có raster mới cần prompt. Chi tiết PHASE18_SEQUENTIAL_VERIFY.md.
