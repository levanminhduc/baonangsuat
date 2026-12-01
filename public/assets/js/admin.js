import { Router } from './modules/router.js';
import { closeModal, showToast } from './modules/utils.js';
import { getState, setAdminRouter } from './modules/admin/state.js';
import { runAction } from './modules/admin/actions.js';
import { setActiveNav } from './modules/nav.js';
import { showTabGroup, playTabEnter, showSkeleton, clearSkeleton } from './modules/admin/tabs-nav.js';

// Module Configuration
const modules = {
    'lines': {
        path: './modules/admin/lines.js',
        deps: [],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadLines();
        }
    },
    'user-lines': {
        path: './modules/admin/user-lines.js',
        deps: ['lines', 'permissions'],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadUserLines();
            m.updateUserLineFilterSelect();
        }
    },
    'permissions': {
        path: './modules/admin/permissions.js',
        deps: [],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadUsers();
        }
    },
    'bulk-create': {
        path: './modules/admin/bulk-create.js',
        deps: ['lines', 'ma-hang', 'moc-gio'],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            m.renderFormOptions();
        }
    },
    'ma-hang': {
        path: './modules/admin/ma-hang.js',
        deps: [],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadMaHang();
        }
    },
    'cong-doan': {
        path: './modules/admin/cong-doan.js',
        deps: [],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadCongDoan();
        }
    },
    'routing': {
        path: './modules/admin/routing.js',
        deps: ['lines', 'ma-hang', 'cong-doan'],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            // Routing doesn't load data initially, waits for filter selection
        }
    },
    'presets': {
        path: './modules/admin/presets.js',
        deps: ['moc-gio'], // Needs caList from moc-gio
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadPresets();
        }
    },
    'moc-gio': {
        path: './modules/admin/moc-gio.js',
        deps: ['lines'],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadCaList();
            m.updateMocGioLineSelect();
        }
    },
    'po-subart': {
        path: './modules/admin/po-subart.js',
        deps: ['ma-hang'],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
        }
    },
    'import': {
        path: './modules/admin/import.js',
        deps: [],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
        }
    },
    'import-history': {
        path: './modules/admin/import-history.js',
        deps: [],
        instance: null,
        loaded: false,
        init: async (m) => {
            m.init();
            await m.loadImportHistory(1, true);
        }
    }
};

async function loadModule(name) {
    if (!modules[name]) {
        console.error(`Module ${name} not found`);
        return;
    }

    const moduleConfig = modules[name];
    if (moduleConfig.loaded) return moduleConfig.instance;
    if (moduleConfig.pending) return moduleConfig.pending;

    moduleConfig.pending = (async () => {
        try {
            for (const dep of moduleConfig.deps || []) {
                await loadModule(dep);
            }

            const module = await import(moduleConfig.path);
            moduleConfig.instance = module;

            if (moduleConfig.init) {
                await moduleConfig.init(module);
            }

            moduleConfig.loaded = true;
            return module;
        } catch (error) {
            console.error(`Error loading module ${name}:`, error);
            throw error;
        } finally {
            moduleConfig.pending = null;
        }
    })();

    return moduleConfig.pending;
}

function initRouter() {
    const legacyAliases = {
        'lines': '/lines',
        'user-lines': '/user-lines',
        'permissions': '/permissions',
        'ma-hang': '/ma-hang',
        'cong-doan': '/cong-doan',
        'routing': '/routing',
        'presets': '/presets',
        'moc-gio': '/moc-gio',
        'bulk-create': '/bulk-create',
        'po-subart': '/po-subart',
        'import-history': '/import-history'
    };
    
    const adminRouter = new Router(null, {
        legacyAliases: legacyAliases,
        defaultRoute: '/lines'
    });
    
    // Helper to add routes
    const addTabRoute = (path, tabName) => {
        adminRouter.add(path, () => switchTab(tabName, false));
    };

    Object.keys(modules).forEach(name => {
        addTabRoute('/' + name, name);
    });
    
    setAdminRouter(adminRouter);
    return adminRouter;
}

async function switchTab(tabName, updateHistory = true) {
    const tabContent = document.getElementById(`${tabName}Tab`);
    document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active', 'is-entering'));
    if (tabContent) tabContent.classList.add('active');
    playTabEnter(tabContent);

    const group = showTabGroup(tabName);
    if (group) setActiveNav('admin:' + group, true);

    const pending = modules[tabName] && !modules[tabName].loaded;
    if (pending) showSkeleton(tabName);

    try {
        await loadModule(tabName);

        if (updateHistory) {
            history.pushState(null, null, `#${tabName}`);
        }

        window.scrollTo(0, 0);
    } catch (error) {
        showToast('Lỗi tải dữ liệu. Vui lòng thử lại.', 'error');
        console.error(error);
    } finally {
        clearSkeleton(tabName);
    }
}

function callDataFn(name, rawArgs, extra) {
    const args = rawArgs ? JSON.parse(rawArgs) : [];
    if (extra !== undefined) args.push(extra);
    runAction(name, args);
}

function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
        const closeEl = e.target.closest('[data-action="close-modal"]');
        if (closeEl && (e.target === closeEl || !closeEl.classList.contains('modal'))) {
            closeModal(closeEl.dataset.target);
            return;
        }

        const fnEl = e.target.closest('[data-fn]');
        if (fnEl) {
            callDataFn(fnEl.dataset.fn, fnEl.dataset.args);
            return;
        }

        const assignEl = e.target.closest('[data-action="show-assign-lines"]');
        if (assignEl) {
            const detail = getState().currentPresetDetail;
            if (detail) runAction('showAssignLinesModal', [detail.id]);
        }
    });

    document.addEventListener('change', (e) => {
        const fnEl = e.target.closest('[data-change-fn]');
        if (fnEl) callDataFn(fnEl.dataset.changeFn, fnEl.dataset.args, fnEl.checked);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    bindGlobalEvents();
    
    // Start router
    const adminRouter = initRouter();
    
    // If no hash/route, default to lines which is handled by router's defaultRoute or initial logic
    // Router.start(true) triggers the current route
    adminRouter.start(true);
});
