<div id="bulk-createTab" class="admin-tab-content">
    <div class="bns-toolbar">
        <p class="bns-toolbar-sub m-0">Tạo cùng một báo cáo cho nhiều LINE trong một lần.</p>
    </div>

    <form id="bulkCreateForm" class="rounded-sm border border-(--bns-border) bg-white">
        <div class="grid grid-cols-3 gap-4 p-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
            <div class="bns-form-field">
                <label for="bulkDate" class="bns-form-label">Ngày</label>
                <input type="date" id="bulkDate" name="ngay" required class="bns-input">
            </div>
            <div class="bns-form-field">
                <label for="bulkCa" class="bns-form-label">Ca</label>
                <select id="bulkCa" name="ca_id" required class="bns-select">
                    <option value="">-- Chọn Ca --</option>
                </select>
            </div>
            <div class="bns-form-field">
                <label for="bulkMaHang" class="bns-form-label">Mã hàng</label>
                <select id="bulkMaHang" name="ma_hang_id" required class="bns-select">
                    <option value="">-- Chọn Mã hàng --</option>
                </select>
            </div>
            <div class="bns-form-field">
                <label for="bulkCtns" class="bns-form-label">Chỉ tiêu năng suất (CTNS)</label>
                <input type="number" id="bulkCtns" name="ctns" min="0" value="0" class="bns-input">
            </div>
            <div class="bns-form-field">
                <label for="bulkSoLaoDong" class="bns-form-label">Số lao động</label>
                <input type="number" id="bulkSoLaoDong" name="so_lao_dong" min="0" value="0" class="bns-input">
            </div>
        </div>

        <div class="flex h-11 items-center gap-2.5 border-y border-(--bns-border) px-5">
            <input type="checkbox" id="bulkSelectAllLines" class="bns-check">
            <label for="bulkSelectAllLines" class="flex-1 cursor-pointer text-[13.5px] font-medium">Chọn tất cả LINE đang dùng</label>
            <span id="bulkPickedCount" class="text-[13px] text-(--bns-muted)">Đã chọn 0 trên 0</span>
        </div>
        <div id="bulkLinesContainer" class="grid max-h-72 grid-cols-4 overflow-y-auto px-5 py-2 max-lg:grid-cols-2 max-sm:grid-cols-1"></div>

        <div class="flex items-center gap-3 border-t border-(--bns-border) px-5 py-3 max-sm:flex-col max-sm:items-stretch">
            <label class="flex flex-1 cursor-pointer items-center gap-2.5 text-[13px] text-(--bns-muted)">
                <input type="checkbox" id="bulkSkipExisting" name="skip_existing" checked class="bns-check">
                Bỏ qua LINE đã có báo cáo trùng (không báo lỗi)
            </label>
            <button type="submit" id="btnBulkCreate" class="bns-button is-primary">
                <span id="bulkSubmitText">Tạo báo cáo</span>
            </button>
        </div>
    </form>

    <div id="bulkResultArea" class="hidden mt-4 rounded-sm border border-(--bns-border) bg-white p-5">
        <h3 class="m-0 mb-3 text-[15px] font-semibold" id="bulkResultTitle">Kết quả</h3>
        <div class="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
            <div class="flex items-center justify-between gap-3 border-b border-(--bns-border) pb-2">
                <span class="bns-status is-on">Đã tạo thành công</span>
                <span id="bulkCountCreated" class="text-lg font-semibold">0</span>
            </div>
            <div class="flex items-center justify-between gap-3 border-b border-(--bns-border) pb-2">
                <span class="bns-status is-warn">Đã bỏ qua (đã tồn tại)</span>
                <span id="bulkCountSkipped" class="text-lg font-semibold">0</span>
            </div>
        </div>
    </div>
</div>
