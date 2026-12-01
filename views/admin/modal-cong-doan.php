<!-- Cong Doan Modal -->
<div id="congDoanModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="congDoanModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="congDoanModalTitle">
        <div class="bns-dialog-head">
            <h2 id="congDoanModalTitle" class="bns-dialog-title m-0">Thêm công đoạn mới</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="congDoanModal">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="congDoanForm" class="flex min-h-0 flex-1 flex-col">
            <div class="bns-dialog-body">
                <input type="hidden" id="congDoanId" name="id">
                <div class="bns-form-field">
                    <label for="maCongDoan" class="bns-form-label">Mã công đoạn</label>
                    <input type="text" id="maCongDoan" name="ma_cong_doan" required class="bns-input">
                </div>
                <div class="bns-form-field">
                    <label for="tenCongDoan" class="bns-form-label">Tên công đoạn</label>
                    <input type="text" id="tenCongDoan" name="ten_cong_doan" required class="bns-input">
                </div>
                <div class="bns-dialog-row">
                    <label for="laCongDoanThanhPham">Là công đoạn thành phẩm</label>
                    <input type="checkbox" id="laCongDoanThanhPham" name="la_cong_doan_thanh_pham" class="bns-switch">
                </div>
                <div class="bns-dialog-row hidden" id="congDoanIsActiveGroup">
                    <label for="congDoanIsActive">Đang hoạt động</label>
                    <input type="checkbox" id="congDoanIsActive" name="is_active" checked class="bns-switch">
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" id="congDoanDeleteBtn" class="bns-button is-danger mr-auto max-sm:mr-0 hidden" data-fn="deleteCongDoan">Xóa công đoạn này</button>
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="congDoanModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Lưu</button>
            </div>
        </form>
    </div>
</div>
