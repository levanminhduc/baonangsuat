// Chụp computed style toàn DOM của trang sống theo kịch bản, mỗi trạng thái một JSON; so bằng tools/computed-style-diff.js.
// Chạy: sửa BASE/SINK/WIDTHS/STEPS, dán cả file vào Playwright MCP browser_run_code. SINK nhận POST ?name=<trạng thái> (rỗng = trả JSON về).
// Đo nguyên trạng: không gỡ .hidden / display:none. FREEZE là các phần tử có chữ đổi theo thời gian.
async (page) => {
  const BASE = 'http://127.0.0.1:8766/baonangsuat/';
  const SINK = '';
  const WIDTHS = [1366, 390];
  const FREEZE = ['#server-clock'];
  const STEPS = [
    { name: 'admin-lines', url: 'admin.php#/lines' },
    { name: 'admin-lines-edit', url: 'admin.php#/lines', actions: [{ click: '[data-fn="editLine"]' }] },
  ];
  const dump = (freeze) => {
    for (const s of freeze) document.querySelectorAll(s).forEach(e => { e.textContent = '00:00:00'; });
    for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { a.cancel(); } }
    const skip = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE', 'HEAD', 'BASE']);
    const drop = /^(border-(top-right|bottom-left|bottom-right)-radius|border-(start|end)-(start|end)-radius|border-(right|bottom|left)-color|transition-.*|background-position.*|clip|clip-path|caret-color|column-rule-color|row-rule-color|text-decoration-color|text-emphasis-color|-webkit-text-(fill|stroke)-color|perspective-origin|transform-origin|.*-(inline|block)-.*|(inline|block)-size|(min|max)-(inline|block)-size|border-(inline|block)-.*|(margin|padding|inset)-(inline|block).*)$/;
    const table = [], seen = new Map(), els = [];
    for (const el of document.querySelectorAll('*')) {
      if (skip.has(el.tagName) || el.closest('svg') && el.tagName !== 'svg') continue;
      const row = {};
      for (const pseudo of [null, '::before', '::after', '::placeholder']) {
        const cs = getComputedStyle(el, pseudo);
        if (pseudo && pseudo !== '::placeholder' && cs.content === 'none') continue;
        if (pseudo === '::placeholder' && !el.matches('input,textarea')) continue;
        const o = {};
        for (const p of cs) {
          if (p.startsWith('--') || drop.test(p)) continue;
          o[p] = cs.getPropertyValue(p);
        }
        if (o['outline-style'] === 'none') { delete o['outline-color']; delete o['outline-width']; delete o['outline-offset']; }
        for (const sd of ['top', 'right', 'bottom', 'left']) { if (o['border-' + sd + '-width'] === '0px') delete o['border-' + sd + '-color']; }
        row[pseudo || 'el'] = o;
      }
      const js = JSON.stringify(row);
      let i = seen.get(js);
      if (i === undefined) { i = table.length; table.push(row); seen.set(js, i); }
      els.push([el.tagName.toLowerCase() + (el.id ? '#' + el.id : ''), String(el.className.baseVal ?? el.className).trim().split(/\s+/).join('.'), i]);
    }
    return { els, table };
  };
  const result = {};
  const clearStorage = () => page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} });
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await clearStorage();
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: 800 });
    for (const step of STEPS) {
      const name = step.name + '-' + w;
      try {
        await page.goto('about:blank');
        await page.goto((step.base || BASE) + step.url, { waitUntil: 'networkidle' });
        await page.waitForTimeout(400);
        for (const a of step.actions || []) {
          if (a.mobileOnly && w >= 1024) continue;
          if (a.desktopOnly && w < 1024) continue;
          if (a.click) await page.locator(a.click).first().click({ timeout: 4000 });
          if (a.hash) await page.evaluate(h => { location.hash = h; }, a.hash);
          if (a.select) await page.locator(a.select[0]).selectOption(a.select[1], { timeout: 4000 });
          if (a.hover) await page.locator(a.hover).first().hover({ timeout: 4000, force: true });
          if (a.focus) await page.locator(a.focus).first().focus({ timeout: 4000 });
          if (a.run) await page.evaluate(a.run);
          await page.waitForLoadState('networkidle');
          await page.waitForTimeout(a.wait || 400);
        }
        if (!(step.actions || []).some(a => a.hover)) await page.mouse.move(0, 0);
        const r = await page.evaluate(async ([fn, freeze, sink, name]) => {
          const d = (0, eval)('(' + fn + ')')(freeze);
          if (!sink) return d;
          const res = await fetch(sink + (sink.includes('?') ? '&' : '?') + 'name=' + encodeURIComponent(name), { method: 'POST', body: JSON.stringify(d) });
          return { posted: res.status, elements: d.els.length };
        }, [dump.toString(), FREEZE, SINK, name]);
        result[name] = r;
      } catch (e) {
        result[name] = { error: String(e).slice(0, 300) };
      }
      await clearStorage().catch(() => {});
    }
  }
  return result;
}
