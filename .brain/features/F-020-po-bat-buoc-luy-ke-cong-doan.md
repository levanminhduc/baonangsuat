# F-020 PO bắt buộc, lũy kế công đoạn theo PO, công đoạn không làm, hàng chờ LINE, cấu hình PO cho ban lean
Status: APPROVED   <!-- người dùng duyệt 2026-11-27; chạy sau F-019 và F-021 -->
Related: F-015 extends (PO/subart, lũy kế PO) · F-002 extends (tạo báo cáo, lưới nhập) · F-011 extends (bulk-create) · F-013 extends (quyền) · F-019 đụng cùng file FE (xem mục 5)
Complexity: hard   <!-- migration 5 bảng, đổi contract tạo báo cáo, ghi sang DB ngoài, sửa snapshot có khoá, xuyên 8 module -->
Risk: high   <!-- phân quyền mới + ghi vào Postgres datchi -->
Session model: fable

## 1. Problem & goal
Chuyền may theo đơn: PO → mã hàng (→ subart). Hiện PO là tuỳ chọn, lũy kế PO chỉ có ở công đoạn thành phẩm,
routing cứng theo mã hàng + LINE, và LINE không biết hôm nay may đơn nào tiếp theo.
Xong khi:
- Báo cáo mới luôn có PO; chọn theo thứ tự PO → mã hàng → subart.
- Lưới nhập cho thấy từng công đoạn đã làm bao nhiêu trên tổng SL của PO (xuyên ngày, mọi LINE) và còn lại bao nhiêu.
- Công đoạn mà một PO không làm thì bỏ được (ban lean khai trước, hoặc tổ trưởng bỏ ngay trên chuyền) và thêm lại được, không ai phải vào DB.
- Ban lean (không cần quyền admin) cấu hình PO ở một màn: SL subart, thêm mã subart, công đoạn không làm, hàng chờ của từng LINE.
- LINE thấy hàng chờ, mở phiếu theo thứ tự hoặc tự chọn, chuyển qua lại giữa các phiếu mà không mất số đang nhập.

## 2. Scope
- In:
  - PO bắt buộc khi tạo báo cáo (đơn lẻ và hàng loạt). Subart: bắt buộc hay không là cấu hình theo PO–mã hàng.
  - Modal tạo: PO (ô gõ-tìm) → mã hàng của PO → subart → "Công đoạn n/m · Sửa".
  - Lũy kế theo công đoạn, khoá cộng = PO + mã hàng (+ subart nếu báo cáo có subart), cộng mọi LINE.
  - Danh sách "công đoạn không làm" theo PO–mã hàng: phạm vi mọi LINE (ban lean) hoặc một LINE (tổ trưởng); bỏ / khôi phục trên báo cáo nháp; nhật ký.
  - Chốt PO (theo PO + mã hàng + subart): gợi ý khi mọi công đoạn đủ số; đã chốt thì không tạo thêm báo cáo; mở lại được.
  - Quyền mới `cau_hinh_po`; trang mới `cau-hinh-po.php` thay tab admin "SL Subart".
  - Thêm mã subart từ baonangsuat, ghi vào `sub_arts` của datchi (cách A), có cảnh báo + xác nhận.
  - Hàng chờ PO của LINE do ban lean xếp; thanh phiếu trên màn nhập.
  - Mất kết nối datchi: vẫn tạo được báo cáo với bộ PO–mã hàng–subart LINE đã dùng hoặc đang trong hàng chờ.
- Out (cố ý không làm):
  - Sửa / xoá mã subart đã tạo (xử lý bên datchi). Đổi tên subart.
  - Thêm công đoạn mới hoặc đổi thứ tự công đoạn riêng cho một PO (chỉ bớt).
  - Lưu SL subart sang datchi (D-003 giữ nguyên).
  - Bắt báo cáo cũ không PO phải gắn PO; chuyển dữ liệu cũ.
  - Chặn nhập vượt SL (chỉ cảnh báo).
  - Duyệt yêu cầu bỏ công đoạn (tổ trưởng tự bỏ, có nhật ký).
  - Kế hoạch theo ca cho hàng chờ (hàng chờ theo PO; ngày là tuỳ chọn, xem AC8).

## 3. Acceptance criteria
Tên cụ thể kèm vị trí trong code hiện tại (Explore 2026-11-27).

**AC1 — PO bắt buộc, thứ tự PO → mã hàng → subart** (modal `#createModal` views/nhap-nang-suat.php:141-188; `BaoCaoService::createBaoCao` app/Services/BaoCaoService.php:40; `chuanHoaPoSubart` app/Services/BaoCaoPoService.php:19)
- Given datchi kết nối được When gõ "00" vào ô PO Then danh sách PO chưa huỷ có số chứa "00" (tối đa 50) kèm khách hàng.
- Given chọn PO A có mã X (10.000) và Y (2.000) Then ô mã hàng chỉ có X, Y kèm SL; PO có một mã thì tự chọn.
  Mã chưa có trong bảng `ma_hang` hoặc chưa có routing cho LINE hiện `disabled` kèm lý do.
- When POST /api/bao-cao không có `po_number` Then 422 "Phải chọn PO", không tạo.
- Given X có subart và cấu hình bắt buộc (mặc định) When không gửi `sub_art_code` Then 422 "Mã hàng này phải chọn subart".
  Given cấu hình không bắt buộc Then tạo được không subart. Given X không có subart Then ô subart ẩn; gửi subart → 422 (hành vi hiện có, BaoCaoPoService.php:70).
- Given PUT /api/bao-cao/{id}/header trên báo cáo đang có PO When gửi `po_number: null` Then 422. Báo cáo cũ không PO vẫn sửa header khác được như hiện tại (BaoCaoService.php:285).
- Báo cáo cũ không PO: GET, danh sách, lịch sử, biểu đồ không đổi.

