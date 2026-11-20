# Bài học tái sử dụng — phải kiểm chứng tại dự án đích

## 05/11/2026 — Phản hồi đọc cũ sau thao tác ghi chưa rõ kết quả

- Triệu chứng/loại: UI async race; refresh hàng chờ đang chậm, POST tiếp theo mất mạng, GET cũ về mở lại nút dù kết quả ghi chưa rõ.
- Bằng chứng: tests/ita_incident_race_browser.js thất bại trên80853fe với STALE READ CLEARED UNCERTAIN WRITE LOCK. Hàm load dùng generation chỉ đổi khi đọc/view, còn POST chưa vô hiệu GET cũ; load thành công đặt uncertain=false.
- Sửa: tăng generation trước POST; giữ khóa cho đến một lần đối chiếu đọc mới do người dùng yêu cầu. Khi cấp/thu hồi tem xóa ảnh trước POST để không in nhầm tem cũ; tăng cache key.
- Kiểm: race3 đạt sau sửa, browser21+11 và16bộPHP83 không DB đạt. Không nới kiểm version/CSRF/quyền; chưa chứng minh concurrency DB thật.
- Phạm vi: UI có GET song song POST và khóa uncertain. Phải tái hiện ở từng màn trước áp dụng; không coi đây là chẩn đoán mọi lỗi mất mạng.

## 29/10/2026 — Reset mật khẩu và request đăng nhập cũ

- Rà source thấy UPDATE rehash/last_login không gắn credential đã đọc, nên request đăng nhập cũ có thể ghi đè reset. Test fake transport dựng reset ngay trước native UPDATE để kiểm hợp đồng; chưa chứng minh đồng thời DB thật.
- Sửa CAS cả password/password_hash và trạng thái, refetch khi affected=0 để phân biệt cùng giây với credential đã đổi. Reset chặn tái sử dụng cả modern và MD5 cũ, chặn revision MAX trước native write và kiểm affected revision.
- Native MyISAM không rollback cùng ITA; lỗi sau ghi phải báo kết quả chưa rõ, không retry mù. Kiểm nguồn gốc audit user.create hạn chế đối tượng quản lý nhưng không chứng minh quyền của tài khoản ở ứng dụng khác luôn thấp.

## 29/10/2026 — Form phân quyền và phản hồi tới trễ

- Review source chỉ ra form trước có thể bị ghi đè bởi phản hồi cũ; tên tài khoản có thể đổi trong lúc lưu. Không có bằng chứng lỗi thực trên host.
- Sửa bằng sequence theo lượt mở, hủy hiệu lực khi đổi view/tạo mới, khóa mở form khác khi đang lưu và giữ tên tại thời điểm gửi; xóa validity cũ khi mở lại form.
- Browser Node mock 6 checks gồm giữ GET/POST rồi nhả có kiểm soát; không thay kiểm transaction hay đồng thời DB.

## 29/10/2026 — Timer và lỗi form cũ che trạng thái mới

- Triệu chứng được review source: timer thông báo thành công có thể ẩn thông báo kết quả tìm tiếp; lỗi form loại có thể còn khi chọn bản ghi khác.
- Sửa: hủy timer khi cập nhật trạng thái tài khoản; hướng dẫn lỗi native hiển thị cạnh trường không gắn custom validity lâu dài, reset form khi chọn loại có sẵn.
- Kiểm local: 12 browser checks lọc/timer, 26 kiểm danh mục gồm nhập sai rồi chọn bản ghi; API mock, không DB/host.

## 28/10/2026 — Trim không đủ kiểm dữ liệu chỉ có ký tự vô hình

- Triệu chứng: test mới cho fullname toàn NBSP được validator tạo tài khoản chấp nhận (test đỏ No denial), dù yêu cầu tên không trống.
- Nguyên nhân: PHP trim mặc định không loại mọi khoảng trắng Unicode; chuỗi zero-width cũng không rỗng theo trim.
- Sửa trong tạo tài khoản: kiểm blank-only bằng nhóm Unicode whitespace/separator/format ở PHP và JS. Không xóa ký tự định dạng nằm trong tên có nội dung hoặc trim mật khẩu thật.
- Kiểm:135checks PHP và27browser local đạt; form-guidance có thể bắt NBSP bằng field validity trước handler mới. Không dùng test mock làm bằng chứng DB/host.

## 28/10/2026 — Pattern HTML trong Smarty phải render thật

- Triệu chứng: pattern username có quantifier `{2,49}` trong attribute làm Smarty báo Unexpected comma, dù preview HTML tĩnh vẫn mở.
- Nguyên nhân đã tái hiện: Smarty đọc dấu ngoặc regex như delimiter template khi compile access.tpl.html.
- Sửa: biểu diễn ngoặc bằng HTML entities trong attribute, giữ pattern DOM sau decode; không đổi validator PHP để né lỗi.
- Kiểm: ita_phase03_render.php render Smarty thật đạt; browser tạo user/validation/bounds đạt. Preview không thay kiểm compiler.

## 28/10/2026 — Cảnh báo hiệu lực khác nhắc chưa xem; boot/cache và phản hồi muộn

- Triệu chứng: user mở cảnh báo vẫn thấy8 và nghĩ chưa đọc; lọc bộ phận có thể thay badge toàn phạm vi. Source cũ dùng active_total làm badge, không có read receipt. Browser override baseline1652264 tái hiện kiểm ẩn badge đỏ.
- Sửa trong phạm vi user chọn: trạng thái nhắc chỉ trong session/tab; giữ số còn cần xử lý riêng; canonical GET không filter, chờ snapshot và danh sách thành công rồi mark. Generation/identity bỏ response cũ; fallback storage chỉ bộ nhớ. Fingerprint trang đầu không phải read receipt mọi item.
- Khi thử reload gặp khởi tạo chuông bị bỏ lỡ nếu data boot đến trước listener: thêm init khi context đã có; không nhận0 giả khi chưa có snapshot. Review phát hiện cache URL JS cũ; tăng version các asset sửa và kiểm URL thực trong DOM.
- Kiểm: alert_session_browser17 +dashboard70 +capabilities19 qua API mock, không DB/host. Không dùng mở trang để tự giải quyết rủi ro nghiệp vụ hoặc ghi đã đọc trên server.

## 27/10/2026 — Validation liên trường và bounds bên trong panel

