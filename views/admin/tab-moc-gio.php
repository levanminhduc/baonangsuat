<div id="moc-gioTab" class="admin-tab-content">
    <div class="bns-toolbar">
        <p class="bns-toolbar-sub m-0">Mốc giờ theo từng ca và LINE. Bộ mốc giờ dùng chung cho nhiều LINE được quản lý ở màn Bộ mốc giờ.</p>
        <a href="admin.php#/presets" class="bns-button is-ghost">Quay lại Bộ mốc giờ</a>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div class="bns-form-field">
            <label for="mocGioCaSelect" class="bns-form-label">Chọn ca</label>
            <select id="mocGioCaSelect" class="bns-select">
                <option value="">-- Chọn ca --</option>
            </select>
        </div>
        <div class="bns-form-field">
            <label for="mocGioLineSelect" class="bns-form-label">Chọn LINE</label>
            <select id="mocGioLineSelect" class="bns-select">
                <option value="">-- Tất cả (xem default) --</option>
                <option value="default">Mốc giờ mặc định</option>
            </select>
        </div>
    </div>
    <div id="mocGioTableContainer" class="hidden">
        <div class="flex flex-wrap items-center gap-2.5 mb-4">
            <h3 id="mocGioTitle" class="m-0 min-w-0 flex-1 text-[15px] font-semibold">Mốc giờ: </h3>
            <button type="button" id="copyDefaultBtn" class="bns-button hidden">Copy từ Default</button>
            <button type="button" id="addMocGioBtn" class="bns-button is-primary">Thêm mốc giờ</button>
        </div>
        <div id="mocGioFallbackNotice" class="mb-4 hidden border-l-4 border-[var(--bns-warning)] bg-[var(--bns-hover)] p-3">
            <p class="m-0 text-[13.5px] font-semibold">LINE này đang sử dụng mốc giờ mặc định</p>
            <p class="m-0 text-[13px] text-[var(--bns-muted)]">Nhấn "Copy từ Default" để tạo mốc giờ riêng cho LINE này.</p>
        </div>
        <div class="bns-table-wrap">
            <table class="bns-table" id="mocGioTable">
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Giờ</th>
                        <th>Phút lũy kế</th>
                        <th>Ca</th>
                        <th>LINE</th>
                        <th>Trạng thái</th>
                        <th><span class="sr-only">Thao tác</span></th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    </div>
</div>