**AC2 — Mất kết nối datchi** (hiện trả 503 ở BaoCaoPoService.php:50-52)
- Given datchi không kết nối được (timeout ≤ 3 s) When mở modal Then ô PO liệt kê các bộ PO–mã hàng–subart LINE đã có báo cáo trong 60 ngày hoặc đang ở hàng chờ, kèm nhãn "Ngoại tuyến"; không gõ-tìm PO mới được.
- When tạo báo cáo với bộ thuộc danh sách đó Then tạo được. Bộ khác → 503 "Không kết nối được dữ liệu PO".
- Thêm subart và lưu SL subart khi mất kết nối → 503 (lưu SL: hành vi hiện có PoSubartService.php:177-179).

**AC3 — Lũy kế theo công đoạn** (`getKhoiPo` BaoCaoPoService.php:73; `rowTotal` public/assets/js/modules/grid.js:173; cột cuối "Lũy kế" grid.js:106-109, ô `td.cell-luyke` grid.js:140)
- Given PO A–X = 2.000; báo cáo khác cùng PO A + X: công đoạn 1 đã 1.200, công đoạn 2 đã 900; báo cáo đang mở hôm nay công đoạn 1 = 300
  When mở màn nhập Then dòng công đoạn 1: Hôm nay 300 · Lũy kế PO 1.500/2.000 · Còn lại 500; dòng công đoạn 2: 0 · 900/2.000 · 1.100.
- "Hôm nay" là cột "Lũy kế" hiện có (số ở mốc muộn nhất đã nhập), đổi nhãn, không đổi cách tính. Hàng "Chỉ tiêu lũy kế" và "Hiệu suất" (grid.js:111-120) không đổi.
- Số của một báo cáo khác cho một công đoạn = `so_luong` ở mốc muộn nhất đã nhập của công đoạn đó (cùng quy tắc BaoCaoPoService.php:133-147), cộng mọi LINE, mọi trạng thái.
- Báo cáo có subart: cộng các báo cáo cùng PO + mã hàng + subart, đích = SL subart (`po_subart_so_luong`); chưa nhập SL → "1.500 / —", Còn lại "—".
  Báo cáo không subart: cộng mọi báo cáo cùng PO + mã hàng, đích = SL PO–mã hàng.
- When nhập thêm 50 và auto-save xong Then Lũy kế PO +50, Còn lại −50, không tải lại trang.
- Given lũy kế > đích Then Còn lại hiện 0 kèm "vượt n" màu `danger`; vẫn lưu được.
- Màn di động (`renderMobileList` grid.js:177) hiện Lũy kế PO/đích và Còn lại cho từng công đoạn.
- Chi tiết lịch sử (modules/history.js dùng chung `reportInfoHtml`, GridManager `readonly`) hiện hai cột khi báo cáo có PO, ẩn khi không có.
- Khối thông tin đầu báo cáo (`reportInfoHtml` modules/report-view.js:53) giữ PO / SL / Lũy kế / Còn lại của công đoạn thành phẩm như hiện tại.

**AC4 — Công đoạn không làm**
- Given cấu hình PO B–X bỏ công đoạn 7, 12 phạm vi mọi LINE When LINE bất kỳ tạo báo cáo PO B–X Then `routing_snapshot.routing` thiếu 7 và 12, `routing_snapshot.cong_doan_bo` chứa hai công đoạn đó, không sinh entries cho chúng.
- Given LINE 3 có dòng bỏ công đoạn 9 phạm vi LINE 3 Then chỉ báo cáo LINE 3 thiếu 9.
- Modal tạo: sau khi chọn PO + mã hàng hiện "Công đoạn: 28/30 · Sửa"; bấm Sửa ra danh sách tick; bỏ tick thêm ở đây ghi vào danh sách với phạm vi LINE đang tạo.
- Trên lưới báo cáo `draft`: menu dòng "Không làm công đoạn này" → hộp xác nhận → dòng biến mất, đầu báo cáo có nhãn "Đã bỏ n công đoạn"; đồng thời ghi dòng loại trừ phạm vi LINE của báo cáo.
  - Given dòng có ô `so_luong > 0` Then 409 "Xoá số về 0 trước khi bỏ công đoạn", không đổi gì.
  - Given công đoạn `la_cong_doan_tinh_luy_ke = 1` Then 422, menu không hiện mục này.
  - Given báo cáo không phải `draft`, hoặc `version` gửi lên khác DB Then từ chối như `updateEntries` (BaoCaoService.php:224-232).
- Bấm nhãn "Đã bỏ n công đoạn" → danh sách → "Thêm lại": công đoạn về đúng vị trí `thu_tu`, entries = 0 cho mọi mốc của báo cáo, dòng loại trừ phạm vi LINE bị xoá. Công đoạn bị bỏ ở phạm vi mọi LINE thì "Thêm lại" chỉ thêm vào báo cáo này, không xoá cấu hình chung.
- Mỗi lần bỏ / thêm lại ghi nhật ký: PO, mã hàng, công đoạn, LINE, báo cáo (nếu có), hành động, ma_nv, thời điểm.
- Ban lean bỏ / bật lại ở màn cấu hình: áp cho báo cáo tạo sau đó; báo cáo đã có không đổi. Màn cấu hình hiện cả các dòng do LINE tự bỏ ("LINE 3 · NV123 · 27/11").
- Lũy kế PO của công đoạn đã bỏ không hiện; điều kiện "đủ số" (AC5) chỉ xét công đoạn còn trong báo cáo.

**AC5 — Chốt PO**
- Given mọi công đoạn của báo cáo đang mở có Lũy kế PO ≥ đích (đích khác null) Then hiện gợi ý "PO đã đủ số — Chốt PO".
- Chốt và mở lại đều do: admin, vai trò `to_truong`, hoặc quyền `cau_hinh_po` (ban lean). Người khác (kể cả `quan_doc`) → 403.
- When chốt Then tạo bản ghi chốt cho khoá (PO, mã hàng, subart); mục tương ứng rời hàng chờ của mọi LINE.
- Given khoá đã chốt When tạo báo cáo cùng khoá Then 409 "PO đã chốt"; báo cáo đang có vẫn nhập, nộp, sửa như thường.
- Mở lại ở màn cấu hình (ban lean) hoặc ngay trong modal tạo khi chọn trúng bộ đã chốt ("Đã chốt · Mở lại"); sau đó tạo báo cáo được, mục trở lại hàng chờ nếu dòng hàng chờ còn.
- Chốt PO không đổi `trang_thai` của báo cáo nào; các nút submit/approve/complete (BaoCaoWorkflowService.php:16-96) không đổi.

