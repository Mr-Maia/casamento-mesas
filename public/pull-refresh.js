// Puxar para atualizar. O scroll das páginas é interno (listas, sala), por isso o browser não o faz sozinho,
// e na app instalada nem sequer há botão de recarregar. Dentro da app recarrega-a toda (todas as secções)
// e o separador onde estávamos mantém-se.
(() => {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const THRESHOLD = 110;
  let y0 = null, dy = 0, bar = null;

  const scroller = (el) => {
    for (; el && el.nodeType === 1 && el !== document.documentElement; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight) return el;
    }
    return document.scrollingElement;
  };
  // fora: a sala (que se arrasta com o dedo), diálogos e o arrastar de convidados
  const blocked = (el) => el.closest('.roomscroll, .stage, dialog, input, textarea, select, [data-guest-drag]');
  const hide = () => { if (bar) { bar.remove(); bar = null; } };
  const show = () => {
    if (!bar) {
      bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;left:50%;top:0;z-index:2147483000;padding:7px 14px;border-radius:999px;font:600 12.5px system-ui,sans-serif;'
        + 'background:#fffdf9;color:#1f6560;border:1px solid #ece2d9;box-shadow:0 4px 14px rgba(74,52,40,.2);pointer-events:none;white-space:nowrap';
      document.body.append(bar);
    }
    const ready = dy >= THRESHOLD;
    bar.textContent = ready ? 'Soltar para atualizar' : 'Puxar para atualizar';
    bar.style.transform = `translate(-50%, ${Math.min(dy * 0.45, 64) - 8}px)`;
    bar.style.opacity = Math.min(1, dy / 60);
  };

  addEventListener('touchstart', (e) => {
    y0 = null; dy = 0;
    if (e.touches.length !== 1 || blocked(e.target)) return;
    if (scroller(e.target).scrollTop <= 0) y0 = e.touches[0].clientY;
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (y0 === null) return;
    if (e.touches.length !== 1) { y0 = null; hide(); return; }
    dy = e.touches[0].clientY - y0;
    if (dy <= 8) { hide(); if (dy < 0) y0 = null; return; }
    show();
  }, { passive: true });
  const end = () => {
    const go = y0 !== null && dy >= THRESHOLD;
    y0 = null; dy = 0; hide();
    if (!go) return;
    if (self !== top) { try { top.postMessage({ casamento: 'refresh' }, location.origin); return; } catch {} }
    location.reload();
  };
  addEventListener('touchend', end, { passive: true });
  addEventListener('touchcancel', () => { y0 = null; dy = 0; hide(); }, { passive: true });
})();
