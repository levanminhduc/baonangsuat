# Knowledge — bẫy và mẹo của repo này
<!-- Thứ KHÔNG hiển nhiên từ code mà người hay agent mới sẽ vấp: cách chạy local, test hay chập chờn, thứ tự bắt buộc, phụ thuộc ngầm, lệnh hay dùng.
     Mỗi mục 1–2 dòng: - [module] điều cần biết — bằng chứng (path hoặc lệnh) · nguồn · ngày
     Tối đa khoảng 80 mục. /sync gộp mục trùng và đánh dấu ?stale khi bằng chứng không còn.
     Quy ước code thuộc về CLAUDE.md. Bản đồ thuộc về SYSTEM.md. Lý do thuộc về DECISIONS.md.
     Ví dụ:
     - [test] `pnpm test` cần Redis chạy sẵn ở cổng 6379, thiếu thì treo 30 giây rồi fail khó hiểu — docker-compose.dev.yml · B-003 · 2026-11-14
-->

## Chạy và môi trường
- [env] Config DB và whitelist admin nằm NGOÀI repo: `C:/xampp/config/db.php`, `C:/xampp/config/admin_whitelist.php` (whitelist rỗng/thiếu → mọi admin vào admin.php) — app/Support/Database.php, app/Auth/Auth.php:471 · brain-init · 2026-11-14
- [env] Bắt buộc có repo authV2 nằm cạnh (`../authV2/bootstrap.php`), kể cả khi chạy test CLI — bootstrap/app.php · brain-init · 2026-11-14
- [env] `vendor/` gitignored → `composer install` trước; Tailwind dist gitignored → `tools\build-css.bat` (các trang hiện vẫn nạp Tailwind CDN) — .claude/rules/tailwind-js.md · brain-init · 2026-11-14
- [env] 3 DB: `mysqli` (user, user_permissions), `nang_suat` (dữ liệu), `quan_ly_nhan_su` (HR, chỉ đọc) — AGENTS.md · brain-init · 2026-11-14
- [env] Kết nối thứ 4 tuỳ chọn: Postgres datchi qua key `datchi_pg` trong db.php + ext pdo_pgsql. Apache local = Laragon php 8.3.28 (php.ini đã bật pdo_pgsql); PHP CLI = XAMPP 8.2 chưa bật → `php -d extension=pdo_pgsql` — app/Support/Database.php · F-015 · 2026-11-14
- [env] pdo_pgsql nối `connect_timeout` từ PDO::ATTR_TIMEOUT (mặc định 30) sau DSN → `connect_timeout` trong DSN vô hiệu; đo 21s → 3s khi đặt ATTR_TIMEOUT — app/Support/Database.php · F-015 · 2026-11-14

## Test và build
- [test] `php tests/php/run.php [filter]` — runner tự viết, chạy `tests/php/*_test.php` (32 test, pass ở 9765f3d), gồm structure_test khoá kiến trúc — tests/php/run.php · brain-init · 2026-11-14
- [test] `php tools/smoke.php` cần web server local ở http://localhost/baonangsuat; `--cookie=<HTSSOSESSID>` chỉ gọi GET; baseline-auth.json chứa dữ liệu thật → gitignored, không commit — tools/smoke.php, .gitignore:40 · brain-init · 2026-11-14
- [test] Gate mọi commit chạm PHP: php -l toàn bộ + `vendor/bin/php-cs-fixer fix --dry-run` (0 file) + unit + smoke — .claude/rules/refactor-verification-gates.md · brain-init · 2026-11-14
- [test] `tests/*.php` ở gốc tests/ (test-import-*, verify-import…) và `tests/router.spec.js` (Playwright, repo không có package.json) là script tay cũ, không nằm trong runner — tests/ · brain-init · 2026-11-14
- [test] Thao tác ghi (POST/PUT/DELETE, import confirm) không chạy bằng phiên thật; để user thử tay — .claude/rules/refactor-verification-gates.md · brain-init · 2026-11-14