**AC6 — Quyền `cau_hinh_po` và trang cấu hình** (quyền hiện có: Auth.php:386,415,436,457; danh sách trên UI modules/admin/permissions.js:93-96; tab admin views/admin/tab-po-subart.php; mục tab "SL Subart" ở views/partials/admin-tabs.php:8 — sau F-021 navbar không còn mục này)
- Given user không phải admin, có `cau_hinh_po` Then thấy mục navbar "Cấu hình PO", mở được `cau-hinh-po.php`, gọi được `/api/po-config/*`; vẫn không mở được `admin.php` (AdminPageController.php:15).
- Given user không có quyền Then trang chuyển về trang mặc định, API trả 403 "Không có quyền cấu hình PO".
- Admin luôn có quyền. Tab quyền của admin có thêm công tắc "Cấu hình PO".
- Tab admin "SL Subart" và `/api/admin/po-subart` bị gỡ; mọi chức năng của nó (xem SL PO, tổng đã phân bổ, lưu / xoá SL subart, ẩn nút khi nguồn không editable) có ở trang mới với cùng quy tắc Σ subart ≤ SL PO (PoSubartService.php:198-234).
- Trang cấu hình, một màn cho một PO–mã hàng: SL PO; bảng subart + SL; công tắc "Bắt buộc chọn subart"; danh sách công đoạn với công tắc làm/không làm; trạng thái chốt + nút mở lại. Đổi công tắc lưu ngay.

**AC7 — Thêm mã subart sang datchi** (bảng `sub_arts(style_id, sub_art_code)` UNIQUE phân biệt hoa/thường; datchi bắt buộc chọn subart khi mã hàng có ≥ 1 subart — project-datchi server/routes/issuesV2.ts:601-637)
- Given mã hàng X đã có subart S1 When thêm " s2 " Then hộp xác nhận nêu "Mã S2… sẽ được tạo bên hệ thống đặt chỉ, không sửa/xoá được từ đây"; xác nhận → INSERT `sub_arts` với mã đã TRIM; danh sách có ngay.
- Given đã có "S1" When thêm "s1" Then 422 "Subart đã tồn tại (S1)", không INSERT.
- Given X chưa có subart nào Then cảnh báo mạnh: "Sau khi thêm, xuất kho bên đặt chỉ sẽ bắt buộc chọn subart cho mã X; nếu chưa có màu tên bắt đầu bằng mã subart này thì mã X không xuất kho được"; phải gõ lại đúng mã mới bấm được; server từ chối (409) nếu thiếu cờ xác nhận lần đầu.
- Given chưa cấu hình `datchi_pg_writer` hoặc Postgres không tới được (≤ 3 s) Then 503, không ghi gì; phần đọc không bị ảnh hưởng.
- Kết nối ghi chỉ chạy đúng một câu INSERT vào `sub_arts`; kết nối đọc (`Database::getDatchi` app/Support/Database.php:100-132) giữ `default_transaction_read_only`.

**AC8 — Hàng chờ và thanh phiếu** (danh sách hiện có `#reportListContainer` views/nhap-nang-suat.php:38-56, `GET /api/bao-cao` report-list.js:51; chuyển phiếu làm rơi số chưa lưu: report-list.js:124 → editor.js:13)
- Ban lean, ở trang cấu hình, tab "Hàng chờ LINE": chọn LINE → thêm bộ PO–mã hàng(–subart), kéo để xếp thứ tự, xoá khỏi hàng chờ. Mỗi mục có ô "Ngày" tuỳ chọn: để trống = không theo ngày; có ngày = ép may từ ngày đó.
- Mục chưa chốt LUÔN hiện cho tới khi PO chốt hoặc ban lean xoá: mục không ngày và mục có ngày ≤ hôm nay đều hiện (ngày đã qua kèm nhãn "từ dd/mm"); mục có ngày tương lai chưa hiện ở màn nhập. Thứ tự: `thu_tu` do ban lean xếp.
- Màn nhập của LINE: thanh phiếu gồm (a) các báo cáo chưa hoàn tất của LINE (nhãn PO · mã hàng · subart + tiến độ thành phẩm), (b) mục hàng chờ chưa có báo cáo hôm nay, theo thứ tự ban lean xếp, (c) nút tạo.
- Bấm mục hàng chờ → modal tạo điền sẵn PO, mã hàng, subart, LĐ/CTNS theo định mức (`fillDinhMuc` create-modal.js:79); người dùng chỉ xác nhận ngày, ca.
- Bấm phiếu khác khi đang có ô chưa lưu Then số được lưu xong rồi mới chuyển; lưu lỗi thì ở lại phiếu cũ và báo lỗi. Hẹn giờ auto-save cũ (autosave.js:6-10) bị huỷ khi chuyển.
- LINE không có hàng chờ: thanh phiếu chỉ có (a) và (c); danh sách bảng hiện tại vẫn dùng được.
- Thanh phiếu cuộn ngang trên di động, mục đang mở luôn nằm trong vùng nhìn thấy.

**AC9 — Tạo hàng loạt** (views/admin/tab-bulk-create.php:7-56; BaoCaoBulkService.php:19-129, kiểm trùng chưa xét PO ở :33-35)
- Form có PO → mã hàng → subart như modal tạo; thiếu PO → 422 cả lô.
- Kiểm trùng theo (ngày, LINE, ca, mã hàng, PO, subart). Công đoạn không làm và PO đã chốt áp dụng như tạo đơn lẻ.

**AC10 — Giao diện**
- Mockup các màn (modal tạo, lưới + thanh phiếu, trang cấu hình PO, hộp cảnh báo subart) được duyệt trước khi viết code FE (S1).
- Không `on*=`, không `window.*`, `fetch(` chỉ ở api.js, không file JS > 500 dòng (tests/php/fe_structure_test.php:40-133). Dùng được ở 360 px và 1280 px.

