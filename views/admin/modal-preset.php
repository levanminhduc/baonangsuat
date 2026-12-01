<div id="presetModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="presetModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="presetModalTitle">
        <div class="bns-dialog-head">
            <h2 id="presetModalTitle" class="bns-dialog-title m-0">Thêm bộ mốc giờ</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="presetModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="presetForm" class="contents">
            <div class="bns-dialog-body">
                <input type="hidden" id="presetId" name="id">
                <div class="bns-form-field">
                    <label for="presetTenSet" class="bns-form-label">Tên bộ mốc giờ</label>
                    <input type="text" id="presetTenSet" name="ten_set" required class="bns-input" placeholder="VD: Ca sáng chuẩn">
                </div>
                <div class="bns-form-field">
                    <label for="presetCaSelect" class="bns-form-label">Áp dụng cho ca</label>
                    <select id="presetCaSelect" name="ca_id" required class="bns-select">
                        <option value="">-- Chọn ca --</option>
                    </select>
                </div>
                <div class="bns-dialog-row">
                    <label for="presetIsDefault">Đặt làm mặc định cho ca này</label>
                    <input type="checkbox" id="presetIsDefault" name="is_default" class="bns-switch">
                </div>
                <div class="bns-dialog-row hidden" id="presetIsActiveGroup">
                    <label for="presetIsActive">Đang dùng</label>
                    <input type="checkbox" id="presetIsActive" name="is_active" checked class="bns-switch">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" id="presetDeleteBtn" class="bns-button is-danger mr-auto max-sm:mr-0 hidden" data-fn="deletePreset">Xóa bộ này</button>
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="presetModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Lưu</button>
            </div>
        </form>
    </div>
</div>
