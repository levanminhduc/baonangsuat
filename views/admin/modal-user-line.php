<!-- User Line Modal -->
<div id="userLineModal" class="bns-dialog modal hidden" data-action="close-modal" data-target="userLineModal">
    <div class="bns-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="userLineModalTitle">
        <div class="bns-dialog-head">
            <h2 id="userLineModalTitle" class="bns-dialog-title m-0">Gán LINE cho người dùng</h2>
            <button type="button" class="bns-button is-icon" aria-label="Đóng" title="Đóng" data-action="close-modal" data-target="userLineModal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        <form id="userLineForm" class="contents">
            <div class="bns-dialog-body">
                <div class="bns-form-field">
                    <label for="userSelect" class="bns-form-label">Người dùng</label>
                    <input type="text" id="userSearchInput" placeholder="Tìm kiếm user..." aria-label="Tìm kiếm user" class="bns-input" autocomplete="off">
                    <select id="userSelect" name="ma_nv" required class="bns-select">
                        <option value="">-- Chọn User --</option>
                    </select>
                </div>
                <div class="bns-form-field">
                    <label for="lineSelect" class="bns-form-label">LINE</label>
                    <select id="lineSelect" name="line_id" required class="bns-select">
                        <option value="">-- Chọn LINE --</option>
                    </select>
                </div>
            </div>
            <div class="bns-dialog-foot">
                <button type="button" class="bns-button is-ghost" data-action="close-modal" data-target="userLineModal">Hủy</button>
                <button type="submit" class="bns-button is-primary">Gán</button>
            </div>
        </form>
    </div>
</div>
