# Chẩn đoán PC mở được, điện thoại File not found — 04/11/2026

User xác nhận cùng mạng: PC thường/ẩn danh mở được login; điện thoại mở login cơ bản cũng File not found. Ảnh điện thoại là trang trắng có dòng lỗi, chưa phải lỗi hồ sơ QR. Không chạy DB/SQL/host app hoặc thay server trong lượt chẩn đoán này.

Kết quả chỉ đọc trên PC:

- File hosts Windows có dòng `103.119.84.241 infracore.dung.derasoft.com`.
- System.Net.Dns.GetHostAddresses trên PC trả IPv4 `103.119.84.241`, chịu ánh xạ hosts.
- nslookup bằng DNS mặc định8.8.8.8 trong sandbox timeout; không coi đó là DNS domain hỏng.
- nslookup ngoài sandbox với resolver1.1.1.1 trả A `103.119.84.110`.

Đã xác minh có khác biệt giữa IP gán riêng trên PC và DNS công khai. Đây là nguyên nhân khả dĩ cao cho hành vi khác nhau; chưa đo resolver thực của điện thoại và chưa xác minh IP nào hosting yêu cầu dùng. Không kết luận vhost/TLS tại hai IP đã được kiểm.

Virtual Hosts trên Android có thể dùng tạm để ánh xạ tên miền sang IP mà PC đang dùng, nhưng không chạy PHP hoặc sửa hosting. Nếu thiết bị thực là iPhone như giao diện ảnh thì app Android không áp dụng. Cách giải quyết dùng chung thiết bị là user/hosting xác nhận IP đích rồi thống nhất DNS/vhost/TLS; chưa tự đổi DNS, hosts, chứng chỉ hoặc app. Không cần sửa SQL/QR để bù cho khác biệt phân giải tên miền này.

Đã đọc đúng dòng domain trong hosts, không ghi vào C hoặc sửa cấu hình mạng. Không gửi credential hoặc thực thi request app/DB.