- Triệu chứng: bảo hành trước ngày mua bị chặn; sửa riêng ngày mua vẫn không submit được. Phân loại: FE customValidity liên trường.
- Bằng chứng/nguyên nhân: customValidity còn nằm trên ô bảo hành; native validation chặn trước listener submit có thể tính lại. Đã xóa lỗi liên trường khi một trong hai ngày thay đổi; hồi quy dùng đúng thao tác sửa ngày bắt đầu, không sửa ô kết thúc.
- Kiểm: ita_ui_refinements_browser20checks và ita_ui_manual_preview_browser12checks; API giả/static, không DB. Quy tắc server vẫn quyết định.
- Phạm vi: cặp ngày phụ thuộc nhau, không tự xóa mọi lỗi server. Tương tự, đo scrollWidth toàn trang không thấy input bị clip trong panel overflow:hidden; phải đo bounding box từng input. Demo độc lập cần base font/layout riêng, không giả định đã tải Bootstrap từ shell.

## 26/10/2026 — Tổng kết cuối ngày theo yêu cầu tạm dừng

Đã lưu [RETROSPECTIVE_20261026.md](RETROSPECTIVE_20261026.md): trạng thái/commit/artifact, lỗi sản phẩm so với lỗi test/công cụ, bằng chứng và cách sửa, ràng buộc source và việc dở. Đọc cùng PROGRESS/DECISIONS/gitstatus trước khi tiếp tục; bản ghi nhớ không cấp quyền mới.

- Không suy runtime8.3 từ ý định/nơi cài: php.exe user cung cấp thực8.5.10; không đổi nhãn kết quả8.5 thành8.3.
- Không sửa CSS chỉ từ ảnh nhỏ/zoom50%; không suyTLSđạt từhttps hoặc isolation/DBđạt từ một màn không503.
- Import0hợp lệ/2lỗi phải sửa mãloại/bộphận/placeholder, không gỡ guardconfirm. Fixture đọcđược không chứng minh lookup/DBhợplệ.
- Kịch bản cóphụthuộc phải theo trạngtháithật: P1resolved không mởlại đểtestSupport; dùngP4riêng vàghi mốc/sốliệutrước-sau.
- Hovergiới hạn vàorbit360làhai thao tác; thay pointer phải giữmouse/touch/pen/cancel, phânbiệtclick/drag, kiểm cleanupgiữacapture.
- Fullscreen cần bộđiềukhiển bêntrong cho bànphím/reduced-motion, focus/Esc; nhãn3D phải theo hìnhchiếucamera khi lật vàkiểm mobile.
- Spyprototype cóthểkhôngbắt methodinstance; chờUIevent đúng, khôngsửasảnphẩm theoinstrumentation sai. UnicodequaPowerShell phảiđọclạibytes, khôngtin exitcode.
- Tênmáy khôngmặcđịnh chỉchữ; rulemới vềngày/tiền/modeluploadphảiBEgate. FEchỉđồngbộcontractserverđãxácminh, chưa được triểnkhai trongđợtUIbịdừng.

Không tự học nền, không hooks/daemon/swarm/provider; trí nhớ dự án là hồ sơ đã làm sạch, có bằng chứng và giới hạn.

## 26/10/2026 — Bcrypt variant không được nhận diện chỉ bằng password_get_info

- Triệu chứng/phân loại: S26-02 mới từ chối bcrypt2a/2b/2x hợp lệ dù PmAuth cũ/password_verify chấp nhận.
- Bằng chứng: review tái hiện bằng hash giả local, test đỏ ở case2a; password_get_info có thể trảunknown cho các prefix này. Không DB/host.
- Sửa: nhận diện format/cost bcrypt2a/2b/2x/2y đầy đủ, giữ guard>72byte và không fallback MD5 khi modern hash có giá trị; không đổi PmAuth.
- Kiểm: case đúng/sai từngvariant một real verify, zero native write401,686checks S26+hồi quy đạt. Argon2 ngoại lệ riêng theo user; không benchmark/tuyên bố constant-time.
- Phạm vi: phân loại credential để chọn real/dummy verify; metadata hash không thay verify mật khẩu thực.

## 26/10/2026 — Hash cây dependency và filename ZIP trên Windows

- Triệu chứng/phân loại: inventory báo Excel lệch baseline dù vẫn566file; validator synthetic ban đầu chấp nhận tên ZIP có NUL sau phần filename hợp lệ.
- Bằng chứng: sorted(Path) Windows cho80fc14a4…; sort chuỗi relative POSIX cho đúng88815432…. ZipInfo giữ orig_filename nhưng cắt filename ở NUL, nên chỉ kiểm filename bỏ sót tên thô.
- Sửa: sort explicit relative POSIX ordinal, không đổi byte/baseline; từ chối orig_filename khác filename và reparse flag. Không giải nén hoặc chạy dependency.
- Kiểm: inventory review chạy lại khớp baseline;66 syntheticZIPchecks đạt, gồm regression NUL/reparse. Chưa ZIP ứng dụng/host.
- Phạm vi: manifest portable và validator ZIP, không suy hash khớp thành source an toàn hoặc provenance upstream đã xác minh.

## 26/10/2026 — Trích DDL chứa backtick qua PowerShell

- Triệu chứng/phân loại: bản nháp migration trích bằng Python inline trong chuỗi PowerShell chỉ còn CREATE TABLE; chưa chạy SQL.
- Bằng chứng: PowerShell diễn giải backtick trong delimiter Markdown/SQL trước khi Python nhận chuỗi; đọc lại file thấy nội dung bị cắt.
- Sửa: ghi DDL bằng apply_patch, không truyền delimiter/backtick qua chuỗi shell nội suy. Kiểm byte CREATE với code fence gate sau chuẩn hóa LF.
- Kiểm:57 static SQL contract checks đạt, gồm exact approved CREATE, một bảng mới, không seed/destructive, preflight/verify chỉ SELECT/SHOW. Không chứng minh SQL parser/DB.
- Phạm vi: tạo source SQL/Markdown bằng shell Windows; đọc lại file thật trước stage/chạy bất kỳ SQL nào.

## 23/10/2026 — Cleanup scene phải bao phủ cả khởi tạo và render muộn

- Triệu chứng: renderfail trong browser làm fallback2D nhưng canvas cũ còn; review phát hiện xoay/chọn sau init vẫn có thể ném uncaught.
- Bằng chứng: test WebGL2.clear ném lỗi trước return và sau scene đã sẵn sàng đều tái hiện đỏ, không suy từ module import lỗi.
- Sửa: dispose idempotent dùng cả catch khởi tạo, draw phân biệt ready và gọi cleanup/fallback cho lỗi muộn, dừng observer/listener và tài nguyên GPU; không ghi đè message fallback bằng success.
- Kiểm:23 browser WebGL/import/noWebGL/contextloss/latefail checks đạt; review cuối không finding. Không chứng minh driver mọi máy/host hoặc DB.

## 23/10/2026 — Reset form không đủ để bỏ hidden ID/version đã chọn