## Bẫy trong code
- [obsolete F-017: `.gitattributes` eol=lf] [git] `core.autocrlf=true` → nhiều file checkout CRLF: `php-cs-fixer --dry-run` báo hàng loạt file (false positive), Edit tool không khớp chuỗi nhiều dòng (sửa bằng script newline=''), smoke lệch hash body asset. Kiểm file mới: `--config=.php-cs-fixer.dist.php --path-mode=intersection <files>` — F-015 · 2026-11-14
- [js] Ô nhập grid là lũy kế tại mốc: tổng báo cáo = số ở mốc muộn nhất đã nhập (grid.rowTotal, calculateLuyKeThucTe), KHÔNG SUM các mốc — public/assets/js/modules/grid.js:174 · F-015 · 2026-11-14
- [php] `NangSuatService::updateHeader` mặc định so_lao_dong/ctns = 0 khi thiếu → mọi PUT header phải gửi lại cả hai — app/Services/NangSuatService.php · F-015 · 2026-11-14
- [php] `JsonResponse` final + strict_types; service trả mảng có `status` thì controller bóc ra làm HTTP status (BaoCaoController::withStatus, PoSubartController::toResponse) — F-015 · 2026-11-14
- [test] Test route thật: `(new Router(require BNS_ROOT . '/config/routes.php'))->match($method, $path)` → [status, route, params]; filter runner là substring tên file — tests/php/router_test.php · F-015 · 2026-11-14
- [obsolete F-018: API_BASE lấy từ modules/config.js ← meta bns-base; admin-api.js đã xoá] [js] `API_BASE = '/baonangsuat/api'` hard-code trong api.js, admin-api.js, admin/import.js, login.js — AGENTS.md · brain-init · 2026-11-14
- [admin] `GET /api/admin/lines` có side-effect: đồng bộ LINE từ `quan_ly_nhan_su.phong_ban` (INSERT line mới) mỗi lần gọi — app/Services/AdminService.php:41 · brain-init · 2026-11-14
- [db] migrations đánh số trùng (hai file 010_) và thiếu 007/008; không có tool chạy migration, áp tay — database/migrations/ · brain-init · 2026-11-14
- [php] Không bật strict_types cho code cũ (chỉ app/Http/ có); đừng thêm khi sửa bug vì đổi hành vi so sánh — .claude/rules/psr12-code-style.md · brain-init · 2026-11-14
- [bootstrap] Không đặt timezone ở bootstrap; chỉ navbar đặt Asia/Bangkok cho trang, API dùng mặc định php.ini — bootstrap/app.php · brain-init · 2026-11-14
- [http] Không thêm `RewriteBase` vào .htaccess gốc (phải chạy cả localhost/baonangsuat lẫn vhost) — docs/adr/0001-single-entry-point-path-based-urls.md · brain-init · 2026-11-14
- [http] CORS `Access-Control-Allow-Origin: *` là rủi ro đã biết, giữ để tương thích — app/Http/Cors.php · brain-init · 2026-11-14

