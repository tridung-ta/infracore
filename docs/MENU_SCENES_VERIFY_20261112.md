# F18.UI35 — Hiệu ứng riêng từng chức năng

Theo user, giữ nguyên menu UI34; chỉ thay bộ chuyển cảnh. Module motion/ita-menu-scenes.js gán preset cố định, không random:

| Chức năng | Kiểu |
|---|---|
| Tổng quan | Vòng tròn iris |
| Tài sản | Màn gập shutter |
| Import/Export | Mảnh mosaic thu nhỏ |
| Phân bổ/thu hồi | Tách hai cánh |
| Cảnh báo | Khối kim cương xoay tan |
| Giấy phép | Lá dọc lật |
| Bảo trì/hỗ trợ | Mảnh đan lật xen kẽ |
| Vòng đời | Bốn vòng tròn xoay tan |
| Tài khoản | Mở hai trang sách |
| Nhật ký | Hòa tan theo ô |
| Dự báo | Các lá quạt |
| Báo cáo | Rèm ngang lật |
| Hạ tầng mạng | Các nhánh mạch rút |
| QR/kiểm kê | Ô bàn cờ lật |

Chỉ overlay trang trí transform/opacity; không dịch/scale main, không screenshot dữ liệu hay thay route/API. Cùng preset trong Command/Focus, 380ms + stagger tối đa80ms, max24tiles desktop/12mobile (rèm8). Giữ reduced/global-off/modal guards và hủy theo thao tác/lifecycle. Sidebar/controller cuộn/style menu không đổi.

Verify: node --check module/controller đạt. Playwright local RAM18767 assetday12: tests/ita_menu_scenes_browser.js 351 đạt (14preset ×2theme ×3width1366/768/390; tên riêng, inert, main đứng yên, tile budget, cleanup, rapid/reduced/overflow, không JS error); tests/ita_menu_shutter_browser.js 46 đạt cho Tài sản và resize/global-off. Tổng397. Các suite legacy shutter/variants cập nhật về preset Tài sản; fluid test nới stagger đúng contract mới80ms, không bỏ kiểm an toàn. Xem ảnh midpoint iris/checker/book bằng probe pause nguyên tử; ảnh chụp sau nhiều assertion trước đó đã hết hiệu ứng nên không dùng làm bằng chứng midpoint. Review độc lập không blocker, không tự chạy browser.

Giới hạn: local fixture, không DB/host/GPU thiết bị thật; chuyển scene không chứng nhận toàn bộ nghiệp vụ. Không sửa menu hay auth. ZIP trước chưa chứa UI35.
