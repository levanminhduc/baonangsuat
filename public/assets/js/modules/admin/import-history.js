import { api } from '../api.js';
import { showToast, showLoading, hideLoading } from '../utils.js';
import { renderHistoryRows, renderPaginationHtml, renderDetailPanel } from './import-history-render.js';
import { registerActions } from './actions.js';

let currentPage = 1;
const pageSize = 20;
let currentFilters = {};

export async function loadImportHistory(page = 1, silent = false) {
    currentPage = page;
    if (!silent) showLoading();

    try {
        const params = new URLSearchParams({
            page: page,
            page_size: pageSize,
            ...currentFilters
        });
        
        const response = await api('GET', `/import-history?${params.toString()}`);
        
        if (response.success) {
            renderHistoryList(response.data, response.pagination);
        } else {
            showToast(response.message || 'Lỗi tải lịch sử import', 'error');
        }
    } catch (error) {
        console.error('Load import history error:', error);
        showToast('Lỗi kết nối server', 'error');
    } finally {
        if (!silent) hideLoading();
    }
}

export async function viewImportDetail(id) {
    showLoading();
    
    try {
        const response = await api('GET', `/import-history/${id}`);
        
        if (response.success) {
            renderDetailModal(response.data);
        } else {
            showToast(response.message || 'Lỗi tải chi tiết', 'error');
        }
    } catch (error) {
        console.error('View import detail error:', error);
        showToast('Lỗi kết nối server', 'error');
    } finally {
        hideLoading();
    }
}

function renderHistoryList(data, pagination) {
    const tbody = document.querySelector('#importHistoryTable tbody');
    if (!tbody) return;

    tbody.innerHTML = renderHistoryRows(data);
    renderPagination(pagination);

    const summary = document.getElementById('importHistorySummary');
    if (summary && pagination) {
        summary.textContent = `${pagination.total} lần import.`;
    }
}

function renderPagination(pagination) {
    const container = document.getElementById('importHistoryPagination');
    if (!container || !pagination) return;
    container.innerHTML = renderPaginationHtml(pagination);
}

function renderDetailModal(detail) {
    const modal = document.getElementById('importHistoryDetailModal');
    if (!modal) return;

    modal.innerHTML = renderDetailPanel(detail);
    modal.classList.remove('hidden');
}

function closeImportHistoryModal() {
    const modal = document.getElementById('importHistoryDetailModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function applyFilters() {
    currentFilters = {};
    
    const dateFrom = document.getElementById('historyDateFrom')?.value;
    const dateTo = document.getElementById('historyDateTo')?.value;
    const importBoi = document.getElementById('historyUserSearch')?.value;
    const trangThai = document.getElementById('historyStatusFilter')?.value;
    
    if (dateFrom) currentFilters.date_from = dateFrom;
    if (dateTo) currentFilters.date_to = dateTo;
    if (importBoi) currentFilters.import_boi = importBoi;
    if (trangThai) currentFilters.trang_thai = trangThai;
    
    loadImportHistory(1);
}

function bindEvents() {
    document.getElementById('historyDateFrom')?.addEventListener('change', applyFilters);
    document.getElementById('historyDateTo')?.addEventListener('change', applyFilters);
    document.getElementById('historyStatusFilter')?.addEventListener('change', applyFilters);
    
    document.getElementById('historyUserSearch')?.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            applyFilters();
        }
    });
    
    // Close modal on backdrop click
    document.getElementById('importHistoryDetailModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'importHistoryDetailModal') {
            closeImportHistoryModal();
        }
    });
}

export function init() {
    bindEvents();
}

registerActions({ viewImportDetail, loadImportHistory, closeImportHistoryModal });
