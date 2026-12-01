<div id="copyPresetModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="copyPresetModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="copyPresetTitle">
        <div class="bns-dialog-head">
            <h2 id="copyPresetTitle" class="bns-dialog-title m-0">Sao chép bộ mốc giờ</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="copyPresetModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="copyPresetForm" class="contents">
            <div class="bns-dialog-body">
                <input type="hidden" id="copyPresetSourceId" name="source_set_id">
                <div class="bns-form-field">
                    <label for="copyPresetNewName" class="bns-form-label">Tên bộ mốc giờ mới</label>
                    <input type="text" id="copyPresetNewName" name="ten_set" required class="bns-input">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="copyPresetModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Sao chép</button>
            </div>
        </form>
    </div>
</div>