- Triệu chứng: browser test danh mục báo Successful save resets stale editor thất bại sau lưu thành công.
- Bằng chứng: form.reset() không xóa ID/version hidden được gán qua value như giả định; browser assertion kiểm trực tiếp vẫn thấy giá trị cũ. Không suy áp dụng cho mọi loại input.
- Sửa: handler reset xóa explicit hidden category-id/category-version, dùng cho cả thêm mới và sau save; giữ input khi409, không tự lấy version mới để gửi lại.
- Kiểm:24 browser mock danh mục đạt, có reset/reselect phiên bản mới và save thành công nhưng reload lỗi;69 scripted có version mismatch409 và đúng version UPDATE/audit. Không DB/host.

## 22/10/2026 — Dispose biểu đồ phải vô hiệu hóa cache view

- Triệu chứng: Tổng quan → Tài sản → Tổng quan giữ KPI/bảng nhưng chart trống.
- Nguyên nhân có bằng chứng: nhánh rời trang dispose chart nhưng giữ view/documentData; khi quay lại, điều kiện cache return sớm bỏ qua render.
- Sửa: xóa trạng thái view/documentData lúc rời trang, lần quay lại tải/render lại theo thao tác điều hướng của user, không thêm polling.
- Kiểm: browser API mock64 check đạt, có4 check mới rời/quay lại trên Admin/Quản lý. Chưa DB/host; phạm vi controller dashboard có dispose/cached view.

## 22/10/2026 — Mốc giờ, actor và phản hồi muộn trong báo cáo

- Triệu chứng/phân loại: token ngân sách có thể lệch vì timestamp được tạo hai lần; tài khoản native bị vô hiệu hóa trong lúc render chưa được kiểm lại; trang server clamp khác biến page local; phản hồi maintenance cũ có thể ghi đè trang từ chối quyền.
- Bằng chứng: review source chỉ rõ các đường đi; scripted budget giữ as_of cũ kiểm token ổn định, double native-disabled bị403; browser tái hiện trang3 trả về2 và delayed request chuyển sang trang bị từ chối.
- Sửa: forecast hiện tại dùng as_of chung trước ký; snapshot giữ giờ gốc; đọc lại native active/store trước audit/bytes; đồng bộ page từ response, vô hiệu nút khi tải; abort và sequence guard trên mọi lần chuyển view.
- Kiểm: 52 pure/scripted,7 budget và60 browser API mock đạt trong đợt #10. Không dùng double để tuyên bố native MyISAM race hoặc rollback InnoDB thật đã đạt.
- Phạm vi: preview/export có chữ ký và UI bất đồng bộ; phải tái hiện lại trước khi áp dụng vào trang khác.

## ITA-20261020-07 Ticket thiếu phản hồi nhìn thấy khi UAT host

User báo tạo phiếu/tải danh sách không có thông báo; chưa có response/log để xác định nguyên nhân ghi DB host. Đã tái hiện local: lỗi mạng đặt text nhưng thông báo có bbox top=-365px dù đang focus; scroll-behavior smooth chưa đưa nó vào viewport ở thời điểm phản hồi. Tải danh sách thành công cũng không có thông báo hoàn tất khi kết quả không đổi.

Sửa FE: focus/cuộn instant vào giữa, thông báo pending/completion, số phiếu sau tải, lỗi HTTP/JSON và invalid form. Review bổ sung completion mặc định cho detail/statistics/paging. Browser API mock kiểm viewport sau lỗi và HTTP503; không coi việc sửa phản hồi là đã sửa nguyên nhân DB host. Cần UAT lại và đọc thông báo thực tế, không chạy lại CREATE.

Các nguyên tắc dưới đây được rút ra từ tình huống đã gặp ở dự án trước. Chúng không chứng minh dự án mới có cùng lỗi hoặc mọi giải pháp cũ đều áp dụng được.

| Khi gặp | Cách tiếp cận nên dùng | Điều cần kiểm tra |
| --- | --- | --- |
| Bấm nút nhưng không có phản hồi | Kiểm native validity, handler, pending/busy, confirm và request/response | Không báo thành công trước backend; lỗi phải nhìn thấy và có cách sửa |
| Frontend và backend nhận dữ liệu khác nhau | So đơn vị đo, normalize, tên field, submitter, serialization và validation | Byte Unicode khác độ dài ký tự; không echo credential |
| UPDATE không tác động dòng nào | Phân biệt no-op với target không tồn tại/ngoài quyền theo API/DAO thực tế | Không coi affected_rows=0 tự động là thành công hoặc lỗi |
| Có nhiều định danh đăng nhập | Xem namespace và collation, unique constraints và concurrency | Va chạm chéo có thể không được phát hiện khi kiểm từng field riêng |
| HTTP trả 200 dù thao tác bị từ chối | Trace loại lỗi và contract của endpoint | Phân biệt validation, scope, auth; không đoán từ chuỗi thông báo |
| Tổng tiền/giờ bị nhân | Xác định grain trước khi JOIN/group; giữ kiểu decimal phù hợp | Tránh many-to-many nhân SUM; không cộng thành phần đã nằm trong tổng lần nữa |
| Giá trị lịch sử khác cấu hình mới | Kiểm ngày hiệu lực, snapshot và chính sách chỉnh sửa | Không tính lại lịch sử chỉ để làm số liệu khớp kỳ vọng mới |
| Đổi theme làm chữ biến mất | Đọc computed style, specificity và semantic tokens | Kiểm chữ/nền ở form, menu, dialog, hover/disabled/error; không chỉ body |
| Select mất mũi tên | Kiểm background-image và padding sau override | Dùng background-color khi chỉ đổi màu |
| Responsive không xếp lại | Đo bounding box và rule thắng ở các breakpoint | Kiểm menu trong viewport, DOM order và phóng chữ/zoom phù hợp |
| Animation cản thao tác | Giới hạn hiệu ứng theo tương tác; overlay không nhận pointer | Reduced motion, hủy nhanh và không lặp vô ích |
| Test fail sau thay UI | Tái tạo fixture từ code hiện tại, thao tác tab/details như người dùng | Giữ assertion quyền/CSRF/payload; đừng sửa ứng dụng để chiều test lỗi thời |
| Chart không còn tồn tại | Kiểm nhánh destroy/fallback và điều kiện dữ liệu | Không vẽ số liệu sai chỉ để test lấy được instance |
| Test pass nhưng ứng dụng lỗi bootstrap | Chạy tiến trình sạch qua entrypoint thật | Harness preload/mock có thể che dependency thiếu |
| Test gọi nhầm server | Kiểm port, process owner và định danh fixture | Từ chối port đã chiếm; chỉ dừng process do test tạo |
| Rollback có vẻ an toàn | Trace mọi writer, engine, external side effect và request đồng thời | Dùng isolation phù hợp; xác nhận môi trường/backup; không đổi engine làm lối tắt |
| File upload mất sau Preview | Xem reload trang và giới hạn file input của browser | Giữ DOM nếu phù hợp, revalidate ở server; không lưu file/secret tùy tiện |
| Download làm nút bị khóa | Tách tải file khỏi busy guard cho thao tác lưu | Giữ named submitter/action và token; thử tải nhiều lần |
| Unicode bị hỏng khi dùng shell | Đọc/ghi UTF-8 rõ ràng; xác minh replacement thực sự khớp | Console/pipe/BOM có thể khác nhau; không sửa global locale chỉ để chữa một lệnh |
| Xóa thư mục để dọn dự án | Kiểm path nằm trong workspace, tracked state, refs và junction/symlink | Link có thể trỏ vào dependency chung; không recurse theo link ra ngoài |
| Đóng gói bàn giao | Dùng source cố định, gom dependency, kiểm inventory/CRC/hash và rollback | Không mang config, dump, session, log hoặc test data vào runtime |
| Nhiều test PASS | Ghi chính xác loại test, version, môi trường và giới hạn | Mock không thay DB/persistence E2E; UAT không tự suy từ số suite |
| Lỗi gián đoạn chưa rõ nguồn | Giữ output/timing và điều tra có giới hạn | Không gọi retry PASS là root cause; không che FAIL bằng vòng lặp |

