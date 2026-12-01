<div id="presetMocGioModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="presetMocGioModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="presetMocGioModalTitle">
        <div class="bns-dialog-head">
            <h2 id="presetMocGioModalTitle" class="bns-dialog-title m-0">Thêm mốc giờ vào bộ</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="presetMocGioModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="presetMocGioForm" class="contents">
            <div class="bns-dialog-body">
                <input type="hidden" id="presetMocGioId" name="id">
                <input type="hidden" id="presetMocGioPresetId" name="preset_id">
                <div class="grid grid-cols-2 gap-4">
                    <div class="bns-form-field">
                        <label for="presetMocGioGio" class="bns-form-label">Giờ (HH:MM)</label>
                        <input type="time" id="presetMocGioGio" name="gio" required class="bns-input">
                    </div>
                    <div class="bns-form-field">
                        <label for="presetMocGioThuTu" class="bns-form-label">Thứ tự</label>
                        <input type="number" id="presetMocGioThuTu" name="thu_tu" value="1" min="1" required class="bns-input">
                    </div>
                </div>
                <div class="bns-form-field">
                    <label for="presetMocGioPhutLuyKe" class="bns-form-label">Số phút hiệu dụng lũy kế</label>
                    <input type="number" id="presetMocGioPhutLuyKe" name="so_phut_hieu_dung_luy_ke" value="0" min="0" required class="bns-input">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="presetMocGioModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Lưu</button>
            </div>
        </form>
    </div>
</div>
