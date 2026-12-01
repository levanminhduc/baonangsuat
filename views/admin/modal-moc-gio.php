<div id="mocGioModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="mocGioModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="mocGioModalTitle">
        <div class="bns-dialog-head">
            <h2 id="mocGioModalTitle" class="bns-dialog-title m-0">Thêm mốc giờ mới</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="mocGioModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="mocGioForm" class="contents">
            <div class="bns-dialog-body">
                <input type="hidden" id="mocGioId" name="id">
                <input type="hidden" id="mocGioFormCaId" name="ca_id">
                <input type="hidden" id="mocGioFormLineId" name="line_id">
                <div class="grid grid-cols-2 gap-4">
                    <div class="bns-form-field">
                        <label for="mocGioGio" class="bns-form-label">Giờ (HH:MM)</label>
                        <input type="time" id="mocGioGio" name="gio" required class="bns-input">
                    </div>
                    <div class="bns-form-field">
                        <label for="mocGioThuTu" class="bns-form-label">Thứ tự</label>
                        <input type="number" id="mocGioThuTu" name="thu_tu" value="1" min="1" required class="bns-input">
                    </div>
                </div>
                <div class="bns-form-field">
                    <label for="mocGioPhutLuyKe" class="bns-form-label">Số phút hiệu dụng lũy kế</label>
                    <input type="number" id="mocGioPhutLuyKe" name="so_phut_hieu_dung_luy_ke" value="0" min="0" required class="bns-input">
                    <p class="bns-form-hint m-0">Tổng số phút làm việc hiệu dụng tính đến mốc giờ này</p>
                </div>
                <div class="bns-dialog-row hidden" id="mocGioIsActiveGroup">
                    <label for="mocGioIsActive">Đang hoạt động</label>
                    <input type="checkbox" id="mocGioIsActive" name="is_active" checked class="bns-switch">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="mocGioModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Lưu</button>
            </div>
        </form>
    </div>
</div>
