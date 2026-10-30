# Phase14 UI Libraries — Bàn giao source/local, 30/10/2026

Đã triển khai FE trên `feature/ita-ui-libs`. Mốc kiểm thư viện ban đầu: `f4a49aa6b4fc24291116e1b21f21f417747ab643`. Sau đó user duyệt chữ và source đã cập nhật8đoạn trong3template; xem PHASE14_APPROVED_COPY_VERIFY/PROGRESS cho commit và kiểm mới. Inventory33file vẫn chỉ tham chiếu mốc cũ, không phải hash source cuối hiện tại. Chưa đóng gói/upload/push/merge; chưa Apache/host/DB. Đây không phải gói cập nhật tích lũy cho host hoặc bản cài độc lập.

## Yêu cầu → thay đổi → commit

| Yêu cầu | Kết quả source/local | Commit |
|---|---|---|
| Bootstrap Icons font, upstream nguyên byte |1.13.1, sidebar/topbar, WOFF2 thật, không request WOFF|`bbf07a0`|
| Tom Select thử4ô/ngưỡng>8 |2.4.3 standalone/themeBS5, native validation/reset, giữ payload, destroy/reinit|`313639f`|
| Mở rộng sau pilot |10bộ lọc, giữ query/value qua render, danh sách ngắn native|`3374fba`|
| Swiper đúng2vị trí |11.2.10, loginfade/autoplaypause/staticreduced; modal shown/update/hide/hidden/a11y|`bee5c0f`|
| KhôngGSAP; scrollnative |IO/rAF/WAAPI dùng ItaMotion, once/node, cleanup; không bảng/form|`f4a49aa`|
| CSP/datafont |font-srcself trực tiếp trong ita.module; rawSwiperCSS1datafont gâywarning, runtimeCSS dẫn xuất bỏ đúngfontface; source/hash được giữ|`bee5c0f`|
| Lưu trữ |Output .tools/.tmp đãignore trong D:/InfraCore; validator chặn mọi cấp thư mục|icons + commit hồ sơ/validator chứa tài liệu này|
| F11.5 |Allowlist33file theo source cố định, manifest dependency và contract; không ZIPthật|commit hồ sơ chứa tài liệu này|

Các nhóm nghiệp vụ bắt buộc của dự án không được nghiệm thu lại toàn bộ trong nhiệm vụ FE này. Không đổi PHP/SQL/.htaccess hoặc quy tắc quyền server; không tuyên bố10yêu cầu dự án đã đạt trên host từ các test mock.

## Bằng chứng kiểm

Lệnh browser chung: `& .tools/pw-ui.ps1 -s=ita-ui-qa run-code --filename=<test>`; toàn bộ log mới ở `.tmp/`. Các test cũ có screenshot path `.playwright-cli/` sẵn trong workspace; không di chuyển/xóa file sẵn có ngoài workspace.

| Nhóm | Kết quả thật | Giới hạn |
|---|---|---|
|Icons|27browser,14Smartylogin+layout|Node sourceCSP, không Apache |
|Tom pilot|22adapter,30asset,70ticket,35handover,18PDF transport|API mock; không auth/DB/PDF thật |
|Tom filters|32adapter,30asset,63lifecycle,42forecast,9dashboard|Chưa tích hợp9option thật đồng đều ở mọi màn |
|Swiper|37browser,14Smartylogin+layout|Đã xem ảnh; noCSPwarning trên policy source, không headerhost |
|Scroll|9browser,21coremotion,22screens; lifecycle63/forecast42/Swiper37 hồi quy|Targetgiả cho kiểm IO; API mock cho nghiệp vụ |
|Dependency|51checks pinnedasset/derivedCSS|SRI chính thức đã kiểm lúc tải; SHA256 tự tính từ artifact |
|F11.5 validator|74checks syntheticZIP trong RAM|Không tạo ZIPứng dụng hoặc extract/deploy |
|Fixed source allowlist|Contract SHA/size từ Git source và dependency manifests|Không kiểm ZIPthật/FTP/hashhost |

Hồ sơ chi tiết: PHASE14_UI_ICONS_VERIFY, PHASE14_UI_TOM_VERIFY, PHASE14_UI_TOM_FILTERS_VERIFY, PHASE14_UI_SWIPER_VERIFY, PHASE14_UI_SCROLL_VERIFY. Review Agent từng nhóm không phát hiện lỗi actionable; detector trả[] ở các vùng đổi đã kiểm.