## Khác
- [css] Tailwind v4 lệch v3 ở: bảng màu oklch, line-height dạng tỉ lệ, selector `space-x/y`, preflight xoá nền input + opacity select disabled + padding ô ngày. Đã vá trong `src/v3-*.css`; nâng Tailwind phải so lại computed style — public/assets/tailwind/src/ · F-016 · 2026-11-25
- [css] `@utility` trùng tên built-in thì cả hai cùng sinh; muốn thay built-in: `@source not inline()` rồi viết CSS thường — src/v3-space.css · F-016 · 2026-11-25
- [css] style.css định nghĩa `.modal`, `.line-list`, `.login-*` (`.hidden` đã chuyển sang `src/app.css`, F-019); bundle áp cho MỌI trang nên view mới đừng dùng lại tên đó — public/assets/css/style.css · F-016, F-019 · 2026-11-27
- [fe] components/confirm-modal.php dùng chung; `showConfirmModal`/`confirmDialog` (utils.js) tự gắn listener khi mở, gỡ khi đóng. Gốc `.modal` tự mang `data-action="close-modal"` → handler đóng phải kiểm `e.target === el || !el.classList.contains('modal')` — public/assets/js/modules/utils.js · F-016, F-018 · 2026-11-26
- [fe] API trả `session.vai_tro` (không có `role`); `role` chỉ có ở bản ghi user của tab Quyền — app/Auth/Auth.php:72 · F-016 · 2026-11-25
- [test] Kiểm trang đã đăng nhập không cần cookie: PHP built-in server + phiên giả (reflection vào Auth) + `BNS_DB_CONFIG` trỏ DB `*_test`; DB test thiếu bảng HR (`phong_ban`, `nhan_vien`, `user`) nên tab LINE/User cần bảng giả — tests/php/support/db.php · F-016 · 2026-11-25
- [tool] Git Bash đổi pattern `rg` bắt đầu bằng `/` thành đường dẫn Windows: viết `[/]baonangsuat` · F-016 · 2026-11-25
- [tool] `.gitignore` phải neo `/vendor/`; `vendor/` trần nuốt luôn public/assets/vendor · F-016 · 2026-11-25
- [obsolete F-017: `.gitattributes` eol=lf] [php] cs-fixer báo cả file khi working tree là CRLF (autocrlf); chạy `fix` đổi sang LF là đủ, git không ghi nhận thay đổi · F-016 · 2026-11-25
- [git] `.gitattributes` ép LF cho mọi file text (chỉ `*.bat` CRLF); ép lại working tree: `git rm -r --cached .` rồi `git reset --hard` chạy HAI lệnh riêng — gộp `&& git reset -q --hard` từng để index rỗng dù rc=0; kiểm `git ls-files | wc -l` · F-017 · 2026-11-25
- [css] Tailwind v4 tự dò source cả repo ngoài các `@source` → build lại nhặt class từ `.brain/*.md` (`bg-[#…]`, `p-[30px]`), dist lệch bản commit; build xong phải soát `git diff dist/app.css` · F-017 · 2026-11-25
- [test] Chuyển/xoá đường dẫn có trong `tests/smoke/urls.txt` → sửa urls.txt + `php tools/smoke.php --update` cùng bước; `baseline-auth.json` (local) cần `--cookie=<HTSSOSESSID> --update` riêng · F-017 · 2026-11-25
- [tool] Bash tool: backslash trong python heredoc bị gộp (`\\b` → `\b`) nên sửa byte không ăn; viết script ra file (scratchpad) rồi chạy · F-017 · 2026-11-25
- [js] Module nạp bằng thẻ có `?v=` mà module khác `import` không `?v=` → trình duyệt chạy 2 instance (2 listener, 2 đồng hồ). Layout nạp `modules/nav.js` không `?v=` + cờ `data-bns-sidebar-ready` — views/layouts/app.php:37 · F-018 · 2026-11-26
- [tool] `cmd //c tools\build-css.bat` từ Git Bash mất `\`; chạy thẳng `tools/tailwindcss.exe -i public/assets/tailwind/src/app.css -o public/assets/tailwind/dist/app.css --minify` · F-018 · 2026-11-26
- [test] Phiên giả cho kiểm trình duyệt: tạo bảng giả `phong_ban`, `nhan_vien`, `user`, `user_permissions` trong `nang_suat_test`, không thì `/api/admin/lines` 500; đổi LINE qua `$_SESSION['bns_line']` · F-018 · 2026-11-26
- [test] Một `?>` trong comment `//` của file test PHP kết thúc chế độ PHP → lỗi parse "Unclosed '{'" — tests/php/ · F-018 · 2026-11-26
- [datchi] Repo datchi thật: `D:/HoaThoDienBan/VueJS/project-datchi` (bản `D:/VueJS/project-datchi` không có git, cũ). `sub_arts` = (style_id, sub_art_code), UNIQUE phân biệt hoa/thường, KHÔNG có số lượng, không gắn PO; chỉ tạo được qua import Excel `POST /api/sub-arts/import` (quyền `thread.types.edit`), không có API thêm/sửa/xoá lẻ; subart ↔ PO chỉ suy ra qua `thread_order_items` — server/routes/subArts.ts · spike PO-subart · 2026-11-27
- [datchi] Xuất kho datchi (issuesV2 `validateSubArtId`): mã hàng có ≥1 dòng `sub_arts` → BẮT BUỘC chọn subart, không có → cấm chọn; ô subart ở FE chỉ hiện mã trùng tiền tố tên màu đã đặt (`'<subart> - ...'`). Thêm subart đầu tiên cho một mã hàng sẽ đổi hành vi xuất kho của mã đó bên datchi — server/routes/issuesV2.ts:601, src/pages/thread/issues/v2/index.vue:289 · spike PO-subart · 2026-11-27
- [css] Bộ nén Tailwind v4 gộp các rule cùng selector và làm mất `!important` của rule đứng trước: dist ở 4e2fdbc chỉ có `.hidden{display:none}` dù style.css khai `!important` → rule id (`#editorContainer`, `#tabContentInput`) thắng `.hidden`. Mỗi selector chỉ khai một chỗ; kiểm bằng dist, không bằng source — public/assets/tailwind/dist/app.css · F-019 · 2026-11-27
- [css] Đổi inline style sang utility: utility (1 class) thua rule CSS tay có specificity cao hơn (`.report-table td`, `.bns-entry-table .is-stick-r`) → phải soát cascade từng chỗ, thua thì thêm rule có tên. Bằng chứng: ô "Chưa có báo cáo" mất padding 30px (verifier R1) — public/assets/js/modules/nhap/report-list.js:105 · F-019 · 2026-11-27
- [test] So computed style: phải có trạng thái RỖNG (danh sách không có dòng) và gọi `getAnimations().finish()` trước khi đo (timeline animation của tab Playwright có thể đứng, modal kẹt opacity 0); xoá local/sessionStorage giữa các bước (sidebar thu gọn lưu lại) — tools/computed-style-dump.js · F-019 · 2026-11-27
- [test] Mốc "trước" cho so computed style: `git worktree add --detach <tmp> HEAD` + PHP built-in server thứ hai → chụp thêm trạng thái bất kỳ lúc nào, không phải stash. Worktree cần `vendor/` và thư mục `authV2` kề bên (junction) · F-019 · 2026-11-27
- [test] `tests/php/run.php` nạp mọi `*_test.php` vào một tiến trình → tên hàm helper phải duy nhất giữa các file (tiền tố theo file) — tests/php/css_structure_test.php · F-019 · 2026-11-27
- [css] `.btn-primary:hover` vốn đã là `#0f2a66` trong dist cũ; chỉ `.bg-navbar-theme:hover` còn `#0e255c` — sau F-019 cả hai dùng `--color-primary-dark` · F-019 · 2026-11-27
- [css] `.bns-dialog` vẫn mang class cũ `.modal` (đóng bằng nền) và có z-index 100; lớp nào phải nổi trên hộp thoại cần utility z > 100 (confirm 1100, loading 1200, toast 1300). Bằng chứng: confirm z-60 bị che khi mở từ trong hộp thoại (verifier R1) — public/assets/css/ui.css:178, components/confirm-modal.php:1 · F-021 · 2026-11-28
- [fe] `history.js` chọn phần tử bằng chuỗi class `.bg-white.p-4.rounded-lg.shadow-sm.mb-4` → `views/nhap-nang-suat.php:52` phải giữ `rounded-lg` dù quy tắc bo góc 2px · F-021 · 2026-11-28
- [test] View Transition giữa các trang bị Chromium huỷ ("ViewTransition opt-in disabled") trên `php -S` (đơn luồng) khi trang nạp ≥ 3 script; cùng trang đó trên server đa luồng (`python -m http.server` với bản sao tĩnh) chạy 3/3. Muốn thử hiệu ứng: dùng Apache hoặc bản sao tĩnh, đừng kết luận từ `php -S` · F-021 · 2026-11-28
- [env] `C:/xampp/config/admin_whitelist.php` (ngoài repo, `Auth.php` include) có BOM UTF-8 → BOM in ra trước `<!doctype>`, body là flex nên thành một khoảng ~21px phía trên thanh trên ở admin. Harness thử phải lọc BOM (`ob_start`) · F-021 · 2026-11-28
- [tool] `tools\build-css.bat` không gọi được qua `cmd //c` từ Git Bash (đường dẫn bị đổi); chạy thẳng `tools/tailwindcss.exe -i public/assets/tailwind/src/app.css -o public/assets/tailwind/dist/app.css --minify` · F-021 · 2026-11-28
- [css] Biến `--bns-primary-light` và các biến `--bns-*` phụ khai ở `entry.css`, không ở `layout.css`; `ui.css` dùng lại chúng · F-021 · 2026-11-28
