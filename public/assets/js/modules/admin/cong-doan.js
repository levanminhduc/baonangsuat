import { api } from '../api.js';
import { escapeHtml, showToast, closeModal, showConfirmModal } from '../utils.js';
import { getState, setCongDoan } from './state.js';
import { registerActions } from './actions.js';

export async function loadCongDoan() {
    try {
        const response = await api('GET', '/admin/cong-doan');
        if (response.success) {
            setCongDoan(response.data);
            renderCongDoanTable();
        }
    } catch (error) {
        showToast('Lỗi tải danh sách công đoạn', 'error');
    }
}

const ICON_EDIT = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>';
const ICON_DELETE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>';
const ICON_TICK = '<svg class="inline-block size-4 text-primary" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Có"><path d="M5 12l5 5L20 7"></path></svg>';
const DASH = '<span class="text-(--bns-border-strong)" aria-label="Không">–</span>';

export function renderCongDoanTable() {
    const state = getState();
    const tbody = document.querySelector('#congDoanTable tbody');
    const term = document.getElementById('congDoanSearch').value.trim().toLowerCase();
    const total = state.congDoan.length;
    const active = state.congDoan.filter(cd => cd.is_active == 1).length;
    const items = state.congDoan.filter(cd => !term
        || String(cd.ma_cong_doan || '').toLowerCase().includes(term)
        || String(cd.ten_cong_doan || '').toLowerCase().includes(term));
    document.getElementById('congDoanSummary').textContent = `${total} công đoạn, ${active} đang dùng.`;
    document.getElementById('congDoanFoot').textContent = `${items.length} dòng`;

    if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="is-empty">${total === 0 ? 'Chưa có công đoạn nào' : 'Không có công đoạn phù hợp'}</td></tr>`;
        return;
    }

    tbody.innerHTML = items.map(cd => `
        <tr data-fn="editCongDoan" data-args="[${cd.id}]">
            <td class="is-title">${escapeHtml(cd.ma_cong_doan)}</td>
            <td class="is-sub">${escapeHtml(cd.ten_cong_doan)}</td>
            <td class="is-center" data-label="Thành phẩm">${cd.la_cong_doan_thanh_pham == 1 ? ICON_TICK : DASH}</td>
            <td class="is-side"><span class="bns-status ${cd.is_active == 1 ? 'is-on' : 'is-off'}">${cd.is_active == 1 ? 'Đang dùng' : 'Đã tắt'}</span></td>
            <td class="is-actions">
                <button type="button" class="bns-button is-icon" aria-label="Sửa công đoạn" title="Sửa" data-fn="editCongDoan" data-args="[${cd.id}]">${ICON_EDIT}</button>
                <button type="button" class="bns-button is-icon is-danger max-sm:hidden" aria-label="Xóa công đoạn" title="Xóa" data-fn="deleteCongDoan" data-args="[${cd.id}]">${ICON_DELETE}</button>
            </td>
        </tr>
    `).join('');
}

export function showCongDoanModal(congDoanId = null) {
    const state = getState();
    const modal = document.getElementById('congDoanModal');
    const title = document.getElementById('congDoanModalTitle');
    const form = document.getElementById('congDoanForm');
    const isActiveGroup = document.getElementById('congDoanIsActiveGroup');
    const deleteBtn = document.getElementById('congDoanDeleteBtn');

    form.reset();
    document.getElementById('congDoanId').value = '';
    
    if (congDoanId) {
        title.textContent = 'Sửa Công đoạn';
        isActiveGroup.classList.remove('hidden');
        deleteBtn.classList.remove('hidden');
        deleteBtn.dataset.args = JSON.stringify([Number(congDoanId)]);
        const cd = state.congDoan.find(c => c.id == congDoanId);
        if (cd) {
            document.getElementById('congDoanId').value = cd.id;
            document.getElementById('maCongDoan').value = cd.ma_cong_doan;
            document.getElementById('tenCongDoan').value = cd.ten_cong_doan;
            document.getElementById('laCongDoanThanhPham').checked = cd.la_cong_doan_thanh_pham == 1;
            document.getElementById('congDoanIsActive').checked = cd.is_active == 1;
        }
    } else {
        title.textContent = 'Thêm Công đoạn mới';
        isActiveGroup.classList.add('hidden');
        deleteBtn.classList.add('hidden');
        delete deleteBtn.dataset.args;
    }
    
    modal.classList.remove('hidden');
}

export function editCongDoan(congDoanId) {
    showCongDoanModal(congDoanId);
}

export async function handleCongDoanSubmit(e) {
    e.preventDefault();
    
    const congDoanId = document.getElementById('congDoanId').value;
    const ma_cong_doan = document.getElementById('maCongDoan').value.trim();
    const ten_cong_doan = document.getElementById('tenCongDoan').value.trim();
    const la_cong_doan_thanh_pham = document.getElementById('laCongDoanThanhPham').checked ? 1 : 0;
    const is_active = document.getElementById('congDoanIsActive').checked ? 1 : 0;
    
    try {
        let response;
        if (congDoanId) {
            response = await api('PUT', `/admin/cong-doan/${congDoanId}`, { ma_cong_doan, ten_cong_doan, is_active, la_cong_doan_thanh_pham });
        } else {
            response = await api('POST', '/admin/cong-doan', { ma_cong_doan, ten_cong_doan, la_cong_doan_thanh_pham });
        }
        
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('congDoanModal');
            loadCongDoan();
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi lưu công đoạn', 'error');
    }
}

export function deleteCongDoan(congDoanId) {
    showConfirmModal('Bạn có chắc muốn xóa công đoạn này?', async () => {
        try {
            const response = await api('DELETE', `/admin/cong-doan/${congDoanId}`);
            if (response.success) {
                showToast(response.message, 'success');
                closeModal('congDoanModal');
                loadCongDoan();
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Lỗi xóa công đoạn', 'error');
        }
        closeModal('confirmModal');
    }, 'Xác nhận xóa', 'danger');
}

export function bindEvents() {
    document.getElementById('addCongDoanBtn').addEventListener('click', () => showCongDoanModal());
    document.getElementById('congDoanForm').addEventListener('submit', handleCongDoanSubmit);
    document.getElementById('congDoanSearch').addEventListener('input', renderCongDoanTable);
}

export function init() {
    bindEvents();
}

registerActions({ editCongDoan, deleteCongDoan, showCongDoanModal });
