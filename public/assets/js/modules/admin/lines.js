import { api } from '../api.js';
import { escapeHtml, showToast, closeModal, showConfirmModal } from '../utils.js';
import { getState, setLines } from './state.js';
import { registerActions } from './actions.js';

export async function loadLines() {
    try {
        const response = await api('GET', '/admin/lines');
        if (response.success) {
            setLines(response.data);
            renderLinesTable();
        }
    } catch (error) {
        showToast('Lỗi tải danh sách LINE', 'error');
    }
}

const ICON_EDIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>';
const ICON_DELETE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path></svg>';

function getLineSearchTerm() {
    const input = document.getElementById('linesSearch');
    return input ? input.value.toLowerCase().trim() : '';
}

export function renderLinesTable() {
    const state = getState();
    const tbody = document.querySelector('#linesTable tbody');
    const summary = document.getElementById('linesSummary');
    const foot = document.getElementById('linesFoot');
    const activeCount = state.lines.filter(l => l.is_active == 1).length;
    summary.textContent = `${state.lines.length} LINE, ${activeCount} đang dùng. Danh sách tự đồng bộ từ hệ thống nhân sự.`;

    const term = getLineSearchTerm();
    const rows = term
        ? state.lines.filter(l => `${l.ma_line} ${l.ten_line}`.toLowerCase().includes(term))
        : state.lines;
    foot.textContent = `${rows.length} dòng`;

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="is-empty">${state.lines.length === 0 ? 'Chưa có LINE nào' : 'Không có LINE phù hợp'}</td></tr>`;
        return;
    }

    tbody.innerHTML = rows.map(line => `
        <tr data-fn="editLine" data-args="[${Number(line.id)}]">
            <td class="is-title">${escapeHtml(line.ma_line)}</td>
            <td class="is-sub">${escapeHtml(line.ten_line)}</td>
            <td class="is-side"><span class="bns-status ${line.is_active == 1 ? 'is-on' : 'is-off'}">${line.is_active == 1 ? 'Đang dùng' : 'Đã tắt'}</span></td>
            <td class="is-actions">
                <button type="button" class="bns-button is-icon" data-fn="editLine" data-args="[${Number(line.id)}]" aria-label="Sửa LINE ${escapeHtml(line.ma_line)}" title="Sửa LINE ${escapeHtml(line.ma_line)}">${ICON_EDIT}</button>
                <button type="button" class="bns-button is-icon is-danger max-sm:hidden" data-fn="deleteLine" data-args="[${Number(line.id)}]" aria-label="Xóa LINE ${escapeHtml(line.ma_line)}" title="Xóa LINE ${escapeHtml(line.ma_line)}">${ICON_DELETE}</button>
            </td>
        </tr>
    `).join('');
}

export function showLineModal(lineId = null) {
    const state = getState();
    const modal = document.getElementById('lineModal');
    const title = document.getElementById('lineModalTitle');
    const form = document.getElementById('lineForm');
    const isActiveGroup = document.getElementById('isActiveGroup');
    const deleteBtn = document.getElementById('lineDeleteBtn');

    form.reset();
    document.getElementById('lineId').value = '';

    if (lineId) {
        title.textContent = 'Sửa LINE';
        isActiveGroup.classList.remove('hidden');
        deleteBtn.classList.remove('hidden');
        deleteBtn.dataset.args = JSON.stringify([Number(lineId)]);
        const line = state.lines.find(l => l.id == lineId);
        if (line) {
            document.getElementById('lineId').value = line.id;
            document.getElementById('maLine').value = line.ma_line;
            document.getElementById('tenLine').value = line.ten_line;
            document.getElementById('isActive').checked = line.is_active == 1;
        }
    } else {
        title.textContent = 'Thêm LINE mới';
        isActiveGroup.classList.add('hidden');
        deleteBtn.classList.add('hidden');
        delete deleteBtn.dataset.args;
    }
    
    modal.classList.remove('hidden');
}

export function editLine(lineId) {
    showLineModal(lineId);
}

export async function handleLineSubmit(e) {
    e.preventDefault();
    
    const lineId = document.getElementById('lineId').value;
    const ma_line = document.getElementById('maLine').value.trim();
    const ten_line = document.getElementById('tenLine').value.trim();
    const is_active = document.getElementById('isActive').checked ? 1 : 0;
    
    try {
        let response;
        if (lineId) {
            response = await api('PUT', `/admin/lines/${lineId}`, { ma_line, ten_line, is_active });
        } else {
            response = await api('POST', '/admin/lines', { ma_line, ten_line });
        }
        
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('lineModal');
            loadLines();
        } else {
            showToast(response.message, 'error');
        }
    } catch (error) {
        showToast('Lỗi lưu LINE', 'error');
    }
}

export function deleteLine(lineId) {
    showConfirmModal('Bạn có chắc muốn xóa LINE này?', async () => {
        try {
            const response = await api('DELETE', `/admin/lines/${lineId}`);
            if (response.success) {
                showToast(response.message, 'success');
                closeModal('lineModal');
                loadLines();
            } else {
                showToast(response.message, 'error');
            }
        } catch (error) {
            showToast('Lỗi xóa LINE', 'error');
        }
        closeModal('confirmModal');
    }, 'Xác nhận xóa', 'danger');
}

export function bindEvents() {
    document.querySelectorAll('#addLineBtn, #addLineBarBtn').forEach(btn => {
        btn.addEventListener('click', () => showLineModal());
    });
    document.getElementById('linesSearch').addEventListener('input', renderLinesTable);
    document.getElementById('lineForm').addEventListener('submit', handleLineSubmit);
}

export function init() {
    bindEvents();
}

registerActions({ editLine, deleteLine });