## 4. Contracts
- Config: `+ datchi_pg_writer` (tuỳ chọn) trong `C:/xampp/config/db.php`, cùng dạng `datchi_pg`; role Postgres chỉ có INSERT trên `sub_arts`.
- Support: `+ Database::getDatchiWriter(): ?PDO` — không đặt read-only, `ATTR_TIMEOUT 3`, `statement_timeout 3000`; null khi thiếu config/ext/lỗi. `= Database::getDatchi()`.
- Auth: `+ Auth::canConfigPo()` (admin hoặc quyền `cau_hinh_po`), `+ Auth::canChotPo()` (admin, vai trò `to_truong`, hoặc `cau_hinh_po`). `+ middleware 'po-config'` → `App\Http\Middleware\RequirePoConfigAccess`, `+ middleware 'po-chot'` → `RequirePoChotAccess` (thêm vào `Router::MIDDLEWARE` app/Http/Router.php:37-46).
- Service:
  - `~ DatchiPoService` (owner F-015): `+ timPo(string $q): {available, items:[{po_number, customer_name}]}`, `+ getMaHangCuaPo(string $po): {available, items:[{style_code, quantity}]}`, `+ themSubArt(string $styleCode, string $code): {available, ok, la_dau_tien}` (dùng writer).
  - `~ BaoCaoPoService` (owner F-015/F-016): `chuanHoaPoSubart` thêm tham số `$line_id`; PO bắt buộc; subart theo cấu hình; ngoại tuyến chấp nhận bộ đã dùng/đang chờ; từ chối khoá đã chốt. `getKhoiPo` thêm `cong_doan`, `so_luong_dich`, `da_chot`.
  - `~ PoTienDo` (thuần): `+ luyKeTheoCongDoan(array $rows): array<cong_doan_id,int>`, `+ locRouting(array $routing, array $boIds): {routing, bo}`, `+ khoiPhucCongDoan(array $snapshot, int $cdId): array`.
  - `+ PoCauHinhService` — `batBuocSubart($po,$maHangId): bool`, `datBatBuocSubart(...)`, `daChot($po,$maHangId,$sub)`, `chot(...)`, `moLai(...)`.
  - `+ PoCongDoanBoService` — `danhSach($po,$maHangId)`, `idsChoLine($po,$maHangId,$lineId)`, `dat($po,$maHangId,$cdId,?$lineId,$ma_nv)`, `go(...)`, `boTrenBaoCao($baoCaoId,$cdId,$version,$ma_nv)`, `khoiPhucTrenBaoCao(...)`.
  - `+ LineHangChoService` — `danhSach($lineId)`, `them(...)`, `xoa($id)`, `sapXep($lineId, array $ids)`.
  - `~ BaoCaoService::createBaoCao` (owner F-002): lọc routing qua `PoTienDo::locRouting`, nhận `cong_doan_bo: int[]` từ body; `~ getBaoCao`: thêm `cong_doan_bo`; `~ getBaoCaoList`: thêm `po_number, sub_art_code, ca_id`.
  - `~ BaoCaoBulkService::bulkCreateBaoCao` (owner F-011): item thêm `po_number, sub_art_code`; kiểm trùng đủ khoá; cùng kiểm PO.
  - `~ PoSubartService` (owner F-015): không đổi logic; controller chuyển nhóm.
- API (prefix `/baonangsuat/api`):
  - `+ GET /danh-muc/po-tim?q=` → `{available, ngoai_tuyen, items:[{po_number, customer_name}]}`
  - `+ GET /danh-muc/po-ma-hang?po_number=` → `{available, items:[{ma_hang_id:?int, ma_hang, ten_hang, quantity, co_routing, co_subart, bat_buoc_subart, so_cong_doan, so_cong_doan_bo}]}` (LINE lấy như `store`, BaoCaoController.php:46-49)
  - `~ GET /danh-muc/po-subart` (owner F-015): thêm `bat_buoc`. `= GET /danh-muc/po` (po-editor.js:18 còn dùng).
  - `~ POST /bao-cao` (owner F-002/F-015): `po_number` bắt buộc; thêm `cong_doan_bo?: int[]`; thêm lỗi 409 "PO đã chốt".
  - `~ PUT /bao-cao/{id}/header` (owner F-002/F-015): không cho xoá PO khi báo cáo đang có PO.
  - `~ GET /bao-cao/{id}` (owner F-002/F-015): `po` thêm `so_luong_dich: ?int, da_chot: bool, cong_doan: {<cong_doan_id>: int}` (lũy kế báo cáo khác); `data` thêm `cong_doan_bo: [{cong_doan_id, ma_cong_doan, ten_cong_doan, pham_vi:'line'|'po'}]`.
  - `~ GET /bao-cao` (owner F-002): mỗi phần tử thêm `po_number, sub_art_code, ca_id`.
  - `+ GET /bao-cao/hang-cho` → `[{id, po_number, ma_hang_id, ma_hang, sub_art_code, thu_tu, bao_cao_id_hom_nay:?int}]` (LINE của phiên).
  - `+ POST /bao-cao/{id}/cong-doan-bo` body `{cong_doan_id, version}` · `+ DELETE /bao-cao/{id}/cong-doan-bo` body như trên — `[$writer,'csrf']`; 409 có số / lệch version, 422 công đoạn lũy kế.
  - `+ POST /po-chot` · `+ DELETE /po-chot` body `{po_number, ma_hang_id, sub_art_code?}` — middleware `po-chot` + `csrf`.
  - `+ nhóm /po-config` (middleware `po-config`; ghi có `csrf`):
    `GET /po-config?po_number&ma_hang_id` · `PUT,DELETE /po-config/subart-so-luong` (thân như `/admin/po-subart` cũ) · `POST /po-config/subart` `{ma_hang_id, sub_art_code, xac_nhan_dau_tien?}` · `PUT /po-config/bat-buoc-subart` · `PUT,DELETE /po-config/cong-doan-bo` `{po_number, ma_hang_id, cong_doan_id, line_id?}` · `GET,POST /po-config/hang-cho?line_id` (POST nhận `ngay?`) · `PUT /po-config/hang-cho/{id}` (`ngay`) · `PUT /po-config/hang-cho/thu-tu` · `DELETE /po-config/hang-cho/{id}` · `GET /po-config/lines`.
  - `- GET,PUT,DELETE /admin/po-subart` (owner F-015) → chuyển sang `/po-config`.
  - `~ POST /admin/bao-cao/bulk-create` (owner F-011): item thêm `po_number, sub_art_code`.
  - `~ GET /context` (owner F-002): thêm `can_config_po`.
  - `+ Trang /cau-hinh-po.php` → `CauHinhPoPageController::show`.
