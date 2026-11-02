# HOST ONLY — H2: chỉ chọn khối thực sự thiếu, CHƯA CHỐT

Chưa có kết quả H1 nên không thể chọn sẵn phần thiếu. Các file H2-005/006/007 là thư viện CREATE TABLE để review, **không phải gói cần import tất cả**. Không tự động bỏ qua lỗi hoặc ALTER schema. Agent không kết nối/đọc DB host.

## A — trước, chỉ đọc

Chạy H1; đối chiếu bảng/cột/index/FK/CHECK với source-manifest.json và DDL gốc. 005 có3 bảng roles/scopes/login_limits; 006 network_links; 007 user_permissions. Tất cả chỉ CREATE bảng mới, không thêm cột dc_users. Mỗi file H2 cụ thể có SELECT kiểm bảng/dependency riêng, phải chạy lại ngay trước B.

## B — chọn lệnh

Chỉ khi H1 chứng minh **một bảng không tồn tại**, dependency đúng, backup H0 đủ và user sẵn sàng deploy: mở đúng file H2 của bảng đó. A phải trả table_da_co=0 mới copy CREATE ở B. Nếu bảng đã có (kể cả khác định nghĩa), dừng gửi metadata để soạn riêng, không CREATE/ALTER tự đoán. Không đụng001–004, cột legacy, dữ liệu/quyền/backfill trong H2 này.

## C — sau mỗi CREATE

Chạy SELECT phần C của file đó, đối chiếu cột/engine/index/FK/CHECK; chốt kết quả trước khi mở file tiếp. DDL lỗi: dừng, không chạy lại hoặc thêm IF NOT EXISTS. Chưa có H1 thì mọi H2 vẫn là CHƯA CHỌN/CHƯA CHẠY.

## D — gửi lại
Gửi H2: mã file đã chọn, pre-count0, DDL status/errno, metadata C đã lọc; không rows/credential. Nếu H1 cho thấy đủ005–007 thì không chạy H2 nào. Tạo bảng007 rỗng không tự bật capabilities/seed/backfill.
