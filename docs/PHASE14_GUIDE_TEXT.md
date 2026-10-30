# Phase 14 — Bản chữ giới thiệu và Hướng dẫn nhanh đã duyệt

Ngày: 30/10/2026. **User đã duyệt chữ ngày30/10/2026; đã áp dụng đúng8 đoạn trong3template, không đổi cấu trúc/thuộc tính/logic.** Mốc source trước sửa chữ: `f4a49aa6b4fc24291116e1b21f21f417747ab643`; xem PHASE14_APPROVED_COPY_VERIFY cho kiểm thực và commit cập nhật.

Quy ước:

- **[UI LOCAL]**: chữ, điều khiển hoặc trình bày đã có trong source/local; không phải cam kết dữ liệu thật.
- **[DB/HOST CHƯA NGHIỆM THU]**: câu nói tới nghiệp vụ, dữ liệu, lịch sử hoặc phạm vi quyền. Có implementation trong source và kiểm local/mock liên quan, nhưng Phase 14 chưa nghiệm thu Apache/DB/host. Nhãn này áp dụng cả tiêu đề mang nghĩa nghiệp vụ.
- **[HƯỚNG DẪN THAO TÁC]**: chỉ dẫn theo UI đang có; thành công của thao tác ghi vẫn cần kiểm server/DB.

Các câu dưới đây là chữ đã được user duyệt và áp dụng; `&amp;` trong HTML được chép thành `&` như người dùng đọc. Đối chiếu PROGRESS theo các mục Phase14 UI Libraries và hồ sơ verify mới, đồng thời giữ giới hạn UAT DB ở các phase nghiệp vụ. Các bảng kế hoạch/lịch sử cũ không được dùng để suy rằng mọi nghiệp vụ đã nghiệm thu.

## 1. Dải tính năng trang đăng nhập

Nguồn: `templates/admin/ita/partials/login-features.tpl.html`, include từ `login.tpl.html`.

| Mã | Loại | Nguyên văn đang có | Đối chiếu source và PROGRESS | Nhãn |
|---|---|---|---|---|
| L1-T | Tiêu đề slide 1 | Hồ sơ tài sản tập trung | `ita-assets.js`, `itaassetobjects.class.php`; F3.1/F3.6 có danh sách, chi tiết/lịch sử; PROGRESS còn giới hạn UAT DB | **DB/HOST CHƯA NGHIỆM THU** |
| L1-D | Mô tả slide 1 | Tra cứu thông tin, trạng thái và lịch sử thiết bị theo quyền được cấp. | `ita-shell.js`, `ita-assets.js`; `classes/dao/itaassetobjects.class.php`, `itaassetservice.class.php`; tìm/lọc và lịch sử có source, không chỉ là hiệu ứng. Nhóm Tom pilot kiểm asset30 bằng API mock; không chứng minh scope/SQL thật | **DB/HOST CHƯA NGHIỆM THU** |
| L2-T | Tiêu đề slide 2 | Bàn giao có lịch sử | `ita-assignments-live.js`, `itaassignmentobjects.class.php`, `itaassignmentservice.class.php`; tương ứng F5.1–F5.3 | **DB/HOST CHƯA NGHIỆM THU** |
| L2-D | Mô tả slide 2 | Theo dõi người nhận, xác nhận và thu hồi; giữ lại từng lượt bàn giao để đối chiếu. | Service có assign/acknowledge/thu hồi và DAO lịch sử; F5.1/F5.2/F5.3/F5.5. Handover35/PDF transport18 là API mock, chưa xác nhận lưu bền hoặc lịch sử thật trên DB/host | **DB/HOST CHƯA NGHIỆM THU** |
| L3-T | Tiêu đề slide 3 | Theo dõi công việc vận hành | Câu khái quát cho ticket/cảnh báo/dự báo, không có quét mạng tự động hoặc tác vụ tự xử lý được cam kết | **DB/HOST CHƯA NGHIỆM THU** |
| L3-D | Mô tả slide 3 | Theo dõi bảo trì, cảnh báo và dự báo ngân sách từ dữ liệu bạn được phép xem. | `ita-tickets.js`, `ita-dashboard.js`, `ita-forecast.js`; `itaticketservice.class.php`, `itadashboardobjects.class.php`, `itaforecastservice.class.php`. Ticket70/lifecycle63/forecast42/dashboard9 là các kiểm local/mock; PROGRESS chưa nghiệm thu toàn DB/host | **DB/HOST CHƯA NGHIỆM THU** |

## 2. Modal Hướng dẫn nhanh

Nguồn: `templates/admin/ita/partials/quick-guide.tpl.html`; mở từ `partials/topbar.tpl.html`.

