<div id="confirmModal" class="modal hidden fixed inset-0 z-[1100] flex items-center justify-center bg-gray-900/50 backdrop-blur-sm" data-action="close-modal" data-target="confirmModal">
    <div class="modal-content bg-white rounded-sm shadow-2xl w-full max-w-sm p-0 overflow-hidden">
        <div id="confirmModalHeader" class="px-6 py-4 border-b border-navbar-theme bg-navbar-theme flex justify-between items-center">
            <h2 id="confirmModalTitle" class="text-xl font-bold text-white m-0">Xác nhận</h2>
            <button type="button" class="w-8 h-8 flex items-center justify-center bg-white/20 hover:bg-white/30 rounded text-white transition-colors" data-action="close-modal" data-target="confirmModal">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        
        <div class="p-6">
            <p id="confirmMessage" class="text-gray-600 text-base leading-relaxed"></p>
            
            <div class="modal-actions flex justify-end gap-3 pt-6 mt-2">
                <button type="button" class="btn px-4 py-2 rounded-sm bg-gray-500 hover:bg-gray-700 text-white transition-colors font-medium" data-action="close-modal" data-target="confirmModal">Hủy</button>
                <button type="button" id="confirmBtn" class="btn px-4 py-2 rounded-sm bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg transition-all font-medium">Xác nhận</button>
            </div>
        </div>
    </div>
</div>