- Data (DB `nang_suat`, migration `014_po_cau_hinh.sql` + `database/schema.sql`):
  - `+ po_ma_hang_cau_hinh (po_number VARCHAR(50), ma_hang_id INT FK, bat_buoc_subart TINYINT(1) NOT NULL DEFAULT 1, updated_by, updated_at)` PK (po_number, ma_hang_id).
  - `+ po_chot (po_number, ma_hang_id FK, sub_art_key VARCHAR(100) NOT NULL DEFAULT '', chot_boi, chot_luc)` PK (po_number, ma_hang_id, sub_art_key).
  - `+ po_cong_doan_bo (id, po_number, ma_hang_id FK, cong_doan_id FK, line_id INT NULL FK, line_key INT AS (IFNULL(line_id,0)) STORED, created_by, created_at)` UNIQUE (po_number, ma_hang_id, cong_doan_id, line_key).
  - `+ po_cong_doan_bo_log (id, po_number, ma_hang_id, cong_doan_id, line_id NULL, bao_cao_id NULL, hanh_dong ENUM('bo','khoi_phuc'), ma_nv, luc)`.
  - `+ line_po_hang_cho (id, line_id FK, po_number, ma_hang_id FK, sub_art_code NULL, sub_art_key AS (IFNULL(sub_art_code,'')) STORED, thu_tu INT, ngay DATE NULL, created_by, created_at)` UNIQUE (line_id, po_number, ma_hang_id, sub_art_key).
  - `~ bao_cao_nang_suat.routing_snapshot` (owner migration 006): JSON thêm khoá tuỳ chọn `cong_doan_bo: [<dòng routing gốc>]`; `version` giữ 1; người đọc cũ (PoTienDo::thanhPhamCongDoanId, tools/check-routing-snapshot.php) chỉ đọc `routing` nên không ảnh hưởng.
  - `= po_subart_so_luong`, `= nhap_lieu_nang_suat` (xoá dòng của một công đoạn khi bỏ; thêm lại khi khôi phục).
  - `~ user_permissions.quyen`: giá trị mới `cau_hinh_po` (cột là chuỗi tự do, UserPermissionsController.php:40 — không cần migration).
- Data ngoài (Postgres datchi, owner datchi): `= purchase_orders, po_items, styles` (đọc) · `~ sub_arts` (đọc + INSERT qua role riêng).
- FE:
  - `+ views/cau-hinh-po.php`, `+ public/assets/js/cau-hinh-po.js`, `+ modules/po-config/{cau-hinh,subart,cong-doan,hang-cho}.js`
  - `+ modules/combobox.js` (ô gõ-tìm dùng chung), `+ modules/nhap/{phieu-bar,cong-doan-bo}.js`
  - `~ views/nhap-nang-suat.php` (modal, thanh phiếu) · `~ modules/nhap/{create-modal,editor,report-list,autosave,po-editor}.js` · `~ app.js` (mixin + sự kiện) · `~ modules/grid.js` · `~ modules/report-view.js` (`updatePoTienDo`)
  - `- views/admin/tab-po-subart.php`, `- modules/admin/po-subart.js`; `~ admin.js` (bỏ module po-subart, dòng 102, 103, 179), `~ views/admin.php`, `~ views/partials/admin-tabs.php` (:8 gỡ tab), `~ views/partials/navbar.php` (thêm mục "Cấu hình PO" → trang mới theo `canConfigPo`)
  - `~ modules/admin/permissions.js` (thêm quyền thứ 5) · `~ views/admin/tab-bulk-create.php`, `~ modules/admin/bulk-create.js`
  - `~ public/assets/css/entry.css`, `+ public/assets/css/po-config.css` (thêm `@import` đúng vị trí CSS tay trong src/app.css), `~ dist/app.css`
- Tests/tools: `~ tests/smoke/urls.txt` (bỏ :98, thêm URL mới) + baseline; `~ tests/php/support/db.php` seed.

## 5. Overlap check
| Việc liên quan | Chồng ở đâu | Quyết định |
|---|---|---|
| F-015 PO tuỳ chọn, "màn nhập chạy như cũ khi datchi lỗi" | `chuanHoaPoSubart`, modal, `getKhoiPo` | **extend, đổi hành vi**: PO bắt buộc; ngoại tuyến dùng bộ đã biết. Người dùng đã duyệt (2026-11-27) |
| D-002 datchi chỉ đọc | Thêm INSERT `sub_arts` | **conflict đã giải**: người dùng chọn cách A; D-002 được thay bằng quyết định mới (mục 6) |
| D-003 SL subart ở MySQL | SL subart | **reuse**, không đổi |
| D-004 khoá trùng có PO + subart | `uk_bao_cao`, bulk | **reuse**; bulk-create được sửa cho khớp (đang lệch: BaoCaoBulkService.php:33-35) |
| F-015 tab admin "SL Subart" + `/api/admin/po-subart` | Trang cấu hình PO | **extend**: chuyển sang `/po-config`, gỡ tab; mọi hàm chỉ tới được qua tab (`onMaHangChange`, `loadPoSubart`, `saveRow`, `deleteRow` — modules/admin/po-subart.js:28-171) sống ở `modules/po-config/subart.js` |
| F-011 bulk-create | INSERT riêng, không PO | **extend** (AC9); BACKLOG "(idea) Bulk-create chưa chọn được PO" đóng |
| F-013 quyền | `user_permissions`, permissions.js | **extend**: thêm `cau_hinh_po`; BACKLOG "(idea) Phân quyền nhập SL subart" đóng |
| F-002 lưới, auto-save | grid.js, autosave.js, report-list.js | **extend**; sửa luôn đường rơi số khi bấm dòng danh sách vì thanh phiếu dùng chính đường đó |
| F-004 lịch sử | `reportInfoHtml`, GridManager readonly | **reuse**: cột mới chỉ hiện khi `bc.po` có `cong_doan` |
| F-003 complete/reopen | "Chốt" | Khác khái niệm: `completed` là trạng thái một báo cáo; chốt PO là bảng `po_chot`. Không đụng workflow |
| F-019 (APPROVED, chưa chạy) | Cùng file: views/nhap-nang-suat.php, app.js, grid.js, create-modal.js, editor.js, report-list.js, report-view.js, entry.css | Không chồng hành vi nhưng chồng dòng. Đã chốt: F-019 chạy trước; S13–S16 của F-020 chỉ bắt đầu khi F-019 DONE (S2–S12 không phụ thuộc) |
| migration 009 `rollback_lenh_san_xuat` | Từng có lệnh sản xuất gắn báo cáo rồi gỡ | Hàng chờ là khái niệm gần; F-020 không gắn FK vào báo cáo nên gỡ được |
| BACKLOG (cùng file, KHÔNG gộp, chờ bạn quyết) | (bug?) HistoryService cột thuc_te SUM mọi mốc; (nit) getKhoiPo chạy ở mọi getBaoCao; (nit) updatePoSubart dùng version cũ khi auto-save đang chạy | Đã chốt: gộp mục thứ 2 vào S6; hai mục còn lại để riêng |

