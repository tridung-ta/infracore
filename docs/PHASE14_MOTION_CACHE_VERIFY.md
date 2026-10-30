# Phase 14 — Cache key motion CSS dùng chung

Layout và login cùng dùng `/assets/ita/css/ita-motion.css?v=20261030-motion1`. Key mới khác `20261021-life-ui2` và `20261023-12`; giữ query `v` để bust cache theo phiên bản. Không sửa nội dung `ita-motion.css`, không đổi script/motion flag hoặc chữ đã duyệt ở commit trước.

Kiểm thực:

- `python -B -X utf8 .tmp/update-motion-cache.py`: đổi đúng một href ở mỗi template.
- `.tmp/render-ui.php` render Smarty thật đạt; `tests/ita_login_render.php`:14checks đạt.
- `& .tools/pw-ui.ps1 -s=ita-copy run-code --filename=.tmp/phase14-motion-cache-browser.js`:9checks đạt. Browser thực yêu cầu key mới trên cả hai trang, không key cũ; HTTP200/text/css; body cùng file CSS, không HTML.
- `tests/ita_ui_swiper_browser.js`:37checks hồi quy sau đổi key đạt.
- Diff source của commit cache chỉ thay2href, CSS không đổi; diff-check/review ghi kết quả ở PROGRESS.

Fixture Node dùng Cache-Control no-store để kiểm request URL và transport, **không chứng minh cache header/304/CDN trên Apache/host**. Cache bust thực tế trên host vẫn cần checklist Apache: reload bỏ cache kiểm URL mới, sau đó kiểm caching theo header hiệu lực. Không khẳng định đã nghiệm thu Apache.

Checklist Apache đã gộp hai dòng motion CSS thành một URL chung; các bản ghi trước về22URL là lịch sử trước khi gộp. Không tạo ZIP, sửa PHP/DB/.htaccess hoặc server config; inventory delta33sourcef4a49aa vẫn chỉ tham chiếu cũ, không dùng upload.
