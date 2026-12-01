<!-- Line Modal -->
<div id="lineModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="lineModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="lineModalTitle">
        <div class="bns-dialog-head">
            <h2 id="lineModalTitle" class="bns-dialog-title m-0">Thêm LINE mới</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="lineModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="lineForm" class="contents">
            <div class="bns-dialog-body">
                <input type="hidden" id="lineId" name="id">
                <div class="bns-form-field">
                    <label for="maLine" class="bns-form-label">Mã LINE</label>
                    <input type="text" id="maLine" name="ma_line" required class="bns-input">
                </div>
                <div class="bns-form-field">
                    <label for="tenLine" class="bns-form-label">Tên LINE</label>
                    <input type="text" id="tenLine" name="ten_line" required class="bns-input">
                </div>
                <div class="bns-dialog-row hidden" id="isActiveGroup">
                    <label for="isActive">Đang dùng</label>
                    <input type="checkbox" id="isActive" name="is_active" checked class="bns-switch">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" id="lineDeleteBtn" class="bns-button is-danger mr-auto max-sm:mr-0 hidden" data-fn="deleteLine">Xóa LINE này</button>
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="lineModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Lưu</button>
            </div>
        </form>
    </div>
</div>
