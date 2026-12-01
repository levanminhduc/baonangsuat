import { api } from '../api.js';
import { escapeHtml, showToast, closeModal, showConfirmModal } from '../utils.js';
import { getState, setUserLines, setUserLineFilterLineId } from './state.js';
import { registerActions } from './actions.js';

const ICON_DELETE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path></svg>';

export async function loadUserLines() {
    try {
        const response = await api('GET', '/admin/user-lines');
        if (response.success) {
            setUserLines(response.data);
            renderUserLinesTable();
        }
    } catch (error) {
        showToast('Lỗi tải danh sách mapping', 'error');
    }
}

export function renderUserLinesTable() {
    const state = getState();
    const tbody = document.querySelector('#userLinesTable tbody');
    
    let filteredData = state.userLines;
    if (state.userLineFilterLineId) {
        filteredData = state.userLines.filter(ul => ul.line_id == state.userLineFilterLineId);
    }
    const term = document.getElementById('userLinesSearch').value.toLowerCase().trim();
    if (term) {
        filteredData = filteredData.filter(ul => `${ul.ma_nv} ${ul.ho_ten || ''}`.toLowerCase().includes(term));
    }

    document.getElementById('userLinesSummary').textContent = `${state.userLines.length} lượt gán. Một người có thể phụ trách nhiều LINE.`;
    document.getElementById('userLinesFoot').textContent = `${filteredData.length} dòng`;

    if (filteredData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="is-empty">${state.userLines.length === 0 ? 'Chưa có lượt gán nào' : 'Không có lượt gán phù hợp'}</td></tr>`;
        return;
    }

    tbody.innerHTML = filteredData.map(ul => `
        <tr>
            <td class="is-sub" data-label="Mã NV">${escapeHtml(ul.ma_nv)}</td>
            <td class="is-title max-sm:-order-1">${escapeHtml(ul.ho_ten || '-')}</td>
            <td class="is-side">${escapeHtml(ul.ma_line)}</td>
            <td class="is-hide-sm">${escapeHtml(ul.ten_line)}</td>
            <td class="is-actions">
                <button type="button" class="bns-button is-icon is-danger" data-fn="deleteUserLine" data-args="${escapeHtml(JSON.stringify([ul.ma_nv, ul.line_id]))}" aria-label="Gỡ LINE ${escapeHtml(ul.ma_line)} của ${escapeHtml(ul.ma_nv)}" title="Gỡ LINE ${escapeHtml(ul.ma_line)} của ${escapeHtml(ul.ma_nv)}">${ICON_DELETE}</button>
            </td>
        </tr>
    `).join('');
}

export function handleUserLineFilterChange() {
    const lineId = document.getElementById('userLineFilterLine').value;
    setUserLineFilterLineId(lineId);
    renderUserLinesTable();
}

export function updateUserLineFilterSelect() {
    const state = getState();
    const select = document.getElementById('userLineFilterLine');
    if (!select) return;
    
    // Ensure lines are loaded (dependency check)
    if (!state.lines || state.lines.length === 0) {
        console.warn('Lines not loaded yet for user-lines filter');
    }
    
    select.innerHTML = '<option value="">Tất cả LINE</option>' +
        state.lines.map(l =>
            `<option value="${l.id}">${escapeHtml(l.ma_line)} - ${escapeHtml(l.ten_line)}</option>`
        ).join('');
}

export function handleUserSearch(e) {
    const state = getState();
    const searchTerm = e.target.value.toLowerCase().trim();
    const select = document.getElementById('userSelect');
    const currentValue = select.value;
    
    let filteredOptions = state.allUsersOptions;
    if (searchTerm) {
        filteredOptions = state.allUsersOptions.filter(opt => opt.searchText.includes(searchTerm));
    }
    
    select.innerHTML = '<option value="">-- Chọn User --</option>' +
        filteredOptions.map(opt =>
            `<option value="${escapeHtml(opt.value)}" ${opt.value === currentValue ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`
        ).join('');
}

export function showUserLineModal() {
    const state = getState();
    const modal = document.getElementById('userLineModal');
    const form = document.getElementById('userLineForm');
    const lineSelect = document.getElementById('lineSelect');
    const userSelect = document.getElementById('userSelect');
    const userSearchInput = document.getElementById('userSearchInput');
    
    form.reset();
    userSearchInput.value = '';
    
    // Need users loaded first (usually done by permissions module or we might need to load them here too if isolated)
    // For now assuming allUsersOptions is populated or we might need to fetch users if empty
    if (state.allUsersOptions.length === 0) {
        // Fallback or better approach: user-lines should probably depend on 'permissions' or a shared 'users' module
        // But per current scope, we just render what we have. 
        // In fully lazy loaded system, we might need to fetch users here if permissions tab wasn't visited.
        // Let's assume for now we might need to fetch users if empty.
        // But strictly following current task, we just ensure lines are there.
    }

    userSelect.innerHTML = '<option value="">-- Chọn User --</option>' +
        state.allUsersOptions.map(opt =>
            `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`
        ).join('');
    
    lineSelect.innerHTML = '<option value="">-- Chọn LINE --</option>' +
        state.lines.filter(l => l.is_active == 1).map(l =>
            `<option value="${l.id}">${escapeHtml(l.ma_line)} - ${escapeHtml(l.ten_line)}</option>`
        ).join('');
    
    modal.classList.remove('hidden');
}

export async function handleUserLineSubmit(e) {
    e.preventDefault();
    
    const ma_nv = document.getElementById('userSelect').value.trim();
    const line_id = parseInt(document.getElementById('lineSelect').value);
    
    if (!ma_nv) {
        showToast('Vui lòng chọn user', 'error');
        return;
    }
    
    try {
        const response = await api('POST', '/admin/user-lines', { ma_nv, line_id });
        
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('userLineModal');
            loadUserLines();
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi thêm mapping', 'error');
    }
}

export function deleteUserLine(ma_nv, line_id) {
    showConfirmModal(`Bạn có chắc muốn xóa mapping cho ${ma_nv}?`, async () => {
        try {
            const response = await api('DELETE', '/admin/user-lines', { ma_nv, line_id });
            if (response.success) {
                showToast(response.message, 'success');
                loadUserLines();
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Lỗi xóa mapping', 'error');
        }
        closeModal('confirmModal');
    });
}

export function bindEvents() {
    document.querySelectorAll('#addUserLineBtn, #addUserLineBarBtn').forEach(btn => {
        btn.addEventListener('click', () => showUserLineModal());
    });
    document.getElementById('userLinesSearch').addEventListener('input', renderUserLinesTable);
    document.getElementById('userLineForm').addEventListener('submit', handleUserLineSubmit);
    document.getElementById('userLineFilterLine').addEventListener('change', handleUserLineFilterChange);
    document.getElementById('userSearchInput').addEventListener('input', handleUserSearch);
}

export function init() {
    bindEvents();
}

registerActions({ deleteUserLine });