## Điểm cần canh ở dự án 5 (chưa phải bài học đã xảy ra)

Đây là các chỗ dễ vấp, suy ra từ bảng trên và phạm vi dự án 5. Đây chỉ là danh sách cần kiểm tra, **không phải chẩn đoán**; chỉ chuyển thành bài học khi đã tái hiện và có bằng chứng.

| Chỗ dễ vấp | Phase | Cần kiểm tra |
| --- | --- | --- |
| Bảng cũ của nền Derasoft có thể dùng engine không hỗ trợ transaction/FK | 0, 1, 4 | Đọc engine thật; bảng `ita_` dùng InnoDB; không đổi engine bảng cũ; import «rollback cả lô» chỉ đúng khi mọi bảng ghi đều hỗ trợ transaction |
| Middleware phạm vi bộ phận làm UPDATE/DELETE trả 0 dòng | 2, 3, 7 | Phân biệt no-op, không tồn tại, ngoài phạm vi (403 hay 404 theo contract); test truy cập chéo bộ phận bằng URL trực tiếp |
| Endpoint JSON trả 200 dù bị từ chối | 2–10 | Contract `{success, data, message}` và mã trạng thái nhất quán; phân biệt validation, quyền, xác thực |
| JOIN làm nhân tổng | 7–10 | Số ticket, chi phí bảo trì, số chỗ giấy phép, ngân sách: xác định grain trước khi JOIN/GROUP; dùng decimal cho tiền |
| Đổi tham số làm số liệu cũ đổi theo | 8, 9 | Đổi tuổi thọ chuẩn, định mức, giá thay thế không được tự tính lại ngân sách hoặc báo cáo đã chốt: dùng snapshot theo năm hoặc ngày hiệu lực |
| Mã tài sản và định danh đăng nhập | 2, 3, 4 | Collation và unique của `asset_code`, username, email; va chạm giữa trong file import và trong DB; hoa/thường, dấu cách đầu cuối |
| Mất file upload sau bước xem trước import | 4 | Lưu tạm phía server theo batch, kiểm tra lại khi xác nhận; không giả định file input còn giữ file |
| Tải file làm khóa nút lưu | 4, 10 | Tách export khỏi busy guard của thao tác lưu; thử tải nhiều lần |
| Tiếng Việt: độ dài byte và ký tự, PDF | 3, 5, 10 | utf8mb4, validate theo ký tự; font PDF hiển thị đủ dấu; đọc/ghi file UTF-8 |
| Theme tối làm mất chữ hoặc mũi tên select | 1, 12 | Computed style ở form, menu, dialog, hover/disabled/error; dùng semantic tokens |
| Responsive không xếp lại | 1, 11 | Đo bounding box ở 1366/768/390 px; sidebar và bảng chuyển đúng |
| Animation cản thao tác | 12, 13 | Overlay không nhận pointer; reduced-motion; canvas dừng khi tab ẩn; hủy nhanh |
| Biểu đồ ECharts bị hủy hoặc không còn | 8, 9, 10, 12 | Nhánh dispose và fallback khi đổi bộ lọc; không vẽ số sai để test lấy được instance |
| Test chạy nhầm server hoặc harness che lỗi bootstrap | Mọi phase | Kiểm port, process owner; chạy qua entrypoint thật; Playwright dùng đúng server |
| Dọn thư mục đi theo symlink/junction | 0 | Kiểm đường dẫn tuyệt đối trong workspace; chỉ xóa theo danh sách trắng; `git clean -n` trước |
| Gói deploy mang nhầm config, dump, log, seed | 11 | Manifest có hash; loại trừ config, dump, session, log, dữ liệu test và seed; có rollback |

## Mẫu ghi bài học mới

- ID/ngày:
- Triệu chứng và cách tái hiện:
- Phân loại: sản phẩm / harness / đúng nghiệp vụ / yêu cầu thiết kế / đang điều tra.
- Nguyên nhân đã xác minh, hoặc giả thuyết còn mở:
- Cách xử lý và phạm vi áp dụng:
- Test/lệnh đã chạy và kết quả thật:
- Bằng chứng an toàn để lưu:
- Giới hạn hoặc thông tin có thể khiến bài học không còn đúng:

Không nhập transcript/raw log, mật khẩu, token, cookie hoặc dữ liệu người thật vào tài liệu này.

## ITA-20261020-06 Lịch ban đầu và mốc trạng thái ticket

- Review Phase7 phát hiện source bỏ qua tính lại lịch khi đã có due, dù chưa bảo trì và ngày mua được sửa. Đã phân biệt last_maintenance_at với lịch ban đầu; scripted test ngày mua 31/01 → 28/02 xác minh due đổi tương ứng, còn lịch sau bảo trì được giữ. Chưa chạy DB.
- Review cũng thấy dùng updated_at chọn phiếu cuối sẽ để sửa cost phiếu cũ tác động cờ chờ Admin. Đây là rủi ro suy ra từ writer và query, chưa tái hiện trên DB thật. Đã dùng mốc/id event lifecycle và loại trừ pending ở cả helper và query cảnh báo; test contract không còn updated_at, UAT phải thử old failed/new resolved rồi sửa cost cũ.
- Browser form ticket cho phép gõ khi save còn refresh; dữ liệu gõ có thể bị render đọc lại ghi đè. Đã khóa input/select/textarea trong busy state cùng nút, test chờ đúng read-back trước bước tiếp theo. Browser API mock đạt, không suy thành persistence E2E.

