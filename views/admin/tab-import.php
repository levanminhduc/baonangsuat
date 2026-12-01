<div id="importTab" class="admin-tab-content">
    <div class="bns-toolbar">
        <p class="bns-toolbar-sub m-0">Nạp mã hàng, công đoạn, lao động và chỉ tiêu từ file Excel.</p>
        <a href="assets/templates/mau-import-cong-doan.xlsx" download class="bns-button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"></path></svg>
            Tải file mẫu
        </a>
    </div>

    <div class="flex w-full items-start gap-4 max-lg:flex-col">
        <div class="flex min-w-0 w-full flex-1 flex-col gap-4">
            <div id="importUploadZone" class="flex min-h-[300px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-sm border border-dashed border-(--bns-border-strong) bg-white p-6 text-center transition-colors hover:border-primary">
                <svg class="h-7 w-7 text-(--bns-muted)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V5M7 9l5-5 5 5M5 20h14"></path></svg>
                <div class="text-[15px] font-semibold">Kéo file Excel vào đây</div>
                <div class="text-[13px] text-(--bns-muted)">File .xlsx hoặc .xls, tối đa 10MB. Mỗi sheet một mã hàng.</div>
                <span class="bns-button is-primary mt-1.5">Chọn file</span>
                <input type="file" id="importFileInput" accept=".xlsx,.xls" class="hidden">
            </div>
            <p class="m-0 text-[13px] text-(--bns-muted)">Mã hàng ở ô C1 dạng "MH: XXXX", công đoạn từ ô C4 trở xuống.</p>

            <div id="importSelectedFile" class="hidden flex items-center justify-between gap-3 rounded-sm border border-(--bns-border) bg-white px-4 py-2.5">
                <span id="importFileName" class="min-w-0 truncate text-[13.5px] font-medium"></span>
                <button type="button" id="importClearFile" class="bns-button is-icon shrink-0" aria-label="Bỏ file đã chọn" title="Bỏ file đã chọn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
        </div>

        <div id="importRecentPanel" class="w-[420px] shrink-0 rounded-sm border border-(--bns-border) bg-white max-lg:w-full">
            <div class="flex h-10 items-center border-b border-(--bns-border-strong) px-4 text-[13px] font-semibold">Lần import gần đây</div>
            <div id="importRecentList"></div>
        </div>
    </div>

    <div id="importPreviewSection" class="hidden mt-4">
        <div id="importStats" class="mb-4 grid grid-cols-4 gap-3 max-md:grid-cols-2"></div>

        <div id="importErrors" class="hidden mb-4">
            <h3 class="m-0 mb-2 text-[13px] font-semibold text-danger">Sheet có lỗi</h3>
            <div id="importErrorsList" class="space-y-2"></div>
        </div>

        <div class="mb-4">
            <h3 class="m-0 mb-2 text-[13px] font-semibold">Chi tiết các sheet</h3>
            <div id="importPreviewList" class="max-h-[28rem] space-y-3 overflow-y-auto"></div>
        </div>

        <div class="flex justify-end gap-2 border-t border-(--bns-border) pt-4 max-sm:flex-col-reverse">
            <button type="button" id="importCancelBtn" class="bns-button is-ghost">Hủy</button>
            <button type="button" id="importConfirmBtn" class="bns-button is-primary">Xác nhận import</button>
        </div>
    </div>

    <div id="importResultSection" class="hidden mt-4">
        <h3 class="m-0 mb-3 text-[15px] font-semibold" id="importResultTitle">Kết quả import</h3>
        <div id="importResultStats" class="grid grid-cols-4 gap-3 max-md:grid-cols-2"></div>
    </div>
</div>
