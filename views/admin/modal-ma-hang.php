<!-- Ma Hang Modal -->
<div id="maHangModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="maHangModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="maHangModalTitle">
        <div class="bns-dialog-head">
            <h2 id="maHangModalTitle" class="bns-dialog-title m-0">Thêm mã hàng mới</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="maHangModal">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="maHangForm" class="flex min-h-0 flex-1 flex-col">
            <div class="bns-dialog-body">
                <input type="hidden" id="maHangId" name="id">
                <div class="bns-form-field">
                    <label for="maHangCode" class="bns-form-label">Mã hàng</label>
                    <input type="text" id="maHangCode" name="ma_hang" required class="bns-input">
                </div>
                <div class="bns-form-field">
                    <label for="tenHang" class="bns-form-label">Tên hàng</label>
                    <input type="text" id="tenHang" name="ten_hang" required class="bns-input">
                </div>
                <div class="bns-dialog-row hidden" id="maHangIsActiveGroup">
                    <label for="maHangIsActive">Đang hoạt động</label>
                    <input type="checkbox" id="maHangIsActive" name="is_active" checked class="bns-switch">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" id="maHangDeleteBtn" class="bns-button is-danger mr-auto max-sm:mr-0 hidden" data-fn="deleteMaHang">Xóa mã hàng này</button>
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="maHangModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Lưu</button>
            </div>
        </form>
    </div>
</div>