## 6. Decisions
- (durable) Datchi: chỉ đọc, TRỪ một câu INSERT `sub_arts` qua kết nối/role riêng `datchi_pg_writer`. Vì ban lean cần thêm subart tại chỗ và datchi cũng chỉ INSERT thẳng (server/routes/subArts.ts import). Bác bỏ: API mới bên datchi (hai repo + xác thực liên hệ thống). Thay D-002.
- (durable) Thêm subart ĐẦU TIÊN cho một mã hàng đổi hành vi xuất kho datchi → cho làm nhưng phải gõ lại mã để xác nhận, server kiểm cờ.
- (durable) Lũy kế PO tính động từ entries, không lưu. Vì sửa / mở lại báo cáo cũ thì số tự đúng. Bác bỏ: bảng tổng hợp (phải đồng bộ).
- (durable) Công đoạn không làm = danh sách LOẠI TRỪ theo PO–mã hàng, phạm vi mọi LINE hoặc một LINE; áp lúc tạo báo cáo và ghi vào snapshot. Bác bỏ: routing riêng từng PO (sao × LINE, lệch routing gốc); tách mã hàng (mất khớp style datchi).
- Bỏ công đoạn ở màn cấu hình chỉ áp cho báo cáo tạo sau; muốn đổi báo cáo đang mở thì bỏ trên lưới. Vì sửa hàng loạt báo cáo đang nhập của LINE khác dễ đụng số đã nhập. (người dùng duyệt 2026-11-27)
- (durable) Chốt PO là bảng riêng theo (PO, mã hàng, subart), không phải trạng thái báo cáo.
- "Bắt buộc subart" cấu hình ở mức PO–mã hàng, mặc định bật (khớp quy tắc xuất kho datchi). (người dùng duyệt 2026-11-27)
- (durable) Trang `cau-hinh-po.php` riêng, quyền `cau_hinh_po`; không mở `admin.php` cho ban lean. Bác bỏ: nới quyền admin.php (lộ mọi tab quản trị).
- Hàng chờ theo PO, ngày là tuỳ chọn; mục chưa chốt luôn hiện: một PO may nhiều ngày, ban lean không phải xếp lại mỗi sáng. (người dùng duyệt 2026-11-27)
- Chốt / mở lại PO: admin, `to_truong`, ban lean — không gồm `quan_doc` (người dùng chọn 2026-11-27).
- Ngoại tuyến: tin bộ PO–mã hàng–subart đã có báo cáo của LINE (60 ngày) hoặc đang ở hàng chờ, vì chúng đã được kiểm với datchi lúc tạo.

## 7. Plan
Phần lớn là `[sonnet]`; bốn bước `[opus]` là migration, ghi DB ngoài, sửa snapshot có khoá, và cổng kiểm cuối.

### S1 [opus] Mockup UI bằng wonder MCP, chờ duyệt
Files: không có file repo (mockup trên wonder).
Do: 5 màn — modal tạo (PO → mã hàng → subart → công đoạn), lưới + thanh phiếu (1280 px và 360 px), menu bỏ công đoạn + nhãn khôi phục, trang cấu hình PO (cấu hình + hàng chờ), hộp cảnh báo thêm subart (thường / lần đầu). Dùng token màu và class `bns-*` hiện có (entry.css:29-296).
Done when: người dùng duyệt mockup (AC10). Chưa duyệt thì không chạy S13–S16.

### S2 [sonnet] (test) Acceptance tests cho mục 3
Files: `tests/php/po_cau_hinh_test.php` (thuần: PoTienDo mới), `tests/php/po_cau_hinh_db_test.php` (DB test: AC1, 3, 4, 5, 8, 9), `tests/php/quyen_po_test.php` (AC6: route `/po-config` có middleware, router từ chối), `tests/php/structure_test.php` (không sửa — route mới phải qua test sẵn có).
Do: DatchiPoService giả tiêm qua constructor (DatchiPoService.php:13). Mỗi tiêu chí ít nhất một test; AC2 dùng PDO null; AC7 dùng PDO giả ghi lại câu lệnh.
Done when: chạy được và FAIL vì thiếu hành vi; `php tests/php/run.php` in số fail > 0 chỉ ở file mới.

### S3 [opus] Migration 014 + schema + seed test
Files: `database/migrations/014_po_cau_hinh.sql`, `database/schema.sql`, `database/migrations/README.md`, `tests/php/support/db.php`.
Do: 5 bảng mục 4; cột sinh `line_key`, `sub_art_key` STORED; FK ON DELETE CASCADE tới `ma_hang`, `cong_doan`, `line`. Chỉ thêm bảng, không đổi bảng cũ. (Orchestrator làm vì khoá duy nhất có NULL và schema.sql phải khớp migration.)
Done when: chạy migration trên bản sao DB và `BNS_DB_CONFIG=<*_test>` dựng lại schema không lỗi; test DB cũ vẫn pass.