Lượt xác nhận tích hợp cuối trên source cố định: Icons27 + Tom pilot22 + filters32 + Swiper37 + scroll9 = **127 checks browser đạt**, không thay đổi source giữa các bài. Contract inventory80, asset51 và validator74 đều đạt; review F11.5 không phát hiện thiếu dependency hoặc mở rộng payload ngoài phạm vi.

Test selector sửa: phase03 category/department/filter-category → TS controls/dropdown; phase05 recipient → TS và đo wrapper; phase07 technician → TS. Fixture tăng9lựa chọn; không nới/xóa assertion quyền/CSRF/version/payload. Phase12screens đổi cơ chế probe forecast sang IOonce, không đổi selector/bảo mật. Các sửa selector được liệt kê trong hồ sơ từng nhóm.

Lượt bàn giao ban đầu còn thiếu hai bài do ERR_CONNECTION_REFUSED/ECONNREFUSED. Hậu kiểm30/10: `ita_user_filters_browser.js` đã chạy nguyên bài trên preview18767, **12checks đạt, Node/RAM, không DB**; log tại `.tmp/phase14-preview18767/ita_user_filters_browser.out.log`. `ita_phase02_browser.js` vẫn **chưa chạy**, chờ HTTP18769 và DBlocal được user xác nhận riêng; không đổi URL/assertion để che thiếu môi trường. Xem bảng trạng thái mới nhất ở PROGRESS.

## F11.5 — allowlist và kiểm ZIP về sau

`PHASE14_UI_RUNTIME_ALLOWLIST.json` là **DELTA33file chỉ để đối chiếu source**, hash/size từ Git sourcef4a49aa. `base_commit=78584b5` chỉ là mốc tính chênh lệch; **commit nền phát hành/host chưa chốt** (`release_base_commit=null`). Không dùng delta33file để đóng gói upload hoặc coi là manifest đầy đủ của runtime. `approved_for_upload=false`.

Khi user giao đóng gói thật: chốt commit cuối cùng tại thời điểm đó và nền/dependency đã duyệt, dựng **gói CỘNG DỒN** từ source cố định cùng đầy đủ dependency runtime, rồi tạo manifest **toàn bộ runtime** theo đặc tả F11.5. Phải kiểm dependency closure, file có sẵn ở nền và thư viện không đổi chứ không chỉ33file mới. Không lấy workingtree, không chỉ ghép delta vào host không rõ nền, không tự coi f4a49aa là commit release cuối. Dependency version/path/hash phải khớp provenance đã duyệt; rawCSS Swiper chỉ tham chiếu source, runtime dùng bản dẫn xuất. Chưa dựng gói hoặc tạo ZIP trong nhiệm vụ này.

Loại .tools/.tmp/tmp/tests/scripts/MOCK/preview/cache/profile/log/tgz/secret khỏi gói. Validator path đã bổ sung .tools/.tmp ở mọi cấp, không chỉ root. Khi có nhiệm vụ đóng gói mới, ZIP cộng dồn phải đúng tập file/manifesttoànruntime đãreview, không thiếu/font hoặc extrafile, CRC/size/SHAđúng, không pathtraversal/link/duplicate/casecollision; kiểm dependencyCSS/JS. Các testZIP hiện tại chỉ dữ liệu giả trongRAM. Không sử dụng trực tiếp manifest delta làm reviewed_manifest cho ZIP phát hành thật.

## Checklist user thực hiện sau

- [ ] Cài Laragon theo lựa chọn của user tại D:/laragon; xác nhận vhost HTTPS loopback trỏ đúng source. Agent không tự cài/sửa server.
- [ ] **Kiểm Apache: chưa chạy** — rewrite/ita_mode/AllowOverride/HTTPS/certificate.
- [ ] Kiểm GET/HEAD CSS/JS/WOFF2 trên host không trả HTML/login/redirect; `.woff2` có `font/woff2`.
- [ ] Kiểm HTML ITA thực có font-srcself, không CSP khác chặn font; Console không cảnh báo; NetworkkhôngWOFF/datafont/ảnhngoài.
- [ ] SVGfile nếu user duyệt riêng sau này: allowlist ở cả2lớp, MIME `image/svg+xml`. Hiện SVGinline, không mở extension.
- [ ] DBlocal chỉ chạy sau xác nhận riêng schema theo LOCAL_RUN; chưa cần cho kiểm asset/UI.
- [ ] Chỉ khi user giao riêng mới chuẩn bị gói/ZIPthật và checklist uploadFileZilla/rollback; user tựdeploy. Không suy quyền từ commit local.

Rollback source về nền phù hợp bằng commit phục hồi được review, đồng bộ template/adapter/vendor dependency; không xóa dữ liệu/schema hoặc reset lịch sử làm lối tắt. Chưa thực hiện rollbackhost.