| Mã | Loại | Nguyên văn đang có | Đối chiếu source và PROGRESS | Nhãn |
|---|---|---|---|---|
| G0 | Tiêu đề modal | Hướng dẫn nhanh | Có modal và nút topbar; Swiper37 kiểm mở/đóng, keyboard, focus tại 1366/768/390 | UI LOCAL |
| G1-T | Tiêu đề slide 1 | Tìm và mở hồ sơ | Trang Tài sản CNTT có tìm kiếm và nút mở chi tiết | HƯỚNG DẪN THAO TÁC; DB/HOST chưa nghiệm thu |
| G1-D1 | Câu 1 | Vào Tài sản CNTT, tìm theo mã hoặc tên rồi mở chi tiết. | Tên menu từ sidebar; `ita-shell.js` tìm tài sản, `ita-assets.js` mở hồ sơ; F3.1/F3.6/F3.7, asset30 API mock | HƯỚNG DẪN THAO TÁC; DB/HOST chưa nghiệm thu |
| G1-D2 | Câu 2 | Tùy quyền, danh sách chỉ hiển thị thiết bị thuộc bộ phận bạn phụ trách. | List/filter và service có cơ chế scope; kiểm quyền UI/mock được giữ. **Đây là câu khẳng định bảo mật**, cần kiểm URL/query và dữ liệu chéo bộ phận trên HTTP/DB thật; không đủ bằng chứng từ Tom Select hoặc 12 kiểm lọc tài khoản RAM | **DB/HOST CHƯA NGHIỆM THU** |
| G2-T | Tiêu đề slide 2 | Bàn giao và thu hồi | Có hai luồng trong `ita-assignments-live.js`; service kiểm capability và bộ phận | HƯỚNG DẪN THAO TÁC; DB/HOST chưa nghiệm thu |
| G2-D1 | Câu 1 | Nếu được cấp quyền, chọn thiết bị trong Phân bổ & thu hồi, mở hồ sơ rồi chọn người hoặc bộ phận nhận. | Tên menu đúng sidebar; control `handover-asset`, `handover-target-type`, `handover-target`. User/bộ phận nhận tùy quyền và dữ liệu server trả; không phải mọi vai trò đều được giao thiết bị | HƯỚNG DẪN THAO TÁC; **DB/HOST CHƯA NGHIỆM THU** |
| G2-D2 | Câu 2 | Kiểm thông tin trước khi xác nhận. | Lời nhắc cho người dùng; không khẳng định mọi thao tác có một dialog xác nhận riêng. Bàn giao gửi bằng nút thao tác sau validation | HƯỚNG DẪN THAO TÁC |
| G3-T | Tiêu đề slide 3 | Theo dõi bảo trì | Có danh sách/tìm thiết bị/mở phiếu trong trang Bảo trì & hỗ trợ | HƯỚNG DẪN THAO TÁC; DB/HOST chưa nghiệm thu |
| G3-D1 | Câu 1 | Mở Bảo trì & hỗ trợ để tìm thiết bị, xem phiếu và xử lý theo quyền được cấp. | `ita-tickets.js` giữ bộ chọn thiết bị tìm phía server; service/guard kiểm quyền khi ghi. Ticket70 mock kiểm nhiều vai trò, version/payload; chưa nghiệm thu HTTP/DB thật | **DB/HOST CHƯA NGHIỆM THU** |
| G3-D2 | Câu 2 | Kiểm thông báo kết quả trước khi thao tác tiếp. | Source có phản hồi lưu/đọc lại/lỗi và khóa gửi lại khi kết quả chưa rõ; ticket70/handover35 mock. Không phải lời hứa mọi lỗi đều đã kiểm trên host | HƯỚNG DẪN THAO TÁC |

## 3. Toàn bộ chữ điều khiển, alt và aria của hai vùng

| Nơi/thuộc tính | Giá trị nguyên văn hoặc mẫu | Đối chiếu và giới hạn |
|---|---|---|
| Dải login `aria-label` | Giới thiệu tính năng InfraCore | UI LOCAL; tên vùng |
| Dải login `aria-roledescription` | trình chiếu | UI LOCAL; cần quan sát accessibility tree khi động/tĩnh |
| Ba SVG trong slide login | `aria-hidden="true"` | Minh họa trang trí. Không có `<img>` nên **không có alt**; không tự bổ sung câu alt vào source |
| Nút trước login `aria-label` | Tính năng trước | UI LOCAL |
| Nút sau login `aria-label` | Tính năng tiếp theo | UI LOCAL |
| Nút pause, chữ ban đầu | Dừng trình chiếu | UI LOCAL; `aria-pressed="false"` |
| Nút pause sau khi dừng | Tiếp tục trình chiếu | Từ `ita-swiper.js`; `aria-pressed="true"`. Không bảo đảm tự chạy ngay khi nút còn focus/hover; các điều kiện pause vẫn áp dụng |
| Nút pause sau khi tiếp tục | Dừng trình chiếu | Từ `ita-swiper.js`; trở về `aria-pressed="false"` |
| Nút topbar `aria-label` | Mở Hướng dẫn nhanh | UI LOCAL; ẩn entry ở trang network |
| Nút topbar `title` | Hướng dẫn nhanh | UI LOCAL |
| Modal `aria-labelledby` | `ita-quick-guide-title` → Hướng dẫn nhanh | UI LOCAL; tên modal từ tiêu đề; Bootstrap quản lý dialog/focus |
| Modal `aria-hidden` | `true` lúc đóng | Thuộc tính trạng thái, không phải câu mô tả nghiệp vụ; Bootstrap cập nhật khi mở/đóng |
| Nút đóng modal `aria-label` | Đóng hướng dẫn | UI LOCAL |
| Nút trước modal, chữ | Trước | UI LOCAL |
| Nút sau modal, chữ | Tiếp | UI LOCAL |
| Vị trí slide modal | `1 / 3`, `2 / 3`, `3 / 3` | `guide-position`: `role="status"`, `aria-live="polite"`; `ita-swiper.js` cập nhật theo activeIndex |
| Swiper a11y `prevSlideMessage` | Trang trước | Cấu hình dùng chung hai instance trong `ita-swiper.js` |
| Swiper a11y `nextSlideMessage` | Trang tiếp theo | Như trên |
| Swiper a11y `firstSlideMessage` | Trang đầu | Như trên; thông báo biên khi thư viện áp dụng |
| Swiper a11y `lastSlideMessage` | Trang cuối | Như trên |
| Swiper a11y `slideLabelMessage` | `{{index}} / {{slidesLength}}` | Mẫu source; runtime ví dụ `1 / 3`. Không tự diễn dịch thành một chuỗi khác |
| Các icon Bootstrap Icons trong hai vùng | `aria-hidden="true"` | Icon trang trí, không có alt; tên nút lấy từ chữ/aria-label |