### S4 [sonnet] Datchi đọc: tìm PO, mã hàng của PO, ngoại tuyến
Files: `app/Services/DatchiPoService.php`, `app/Services/PoSubartService.php`, `app/Controllers/DanhMucController.php`, `config/routes.php`, `tests/smoke/urls.txt`.
Do: `timPo` (ILIKE, bỏ CANCELLED/deleted như `PO_STYLE_FROM` :47-53, LIMIT 50), `getMaHangCuaPo`; khớp `ma_hang` bằng UPPER(TRIM); `co_routing` qua `DanhMucLookup::getRouting` (:119); danh sách ngoại tuyến từ `bao_cao_nang_suat` 60 ngày + `line_po_hang_cho`.
Done when: test AC1 (danh sách), AC2 (danh sách) pass; đường host không tới được trả trong ≤ 3 s (P-003).

### S5 [sonnet] PO bắt buộc, subart theo cấu hình, PO chốt
Files: `app/Services/BaoCaoPoService.php`, `app/Services/PoCauHinhService.php` (mới), `app/Services/BaoCaoService.php` (createBaoCao :40-58, updateHeader :317-327), `app/Controllers/BaoCaoController.php`, `config/routes.php` (`/po-chot`), `app/Auth/Auth.php` (`canChotPo`), `app/Http/Middleware/RequirePoChotAccess.php` (mới), `app/Http/Router.php`.
Done when: test AC1, AC2 (tạo), AC5 pass; test cũ `bao_cao_db_test` sửa helper thêm PO và vẫn pass.

### S6 [sonnet] Lũy kế theo công đoạn
Files: `app/Services/BaoCaoPoService.php` (getKhoiPo :73-183), `app/Services/PoTienDo.php`.
Do: giữ nguyên các khoá cũ của khối `po`; thêm `cong_doan`, `so_luong_dich`, `da_chot`. Chỉ gọi getKhoiPo ở GET show (gộp BACKLOG nit; các đường submit, `/routing` đang gọi `getBaoCao` không còn truy vấn datchi).
Done when: test AC3 pass; `po_tien_do_test` cũ pass không sửa.

### S7 [opus] Công đoạn không làm: service, áp khi tạo, bỏ / khôi phục trên báo cáo
Files: `app/Services/PoCongDoanBoService.php` (mới), `app/Services/PoTienDo.php`, `app/Services/BaoCaoService.php` (createBaoCao :74-79, getBaoCao :174-188), `app/Controllers/BaoCaoController.php`, `config/routes.php`.
Do: bỏ / khôi phục trong một transaction, `SELECT … FOR UPDATE` dòng báo cáo, kiểm version + `draft` như updateEntries, tăng version; báo cáo chưa có snapshot thì dựng snapshot từ routing hiện tại trước. Mốc giờ khi khôi phục lấy từ các `moc_gio_id` đang có của báo cáo. (Orchestrator làm: đụng snapshot + xoá entries + khoá.)
Done when: test AC4 pass, gồm ca có số (409), công đoạn lũy kế (422), lệch version.

### S8 [sonnet] Quyền `cau_hinh_po`
Files: `app/Auth/Auth.php`, `app/Http/Middleware/RequirePoConfigAccess.php` (mới), `app/Http/Router.php`, `app/Controllers/ContextController.php`, `public/assets/js/modules/admin/permissions.js`.
Example: `app/Http/Middleware/RequireImportAccess.php` + `Auth::canImport` (Auth.php:439).
Done when: test AC6 (API 403/200) pass; `structure_every_route_middleware_is_registered` pass.

### S9 [opus] Ghi subart sang datchi
Files: `app/Support/Database.php`, `app/Services/DatchiPoService.php`, `docs/deploy-checklist.md` (role `bns_subart_writer`: GRANT INSERT ON sub_arts, USAGE ON SEQUENCE sub_arts_id_seq — tên sequence là suy luận từ SERIAL, kiểm bằng `\d sub_arts` khi deploy).
Do: kiểm trùng không phân biệt hoa/thường trước INSERT; 23505 → 422; cờ `xac_nhan_dau_tien`. (Orchestrator làm: ghi vào hệ thống khác.)
Done when: test AC7 pass; đo đường writer không tới được ≤ 3 s (P-003); kết nối đọc vẫn read-only (test đọc cờ phiên).

### S10 [sonnet] API `/po-config` + gỡ `/admin/po-subart`
Files: `app/Controllers/PoConfigController.php` (mới), `app/Controllers/PoSubartController.php` (xoá), `config/routes.php` (:186-188), `tests/smoke/urls.txt` (:98), `tests/smoke/baseline-anon.json`.
Done when: test AC6 còn lại pass; `rg -n "admin/po-subart" app config public views tests` không còn kết quả (AC6).

### S11 [sonnet] Hàng chờ: service + API
Files: `app/Services/LineHangChoService.php` (mới), `app/Controllers/PoConfigController.php`, `app/Controllers/BaoCaoController.php` (`hangCho`), `app/Services/BaoCaoService.php` (getBaoCaoList :390), `config/routes.php`.
Done when: test AC8 (API) pass; mục đã chốt không còn trong `GET /bao-cao/hang-cho`.

### S12 [sonnet] Tạo hàng loạt có PO
Files: `app/Services/BaoCaoBulkService.php`, `app/Controllers/AdminController.php` (:299-319), `views/admin/tab-bulk-create.php`, `public/assets/js/modules/admin/bulk-create.js`.
Done when: test AC9 pass.

### S13 [sonnet] FE trang cấu hình PO + gỡ tab admin
Files: `app/Controllers/CauHinhPoPageController.php`, `views/cau-hinh-po.php`, `public/assets/js/cau-hinh-po.js`, `public/assets/js/modules/po-config/*.js`, `public/assets/css/po-config.css`; gỡ `views/admin/tab-po-subart.php`, `modules/admin/po-subart.js`; sửa `admin.js`, `views/admin.php`, `views/partials/navbar.php`, `config/routes.php`, `public/assets/tailwind/src/app.css`.
Phụ thuộc: F-019 DONE và F-021 DONE (áp cho S13–S16); dùng thành phần `bns-*` của `ui.css`, thêm mục "Cấu hình PO" vào sidebar mới và gỡ tab "SL Subart" khỏi nhóm Danh mục theo F-021.
Do: theo mockup S1. Hai lượt agent nếu vượt 5 file logic: (a) trang + cấu hình + subart, (b) công đoạn + hàng chờ + gỡ tab.
Done when: AC6, AC7 thử tay trên trình duyệt với phiên giả; `rg -n "po-subart" public/assets/js/admin.js views/admin.php views/partials/navbar.php views/partials/admin-tabs.php` không còn (AC6).