## ITA-20261016-01 PHP lint thư viện mail cũ

- Triệu chứng: php -l trên 1.456 file thất bại ở 5 file liệt kê trong BASELINE.md.
- Phân loại: tương thích runtime legacy; chưa xác định ảnh hưởng luồng sản phẩm.
- Bằng chứng: PHP 8.5.10 báo GetMXRR trùng hàm, cú pháp ngoặc nhọn cũ, __autoload không hỗ trợ và lỗi cú pháp trong test script.
- Xử lý: giữ nguyên source, ghi baseline FAIL; trace include thực tế trước khi đề xuất sửa BE.
- Giới hạn: lint không chứng minh runtime, DB hoặc gửi mail chạy được.

## ITA-20261016-02 Lưu quyền từ form chưa được kiểm E2E

- Triệu chứng: user không thấy kết quả khi lưu phân quyền trên host.
- Phân loại: lỗi JavaScript selector và phản hồi UI; chưa có bằng chứng ghi DB từ thao tác lỗi.
- Tái hiện local: helper `$` dùng getElementById nhưng nhận selector `scope-options input:checked`; spread null gây `$ is not a function or its return value is not iterable` trước POST. Thông báo nằm tại y=-247px trên mobile. Ở tablet 768px, rule bảng tài sản còn ẩn cột thao tác tài khoản thứ 5.
- Sửa: querySelectorAll đúng; lỗi cạnh form, success được focus/scroll vào vùng nhìn; tách kết quả lưu và lỗi tải lại danh sách, timeout mạng có thông báo chưa xác nhận; giữ cột thao tác admin. Cache version cho JS/CSS.
- Verify: tests/ita_access_feedback.js đạt 13 checks qua PHP/MySQL fixture: submit UI thật và read-back DB ở 390/768/1366, validation, lỗi mạng, lỗi refresh, không JS runtime error.
- Bài học: 47 checks trước đã thử ghi bằng API trực tiếp và mở editor, chưa bấm Lưu từ UI; không xem coverage API là coverage submit form. Host chờ upload bản sửa và UAT lại.

## ITA-20261019-03 Giữ danh mục inactive ở hồ sơ cũ

- Triệu chứng: review Phase 3 phát hiện edit tài sản đang dùng loại inactive mất option và service buộc chọn loại mới dù chỉ sửa vị trí.
- Nguyên nhân: dùng cùng điều kiện active cho create và update, không phân biệt giữ nguyên tham chiếu cũ.
- Sửa: edit giữ option inactive hiện tại; server cho giữ nguyên category_id inactive, tạo/chuyển sang inactive vẫn trả 422.
- Kiểm tra: pure/scripted checks unchanged/create/change và browser API mock edit/create đạt. Không chạy SQL/DB integration theo yêu cầu user.
- Giới hạn: đây là evidence test mô phỏng và review source, chưa phải UAT host.

## ITA-20261019-04 Giới hạn staging phải khớp từ lúc ghi

- Triệu chứng/phân loại: Review Agent thấy XLSX hợp lệ có thể tạo batch rồi preview báo không khả dụng; lỗi thiết kế giới hạn file, chưa tái hiện trên host.
- Bằng chứng: validate trả cả values và fields, code staging serialize cả hai; put không giới hạn nhưng get từ chối trên 32 MiB. Trường dài bị lưu trùng, và JSON có thể phình hơn XLSX/XML.
- Sửa: bỏ fields khỏi staging, confirm dựng lại từ nguồn; kiểm JSON tối đa 32 MiB trước khi tạo file/batch. Không đổi dữ liệu/schema cũ.
- Kiểm tra: `php tests/ita_phase04_unit.php` có case staging vượt giới hạn trả 422, roundtrip XLSX và revalidation dùng adapter; không DB.
- Phạm vi: giới hạn payload phải được áp dụng trước persistence; không suy từ dung lượng nén ra dung lượng JSON/bộ nhớ. DB/concurrency thật vẫn cần UAT.

## ITA-20261020-05 CSS inline của template PDF phải tách khỏi cú pháp Smarty

- Triệu chứng/phân loại: lần render local đầu của F5.4 báo Smarty Compiler Unexpected ':' tại dòng CSS, chưa sinh PDF; đây là lỗi template, không phải GD/font hoặc DB.
- Bằng chứng: stylesheet inline chứa dấu ngoặc nhọn không có khoảng trắng, Smarty diễn giải thành tag. Lệnh `php -d extension=gd tests/ita_phase05_pdf.php` tái hiện được.
- Sửa: chỉ bọc stylesheet tĩnh bằng literal, giữ toàn bộ dữ liệu biên bản dùng escape html và nl2br sau escape. Không bọc literal quanh dữ liệu để bỏ escape.
- Kiểm tra: render PDF thật 1/2 trang, kiểm injection template, pypdf/pdfplumber và nhìn ảnh Poppler đạt. Múi giờ VN, seri 0 đầu, tiếng Việt và chữ ký đọc được; không DB.


### 21/10/2026 — POST allowlist thiếu endpoint mới
- Triệu chứng: tạo phiếu nhận HTTP403 không phải JSON dù trang đăng nhập và giao diện mở được.
- Phân loại: routing trước application.
- Nguyên nhân có bằng chứng: itaRequestDecision từ chối ticket-save; dispatcher có endpoint nhưng allowlist chưa cập nhật. Tương tự license-save/license-key.
- Sửa: chỉ thêm ba endpoint đã duyệt, giữ deny cho action lạ và kiểm quyền/CSRF ở application.
- Kiểm tra: tests/ita_write_routes.php 12 checks đạt; ticket pure/scripted 236 đạt, không DB.
- Phạm vi: kiểm routing gate ngoài cùng khi thêm endpoint; mock fetch không chứng minh request qua gate. GET danh sách host vẫn cần response để chẩn đoán riêng.


### 21/10/2026 — Hiển thị DECIMAL khi Việt hóa chi phí
- Triệu chứng: giá trị lớn có nguy cơ bị làm tròn khi định dạng giao diện.
- Phân loại: FE numeric precision.
- Bằng chứng: review chỉ ra Number('9999999999999999.99') làm mất phần lẻ và đổi giá trị nguyên.
- Sửa: nhóm chữ số và dấu thập phân trực tiếp trên chuỗi, không Number/float; đầu ra dùng textContent.
- Kiểm tra: browser mock thống kê xác nhận 9.999.999.999.999.999,99; bộ43checks đạt, không DB.
- Phạm vi: formatter hiển thị tiền ticket/list/detail/history/stats; không sửa payload hoặc logic tính chi phí backend.


