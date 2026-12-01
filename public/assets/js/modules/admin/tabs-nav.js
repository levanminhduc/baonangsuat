import { readPageData } from '../page-data.js';

const SKELETON_ROWS = 6;
const SKELETON_ROW = '<tr data-skeleton><td colspan="99"><span class="bns-skeleton"></span></td></tr>';

export function getTabGroup(tabName) {
    return readPageData('adminTabGroups')[tabName] || null;
}

function moveUnderline(wrap, selected) {
    const bar = wrap.querySelector('.bns-tabs');
    if (!bar) return;
    bar.style.setProperty('--tab-x', (selected ? selected.offsetLeft : 0) + 'px');
    bar.style.setProperty('--tab-w', (selected ? selected.offsetWidth : 0) + 'px');
}

export function showTabGroup(tabName) {
    const group = getTabGroup(tabName);
    document.querySelectorAll('[data-tab-group]').forEach(wrap => {
        const visible = wrap.dataset.tabGroup === group;
        wrap.classList.toggle('hidden', !visible);
        let selected = null;
        wrap.querySelectorAll('[data-tab]').forEach(link => {
            const on = link.dataset.tab === tabName || link.dataset.tabAlso === tabName;
            link.setAttribute('aria-selected', String(on));
            if (on) selected = link;
        });
        if (visible) moveUnderline(wrap, selected);
    });
    return group;
}

export function playTabEnter(content) {
    if (!content) return;
    content.classList.remove('is-entering');
    void content.offsetWidth;
    content.classList.add('is-entering');
}

export function showSkeleton(tabName) {
    const body = document.querySelector(`#${tabName}Tab tbody`);
    if (body && !body.querySelector('[data-skeleton]')) body.insertAdjacentHTML('afterbegin', SKELETON_ROW.repeat(SKELETON_ROWS));
}

export function clearSkeleton(tabName) {
    document.querySelectorAll(`#${tabName}Tab [data-skeleton]`).forEach(row => row.remove());
}