### S14 [sonnet] FE modal tạo: PO → mã hàng → subart → công đoạn
Files: `views/nhap-nang-suat.php` (:141-188), `public/assets/js/modules/nhap/create-modal.js`, `public/assets/js/modules/combobox.js` (mới), `public/assets/js/modules/nhap/po-editor.js`.
Done when: AC1, AC2, AC4 (phần modal) thử tay; `fe_structure_test` pass.

### S15 [sonnet] FE lưới: Lũy kế PO, Còn lại, bỏ / thêm lại công đoạn, gợi ý chốt
Files: `public/assets/js/modules/grid.js`, `public/assets/js/modules/report-view.js`, `public/assets/js/modules/nhap/cong-doan-bo.js` (mới), `public/assets/js/modules/nhap/editor.js`, `public/assets/css/entry.css`.
Do: grid.js đang 422 dòng — phần cột PO tách sang module riêng nếu vượt 500.
Done when: AC3, AC4, AC5 thử tay ở 1280 px và 360 px; lịch sử báo cáo không PO không đổi (so HTML trước/sau).

### S16 [sonnet] FE thanh phiếu + hàng chờ + lưu trước khi chuyển
Files: `public/assets/js/modules/nhap/phieu-bar.js` (mới), `public/assets/js/modules/nhap/report-list.js` (:120-139), `public/assets/js/modules/nhap/autosave.js`, `public/assets/js/app.js`, `views/nhap-nang-suat.php`.
Done when: AC8 thử tay: sửa ô rồi bấm phiếu khác trong 1,5 s, mở lại phiếu cũ thấy số đã lưu.

### S17 [opus] Build CSS, cổng kiểm, smoke
Files: `public/assets/tailwind/dist/app.css`, `tests/smoke/baseline-anon.json`.
Do: toàn bộ gate trong `.claude/rules/refactor-verification-gates.md`; chụp lại baseline cho URL đổi, ghi lý do.
Done when: lint 0, cs-fixer 0 file, `php tests/php/run.php` 0 fail, có `BNS_DB_CONFIG` 0 skip, smoke khớp.

### S18 [sonnet] (doc) Tài liệu
Files: `CLAUDE.md`, `AGENTS.md`, `views/huong-dan.php`, `docs/deploy-checklist.md`, `.claude/rules/single-entry-point-routing.md` (middleware `po-config`).

### S19 [opus] Update brain
REGISTRY, SYSTEM (module po-config, API, bảng, glossary: chốt PO, hàng chờ, công đoạn không làm), DECISIONS (thay D-002 + các mục durable), KNOWLEDGE, đóng 2 mục BACKLOG.

## 8. Verification
- Commands: `php tests/php/run.php` · `BNS_DB_CONFIG=<*_test> php -d extension=pdo_pgsql tests/php/run.php` · `vendor/bin/php-cs-fixer fix --dry-run` · `php tools/smoke.php` (+ `--cookie`) · `tools/tailwindcss.exe -i public/assets/tailwind/src/app.css -o public/assets/tailwind/dist/app.css --minify`
- Thao tác ghi thật (tạo báo cáo, bỏ công đoạn, thêm subart sang datchi) không chạy bằng phiên thật: người dùng thử tay; thêm subart thử trên Postgres local trước.
- Rủi ro verifier phải soi riêng:
  - Kết nối writer không bao giờ dùng cho câu lệnh khác ngoài INSERT `sub_arts`; mật khẩu không vào log.
  - Bỏ / khôi phục công đoạn chạy song song với auto-save entries (cùng báo cáo) không làm mất số, không để entries mồ côi.
  - Báo cáo cũ không PO và lịch sử: HTML không đổi.
  - `/po-config` không lọt cho user thiếu quyền; `/po-chot` từ chối `quan_doc` và user thường.
  - Ngoại tuyến không cho tạo báo cáo với PO chưa từng được kiểm.
  - Khoá chốt và khoá hàng chờ xử lý đúng subart NULL (cột `sub_art_key`).

## Open questions
Không còn. Sáu câu đã được người dùng trả lời 2026-11-27 và ghi vào mục 3, 5, 6.

## Mockup (S1)
Wonder, file "Baonangsuat – F-020 PO": https://app.wonder.so/c-l/files/01a21c17-dea4-732c-948e-dcce3563719b — 10 artboard, dựng 2026-11-27, chờ người dùng duyệt. Font trong mockup là Inter (Wonder không nạp được Segoe UI); code dùng font của `entry.css`.
- 2026-11-27: thêm artboard "Tab Po Da Chot", "Man Nhap Ios", "Man Nhap Android" (13 artboard). Người dùng yêu cầu ít bo góc cho cả app: 11 màn web dùng bo 2px (giữ tròn cho công tắc, chấm bước, thanh tiến độ). Chưa chốt: nút theo kiểu nền tảng (iOS/Android) có vào phạm vi F-020 hay không.
- 2026-11-27 (lượt 2, theo skill frontend-design): bản chốt của màn nhập là "Man Nhap Desktop V2" và "Man Nhap Mobile V2" — phiếu là tab kiểu sheet gắn vào lưới; lưới kẻ ô, không hộp từng ô; cột "Lũy kế của PO" là thanh tiến độ theo từng công đoạn (xanh dương đang làm, xanh lá đủ, đỏ vượt) thay cho hai cột số; bỏ dải cảnh báo vượt SL (dòng đỏ là đủ). Quy tắc chung: bo 2px, tiêu đề viết thường, không nối chuỗi bằng dấu chấm giữa, hạn chế nhãn màu. Hai bản V1 giữ để so sánh.