Thuộc tính do thư viện tạo ở runtime cũng cần kiểm trong accessibility tree: Swiper gán role/nhãn slide từ mẫu trên, liên kết `aria-controls` tới ID wrapper sinh tự động, trạng thái `aria-disabled` ở biên và vùng thông báo trợ năng; nội dung thông báo lấy từ các message đã liệt kê. Bootstrap thêm `role="dialog"`/`aria-modal="true"` khi mở modal và quản lý `aria-hidden` khi đóng. Các ID/trạng thái này không phải câu giới thiệu mới, không cố định ID sinh tự động trong bản chữ. Chưa nghiệm thu bằng screen reader trên Apache/host.

## 4. Chữ xung quanh dải login, giữ để duyệt cùng ngữ cảnh

Nguồn `login.tpl.html`; các chữ này không phải ba slide mới nhưng nằm cùng khối giới thiệu.

| Nguyên văn | Vai trò/đối chiếu | Nhãn |
|---|---|---|
| InfraCore | Tên thương hiệu | UI LOCAL |
| IT OPERATIONS WORKSPACE | Dòng thương hiệu | UI LOCAL |
| Từ từng thiết bị đến cả hệ thống. | Tiêu đề giới thiệu, giữ thẻ xuống dòng hiện có sau “thiết bị”, bỏ dấu phẩy theo chữ user duyệt. Không có nghĩa sản phẩm tự dò/quét mọi thiết bị | CÂU KHÁI QUÁT; DB/HOST chưa nghiệm thu |
| Hồ sơ tài sản, bàn giao và công việc vận hành — trong một không gian làm việc theo quyền của bạn. | Có các module tài sản/bàn giao/ticket và kiểm quyền trong source; giới hạn nghiệm thu như các câu L1–L3 | **DB/HOST CHƯA NGHIỆM THU** |
| Không gian làm việc tập trung. | Ghi chú Focus | UI LOCAL, câu định hướng giao diện |
| Ít trang trí hơn, chức năng vẫn như cũ. | Ghi chú Focus; mode/theme không chủ ý thay chức năng. Chữ do user duyệt; không suy từ câu này rằng toàn bộ nghiệp vụ đã nghiệm thu DB/host | UI LOCAL; chưa nghiệm thu toàn DB/host |
| Enterprise IT Asset & Infrastructure Management | Dòng chân khối giới thiệu | UI LOCAL, mô tả sản phẩm |

SVG topology cũ còn trong source nhưng bị CSS ẩn khi có dải slide (`ita-swiper.css`). Chữ còn lưu: title “Minh họa các công việc quản lý hạ tầng, không phải dữ liệu kết nối thật”; các nhãn “Tài sản”, “Bàn giao”, “Bảo trì”, “Báo cáo”. SVG có `role="img"`, `aria-labelledby="login-topology-title"`, không có alt. Đây là kiểm kê source được giữ, không tuyên bố người dùng hiện nhìn thấy nó trong dải mới.

## 5. Quyết định chữ đã áp dụng

- Khối login và câu Focus theo đúng bản user sửa; giữ thẻ br hiện có, không đổi cấu trúc.
- L1-D, L3-T, L3-D, G1-D2, G2-D1, G3-D1 theo đúng câu user duyệt; L2-D và các câu khác giữ nguyên.
- Các nút/aria không đổi chữ cấu hình. Browser kiểm tên accessible hiệu lực: Swiper có thể gán “Trang trước”/“Trang tiếp theo” từ a11y config cho nút điều hướng, thay vì nhãn tĩnh ban đầu.
- Việc user duyệt chữ không thay thế nghiệm thu DB/host. Các nhãn giới hạn nghiệp vụ trong bảng vẫn giữ.

Không có đề xuất chữ chưa duyệt nào được áp thêm. Thay đổi nội dung tiếp theo ngoài bản đã duyệt cần user xác nhận riêng.
