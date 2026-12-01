<!-- Routing Modal -->
<div id="routingModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="routingModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="routingModalTitle">
        <div class="bns-dialog-head">
            <h2 id="routingModalTitle" class="bns-dialog-title m-0">Thêm công đoạn vào routing</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="routingModal">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="routingForm" class="flex min-h-0 flex-1 flex-col">
            <div class="bns-dialog-body">
                <input type="hidden" id="routingId" name="id">
                <input type="hidden" id="routingMaHangId" name="ma_hang_id">
                <div class="bns-form-field" id="routingCongDoanGroup">
                    <label for="routingCongDoanSelect" class="bns-form-label">Công đoạn</label>
                    <select id="routingCongDoanSelect" name="cong_doan_id" required class="bns-select">
                        <option value="">-- Chọn công đoạn --</option>
                    </select>
                </div>
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div class="bns-form-field">
                        <label for="routingThuTu" class="bns-form-label">Thứ tự</label>
                        <input type="number" id="routingThuTu" name="thu_tu" value="1" min="1" required class="bns-input">
                    </div>
                    <div class="bns-form-field">
                        <label for="routingLineSelect" class="bns-form-label">LINE (tùy chọn)</label>
                        <select id="routingLineSelect" name="line_id" class="bns-select">
                            <option value="">-- Tất cả LINE --</option>
                        </select>
                    </div>
                </div>
                <div class="bns-dialog-row">
                    <label for="routingBatBuoc">Bắt buộc</label>
                    <input type="checkbox" id="routingBatBuoc" name="bat_buoc" checked class="bns-switch">
                </div>
                <div class="bns-dialog-row">
                    <label for="routingTinhLuyKe">Tính lũy kế</label>
                    <input type="checkbox" id="routingTinhLuyKe" name="la_cong_doan_tinh_luy_ke" class="bns-switch">
                </div>
                <div class="bns-form-field">
                    <label for="routingGhiChu" class="bns-form-label">Ghi chú</label>
                    <input type="text" id="routingGhiChu" name="ghi_chu" class="bns-input">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" id="routingDeleteBtn" class="bns-button is-danger mr-auto max-sm:mr-0 hidden" data-fn="deleteRouting">Xóa khỏi routing</button>
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="routingModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Lưu</button>
            </div>
        </form>
    </div>
</div>