### 21/10/2026 — Nhãn ẩn trong bảng cuộn vẫn có thể làm tràn trang

- Triệu chứng: vòng đời ở 768px có document scrollWidth 816px; ở 390px là 730px.
- Phân loại: FE responsive, không phải dữ liệu DB.
- Bằng chứng: nhãn visually-hidden nằm trong ô tiêu đề của bảng min-width 790px; bounding box vượt viewport, vùng bảng chưa có overflow riêng.
- Sửa: overflow-x:auto cho vùng bảng, position:relative cho ô tiêu đề để chứa nhãn ẩn; bảng thiết bị trên mobile dùng khối thông tin, bảng nhóm giữ scroll cục bộ.
- Kiểm tra: browser mock đo document width và form bounds ở 1366/768/390 đạt; điểm mobile nằm trong viewport. Bộ 37 checks đạt; đã xem ảnh desktop/mobile.
- Phạm vi: bảng có nội dung ẩn truy cập được và độ rộng tối thiểu lớn; không chữa bằng cách ẩn tràn toàn body.


### 21/10/2026 — Metadata snapshot phải ghi đè dữ liệu lưu

- Triệu chứng: JSON lưu có saved=false, đọc lại vẫn bị gắn nhãn dự báo hiện tại và bỏ qua kiểm version export.
- Bằng chứng: union mảng PHP giữ giá trị bên trái. Review độc lập xác định; test save/read tái hiện.
- Sửa: array_replace cho metadata đáng tin, kiểm cấu trúc/tiền/tổng; lọc loại từ snapshot.
- Kiểm: scripted save/read, đổi giá không đổi snapshot, explicit recalc, stale export409 và snapshot sai409 đạt. Chưa DB thật.
- Phạm vi: DTO ghép payload lưu với metadata server.

### 21/10/2026 — HTTP200 chưa đủ xác nhận tải báo cáo

- Triệu chứng: HTML đăng nhập/lỗi có thể bị lưu thành PDF và báo thành công.
- Bằng chứng: FE chấp nhận mọi 200 không JSON; review phát hiện, browser mock tái hiện HTML200 và MIME PDF có chữ ký sai.
- Sửa: kiểm MIME và signature %PDF-/ZIP trước tạo download.
- Kiểm: 38 browser mock checks đạt, gồm hai lỗi trên cho Admin/Quản lý. Chưa kiểm host.
- Phạm vi: tải Excel/PDF qua fetch.

### 21/10/2026 — Pipeline shell có thể làm mất dấu trong script Unicode

- Triệu chứng: phần bổ sung docs và nhãn menu có ký tự ? thay dấu tiếng Việt.
- Bằng chứng: đọc UTF-8 và git diff thấy dữ liệu đã mất dấu; nội dung đi qua here-string PowerShell pipe vào Python.
- Sửa: dùng apply_patch hoặc file script UTF-8 rồi chạy bằng đường dẫn; không đổi locale toàn cục. Khôi phục chỉ các đoạn vừa thêm và kiểm lại file thật.
- Kiểm: đối chiếu docs, nhãn menu và browser regression; không lấy việc file giải mã được UTF-8 làm bằng chứng đủ dấu.
- Phạm vi: ghi source/tài liệu Unicode qua shell pipeline.

### 22/10/2026 — Giữ HTTP status trước khi giải mã JSON

- Triệu chứng/phân loại: lỗi HTML403/404/503 bị trình bày như mất kết nối ở FE tải trang.
- Bằng chứng: review phát hiện response.json có thể throw trước nhánh response.ok; browser mock tái hiện phản hồi HTML theo từng mã.
- Sửa: lỗi giải mã giữ response.status; HTTP200 khôngJSON dùng500. Không thêm retry POST hoặc thay quyền server.
- Kiểm: 61 kiểm tra browser error-state đạt, gồm HTML403/404/503 và chính sách retry. Chưa kiểm HTTP server host.
- Phạm vi: shell tải dữ liệu, không thay thông báo form các chức năng khác.

### 22/10/2026 — Đo vùng cuộn bảng khi kiểm responsive

- Triệu chứng/phân loại: test bounds báo nhầm nút bảng lifecycle/admin vượt viewport dù bảng cuộn nội bộ đúng thiết kế.
- Bằng chứng: đo ancestor overflow-x=auto, scrollWidth>clientWidth và khung nằm trong viewport; document không tràn ngang.
- Sửa: chỉ chấp nhận phần tử ngoài vùng nhìn khi có ancestor cuộn được đo thật, không bỏ qua theo tên class. Giữ kiểm overflow toàn trang và form ngoài bảng.
- Kiểm: 58 static responsive và14 admin/login mock đạt tại1366/768/390; đã xem ảnh. Không suy thành nghiệm thu mọi dữ liệu host.
# 30/10/2026 — Select dài đổi chiều cao khi blur làm mất click

Triệu chứng: sau chọn người nhận và chuyển390px, click Sau không phát request dù nút bật. Phân loại: FE integration. Bằng chứng: pointerdown/mousedown trúng handover-user-next nhưng mouseup/click sang node khác, busy=false, request chỉpage1. Nhãn Tom Select dài wrap khi mấtfocus làm nút dịch chuyển. Sửa CSS single control nowrap/ellipsis và đóng dropdown sau chọn. Verify: ita_phase05_browser35checks qua, gồm phân trang/CSRF/version/role, không force click. Áp dụng select single với nhãn dài; không suy mọi timeout click có cùng nguyên nhân.

# 06/11/2026 — Timeout dropdown bộ phận khi kiểm tạo tài sản, đang mở

- Triệu chứng/phân loại: `ita_redesign_assets_browser.js` timeout30s khi click option10 của dropdown bộ phận; node tồn tại nhưng không visible. Browser timing/FE integration chưa phân định.
- Bằng chứng: log lần đầu ở `.tmp/ui-retest-20261106/ita_redesign_assets_browser.browser.log`; diagnostic thêm chờ400ms/đọc state đạt30, test nguyên bản chạy lại cũng đạt30.
- Nguyên nhân: chưa xác định; không áp nguyên nhân blur/nhãn dài của bài học30/10 khi chưa có bằng chứng.
- Cách sửa: chưa sửa runtime hoặc nới assertion; giữ lỗi gián đoạn mở trong `UI_RETEST_20261106.md`.
- Kiểm/phạm vi: PHP lint và service suites đạt; một lượt retry browser đạt không chứng minh root cause hoặc mọi thiết bị không còn lỗi.

# 06/11/2026 — Nhãn lựa chọn rỗng sau reset Tom Select

- Triệu chứng/phân loại: thêm options động rồi reset, select nguồn value rỗng và option đầu selected nhưng control không còn nhãn Tất cả trong phạm vi. FE integration.
- Bằng chứng: diagnostic thấy native option rỗng selected=true, instance.items=[] và control chỉ còn input. Options động cũng có trong adapter nhưng chưa render menu trước refreshOptions.
- Sửa: lưu selectedOptions trước sync, setValue lại danh sách bằng silent=true, refreshOptions sau mutation. Observer theo dõi options/optgroup nhưng ghi fingerprint sau sync để tránh lặp mutation.
- Kiểm: focus_filter_select23 kiểm và focus_galaxy_tom22 đạt; reset nhãn, dynamic text escaping, exact payload, required, disabled và fallback. Không DB/host.
- Phạm vi: adapter Tom Select hiện có; không suy thành nguyên nhân của timeout dropdown gián đoạn trong báo cáo kiểm trước.
# 06/11/2026 — Viền KPI bị rule cũ và nút bảng bị clip

- Triệu chứng: KPI độc lập bị mất/mảnh cạnh trên mobile; bảng licenses/network không tràn document nhưng nút phía phải không nhìn/bấm được.
- Phân loại: FE cascade/layout integration.
- Bằng chứng: KPI computed border0/1px do nth/media!important ở redesign-dashboard; wrapper table-scroll rộng314/322 nhưng scrollWidth620/650 và overflow-x:visible, panel cha overflow:hidden. Nút nằm ngoài viewport390.
- Sửa: bỏ divider grouped KPI đã lỗi thời, bật cuộn ngang ở wrapper bảng thực; không dùng overflow:hidden toàn trang hoặc thêm border!important.
- Kiểm:84trạng thái sau sửa failed[],4cạnhKPI2px; test layout74 kiểm cả click nút bảng, dialog/focus, nhãn dài. Hai review độc lập không thấy blocker. Fixture/RAM, không DB/host.
- Phạm vi: layout kính ITA; document không tràn chưa đủ chứng minh control bên trong không bị cắt.
# 06/11/2026 — Phiên cũ lệch store gây redirect signin lặp

- Triệu chứng/phân loại: sau thêm luồng chọn chế độ, GET login/signin chuyển303 lặp với full session thuộc store khác config. Lỗi auth/session recovery.
- Bằng chứng: reviewer tái hiện current() trả null nhưng ita_user_id còn; accessEntry thấy identity rồi lại redirect signin. Không kết nối DB.
- Sửa: ItaAuthService::current xóa access state và rotate ID/CSRF khi identity không đúng kiểu hoặc store mismatch trước returnnull. Không đổi SQL/config/permission.
- Kiểm: unit policy/session65+68 gồm wrong-store/malformed identity; browser thêm2case store mismatch có CSRF mới; auth regression29/756 đạt. HTTP dùng transport giả; host chưa chạy.
- Phạm vi: recovery full session khi chuyển store/cấu hình hoặc gặp session cũ, không suy mọi vòngredirect do cùng nguyên nhân.
# 06/11/2026 — Tóm tắt quyền phải bao phủ tài khoản quyền tùy chỉnh

- Triệu chứng: tài khoản chỉ có alert.read được phép truy cập nhưng màn xác nhận không liệt kê nhóm chức năng. Phân loại: thiếu dữ liệu trình bày theo capability.
- Bằng chứng: reviewer tái hiện hasAccess=true và summary.features=[] bằng PHP không DB; mapping chỉ có một phần nhóm quyền.
- Sửa: bổ sung nhóm cảnh báo/vòng đời/import/danh sách tài khoản/báo sự cố, không suy quyền từ role metadata. Tách kiểm tra functional grant để scope.store đơn lẻ không mở full session.
- Kiểm: unit76+82 và HTTP114 gồm alert-only/zero/scope-only/customAdmin; UI18ảnh đọc dữ liệu server. Không sửa DB/quyền đã cấp; host chưa kiểm.
- Phạm vi: summary quyền của luồng truy cập, không suy rằng mọi giao diện dùng role bị cùng lỗi.
# 10/11/2026 — Đóng form tài sản làm mất nội dung chưa lưu

- Triệu chứng/phân loại: sửa Vị trí rồi Hủy hoặc Escape đóng form ngay, mất nội dung; FE workflow.
- Bằng chứng: bài browser chờ confirm-dialog sau Hủy timeout3000ms trước sửa, dialog editor đã đóng.
- Cách sửa: snapshot FormData khi mở, so giá trị thực khi Hủy/X/Escape; xác nhận bỏ hoặc giữ nguyên; đang lưu vẫn khóa đóng.
- Kiểm: assets browser36 đạt gồm mobile, hoàn nguyên giá trị, hủy xác nhận, không POST khi bỏ và lỗi lưu giữ nội dung.
- Phạm vi: asset-editor nội bộ, không autosave và không bảo vệ reload/đóng tab; không thay DB/quyền.

# 10/11/2026 — Focus mất khi dropdown bộ lọc tải lại

- Triệu chứng: bỏ lọc bộ phận focus đúng input Tom Select ngay sau click, nhưng rơi về body sau response.
- Phân loại/nguyên nhân: FE async DOM lifecycle; loadData hủy và tạo lại select, reviewer đo được trước/sau600ms trên RAM fixture.
- Sửa: ghi nhận focus ngay trước rebuild và phục hồi về control mới chỉ khi control cũ đang được focus; áp dụng bộ phận/loại.
- Kiểm: suite assets46 gồm focus bộ phận/loại sau response, payload còn lại và reset; không DB/host.
- Phạm vi: dropdown được tái tạo khi tải danh sách; không suy thành nguyên nhân mọi lỗi dropdown gián đoạn khác.

# 10/11/2026 — Dropdown mất query và menu cũ giật focus sau refresh

- Triệu chứng: refresh catalog không đổi làm mất chữ đang gõ; sau giữ instance vẫn có menu cũ mở lại khi đã gõ ở bộ phận.
- Phân loại/nguyên nhân có bằng chứng: destroy/recreate không cần thiết; trace focus trong context test chỉ ra Tom Select _onInput delayed300ms gọi refreshOptions/open/focus sau blur. Trước refresh focus bộ phận/query Văn; sau focus category/query bộ phận rỗng.
- Cách sửa: options helper so semantic catalog rồi chỉ rebuild nếu đổi; phục hồi focus chỉ khi node cũ mất; refreshThrottle0 cho local catalog, không sửa upstream/debounce API.
- Kiểm: stability16 trên2theme3viewport, assets68 và filter25 đạt; catalog thay đổi/optgroup disabled/native fallback vẫn hoạt động.
- Phạm vi: adapter danh mục local hiện có. Không coi đây là bằng chứng mọi timeout lịch sử chung nguyên nhân; chưa host/DB hoặc remote-loader contract.
# 11/11/2026 — Scene chuyển xuống nền bị scrim của nội dung che

- Triệu chứng: ảnh3DsigninFocus gần như mất dù asset tải và stage vẫn hiện. Phân loại: FE stacking/mask.
- Bằng chứng: scene đã chuyển vào ambientparent; rootmask ngang giảm alpha bên trái, pseudo `.login-story::before` phủ toàn story bao gồm vùng stage. Screenshot trước sửa thấy ảnh mờ, computedstyles xác nhận cả hai lớp.
- Sửa: signin bỏ maskroot và storyscrim, giữ alpha mép ảnh; Focus tăng opacity/contrast tĩnh. Rà lại cả welcome/signin và formtablet.
- Verify: visibility22/layout66/steps76/contrast31 đạt; xem viewport sau scrollIntoView vì ảnh fixed trong screenshotfullpage chỉ vẽ tại viewport đang đứng.
- Phạm vi: decorative scene đã chuyển xuống ambientlayer; không suy thành lỗi mọi ảnh hoặc auth.

### 12/11/2026 — Bridge thông báo phải bao phủ dialog và node role muộn
Triệu chứng/phân loại: observer chỉ trong main bỏ status của dialog ngoài main; node asset-result tạo trước role cũng bị bỏ. Review xác định coverage và attach lặp parent/child cùng batch. Sửa: observe body có lọc topbar, theo dõi role mới và WeakSet chống attach trùng. Verify browser56 gồm externaldialog/late-role/exactone-record, UI save/mock409 thêm6 đạt. Áp dụng bridge DOM này, không suy mọi observer dự án có cùng lỗi.

### 12/11/2026 — Kiểm thời gian thật và layout sau dismiss
Triệu chứng: user upload nhưng notice không tựẩn; source UI37 không có timer, không phải cache. Thêm dismiss3000ms, reset khi tin mới, expire nguồn success/info. Review tái hiện nút history nhảy197px trên1920 do maxwidth/justify thay đổi; cố định history trong slot. Ảnh cho thấy refresh bị radius containerclip; bỏ overflowclip roottransparent. Verify timers52 + regression65 + cornerhit24 đạt. Không suy rằng mọi lỗi upload do source.


### 13/11/2026 — Dialog mới không được làm dừng danh sách tài khoản
Triệu chứng: user thấy bảng trống/bộ lọc nằm dưới sau upload. Tái hiện bằng JS mới + HTML bỏ user-delete-dialog: null.addEventListener, 0 hàng/filterAfterTable=true. Nguyên nhân có bằng chứng ở local: gắn listener bắt buộc trước init account nên partial thiếu làm dừng module. Sửa: tái tạo dialog DOM tĩnh khi thiếu và bump cache key; không nới guard server. Kiểm: cùng fixture errors=[]/3 hàng/filterBefore; browser 322 checks đủ/thiếu markup, 2 theme/3 widths/2 chế độ quyền đạt. Phạm vi: hỗ trợ rollout HTML/JS lệch; chưa chứng minh nguyên nhân cache cụ thể trên host. ACCOUNT_DELETE_COMPAT_20261113.md.


### 13/11/2026 — Không coi mọi user_id là cùng loại liên kết khi xóa
Triệu chứng: host chặn dc_pm_import_results. Đối chiếu source xác nhận bảng này có history completed và batch resume bỏ qua terminal; kết quả LEFT JOIN đọc được khi tài khoản mất. Generic guard chặn đúng theo chính sách cũ nhưng chưa phân loại history/grant/business. Theo gate mới, giữ terminal+completed, vẫn chặn pending/failed/FK; dọn riêng EMPLOYEE PM grants và khóa import bằng đúng lock writer, giữ version và business refs. Verify PHP115 x2 + legacy2, hồi quy77/756/19, không DB. Phạm vi ngoại lệ chỉ PM import đã kết thúc; không tự bỏ qua mọi bảng lịch sử hoặc nới guard khác.


### 16/11/2026 — Kiểm role mode độc lập với bản MOCK capability
Triệu chứng: Admin IT host chỉ thấy phân quyền/xóa trong khi MOCK có đầy đủ. Đối chiếu: UI và service khóa tạo/profile/reset/revoke theo cờ capability; role cao nhất không bật rollout. Theo gate duyệt, role mode có luồng riêng đúng role/preset/version, không dùng permission table hoặc fake provenance. Verify PHP role45/profile92 và cap139/83, browser252 đủ 2mode/2theme/3widths; không DB/host. Áp dụng nhóm quản lý tài khoản này, không tự bật flag toàn hệ thống.

### 16/11/2026 — Đọc script QA trước khi chạy, kể cả tên checks
Một lần gọi nhầm ita_phase02_checks.php: đây là integration có reset fixture, không phải pure test. Script chờ handshake tới 127.0.0.1:18767, đã xác minh cổng do Node RAM mock nắm và dừng đúng PHP PID trước SQL. Không tính PASS. Lần sau đọc entrypoint, đích kết nối và thao tác ghi trước khi gọi; chỉ script transport giả/read-only đã đối chiếu mới chạy theo mặc định. Không suy từ tên file, local hoặc schema QA rằng đã được phép ghi DB.


### 16/11/2026 — Metadata rỗng không chứng minh không có liên kết
Triệu chứng/rủi ro source: INFORMATION_SCHEMA chỉ hiện các bảng connection được phép thấy; runtime hạn chế có thể bỏ sót PM/business dependencies khi xóa. Chưa chứng minh host bị cấu hình như vậy. Theo gate duyệt, thêm proof direct schema/global SELECT từ connection, chặn grant không chứng minh/partial revoke và recheck trước native DELETE. Không log grant/auth clause. Grant28/deletion128x2/browser376 đạt bằng pure/fake transport; chưa DB thật. Không tổng quát thành kiểm mọi grant qua role hoặc coi mock là chứng minh DB engine/visibility thật.

### 20/11/2026 — Giữ instance biểu đồ cho đến khi nhận số liệu mới

Triệu chứng: làm mới Tổng quan thất bại, bảng và timestamp cũ còn nhưng chart biến mất. Phân loại: FE lifecycle. Tái hiện bằng JS trước sửa và response 503: số SVG từ 3 về 0. Nguyên nhân: load() dispose chart trước fetch. Sửa: chỉ dispose khi render response mới hoặc rời view; giữ nguyên instance khi đọc lỗi. Browser local 44 checks xác nhận instance/timestamp còn sống, nút mở lại và không ghi dữ liệu; hồi quy phân trang/3 role 44 checks đạt. Phạm vi: ECharts Tổng quan; không suy thành nguyên nhân lỗi dữ liệu host.
