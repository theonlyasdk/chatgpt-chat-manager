(function () {
  if (window.CGCM) return;

  /*
   * Checkbox icons from Ionicons via Iconify, scaled from a 512 × 512 viewBox.
   *
   * The MIT License (MIT)
   * Copyright (c) 2015-present Ionic (http://ionic.io/)
   *
   * Permission is hereby granted, free of charge, to any person obtaining a copy
   * of this software and associated documentation files (the "Software"), to deal
   * in the Software without restriction, including without limitation the rights
   * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   * copies of the Software, and to permit persons to whom the Software is
   * furnished to do so, subject to the following conditions:
   *
   * The above copyright notice and this permission notice shall be included in
   * all copies or substantial portions of the Software.
   *
   * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
   * THE SOFTWARE.
   */
  const ICONS = {
    'checkbox-off': '<circle transform="scale(.046875)" cx="256" cy="256" r="192" stroke-width="32"/>',
    'checkbox-on': '<path transform="scale(.046875)" fill="currentColor" stroke="none" d="M256 48C141.31 48 48 141.31 48 256s93.31 208 208 208s208-93.31 208-208S370.69 48 256 48m108.25 138.29l-134.4 160a16 16 0 0 1-12 5.71h-.27a16 16 0 0 1-11.89-5.3l-57.6-64a16 16 0 1 1 23.78-21.4l45.29 50.32l122.59-145.91a16 16 0 0 1 24.5 20.58"/>',
    'checkbox-mixed': '<path transform="scale(.046875)" fill="currentColor" stroke="none" d="M256 48C141.31 48 48 141.31 48 256s93.31 208 208 208s208-93.31 208-208S370.69 48 256 48m80 224H176a16 16 0 0 1 0-32h160a16 16 0 0 1 0 32"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    minus: '<path d="M5 12h14"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>',
    archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    unarchive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M12 17v-6"/><path d="m9 14 3-3 3 3"/>',
    star: '<path d="M12 2.5l2.95 5.98 6.6.96-4.78 4.65 1.13 6.58L12 17.57l-5.9 3.1 1.13-6.58L2.45 9.44l6.6-.96L12 2.5z"/>',
    pencil: '<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    'arrow-up-right': '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.74-6L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.74 6L3 16"/><path d="M3 21v-5h5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    'arrow-up': '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8M16 17H8M10 9H8"/>',
    braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    type: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    sparkles: '<path d="M12 3l1.9 5.7a2 2 0 0 0 1.4 1.4L21 12l-5.7 1.9a2 2 0 0 0-1.4 1.4L12 21l-1.9-5.7a2 2 0 0 0-1.4-1.4L3 12l5.7-1.9a2 2 0 0 0 1.4-1.4L12 3z"/>',
    'panel-left': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
    sort: '<path d="m3 8 4-4 4 4"/><path d="M7 4v16"/><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 9h18"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    'list-checks': '<path d="m3 7 2 2 4-4"/><path d="m3 17 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.22-8.56"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15.3 15.3 0 0 1 4 9 15.3 15.3 0 0 1-4 9 15.3 15.3 0 0 1-4-9 15.3 15.3 0 0 1 4-9z"/>',
    at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
    'user-circle': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 19a6.5 6.5 0 0 1 11 0"/>',
    'life-buoy': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.5 3.5M14.9 14.9l3.5 3.5M14.9 9.1l3.5-3.5M5.6 18.4l3.5-3.5"/>',
    'audio-lines': '<path d="M2 10v4M6 6v12M10 3v18M14 8v8M18 5v14M22 10v4"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'
  };

  function icon(name, size, cls) {
    const t = document.createElement('template');
    t.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' +
      (size || 20) +
      '" height="' +
      (size || 20) +
      '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
      (cls ? ' class="' + cls + '"' : '') +
      '>' +
      (ICONS[name] || ICONS.info) +
      '</svg>';
    return t.content.firstChild;
  }

  function el(tag, attrs) {
    const node = document.createElement(tag);
    attrs = attrs || {};
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'style') node.style.cssText = v;
      else if (k === 'checked' || k === 'indeterminate' || k === 'disabled' || k === 'value') node[k] = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }

  function append(node, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (c) { append(node, c); });
      return;
    }
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }

  const CTX = new WeakMap();

  function closeMenu(c) {
    while (c.stack.length) {
      const level = c.stack.pop();
      level.el.remove();
    }
  }

  function ctx(root) {
    let c = CTX.get(root);
    if (c) return c;
    c = { root: root, layers: [], stack: [], cleanups: [] };
    const onKey = function (e) {
      if (e.key !== 'Escape') return;
      if (c.stack.length) {
        e.stopPropagation();
        e.preventDefault();
        closeMenu(c);
      } else if (c.layers.length) {
        e.stopPropagation();
        e.preventDefault();
        c.layers[c.layers.length - 1]();
      }
    };
    const onDown = function (e) {
      if (!c.stack.length) return;
      const path = e.composedPath();
      if (c.stack.some(function (s) { return path.includes(s.el); })) return;
      if (path.includes(c.stack[0].anchor)) return;
      closeMenu(c);
    };
    const onScroll = function (e) {
      if (!c.stack.length) return;
      const path = e.composedPath();
      if (c.stack.some(function (s) { return path.includes(s.el); })) return;
      const t = e.target;
      const winScroll = t === document || t === window || t === document.documentElement || t === document.body;
      if (!winScroll && !path.includes(c.root)) return;
      if (winScroll && c.stack.every(function (s) { return s.sx === window.scrollX && s.sy === window.scrollY; })) return;
      closeMenu(c);
    };
    const onResize = function () { closeMenu(c); };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    c.cleanups.push(function () {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
    });
    CTX.set(root, c);
    return c;
  }

  function destroyCtx(root) {
    const c = CTX.get(root);
    if (!c) return;
    closeMenu(c);
    c.layers.length = 0;
    c.cleanups.forEach(function (fn) { fn(); });
    CTX.delete(root);
  }

  function position(pop, anchor, placement) {
    pop.style.visibility = 'hidden';
    pop.style.left = '0px';
    pop.style.top = '0px';
    const r = anchor.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left, top, origin;
    if (placement === 'right-start') {
      left = r.right + 6;
      top = r.top - 8;
      origin = 'top left';
      if (left + w > vw - 8) {
        left = r.left - w - 6;
        origin = 'top right';
      }
    } else if (placement === 'bottom-end') {
      left = r.right - w;
      top = r.bottom + 6;
      origin = 'top right';
    } else {
      left = r.left;
      top = r.bottom + 6;
      origin = 'top left';
    }
    if (top + h > vh - 8) {
      const above = r.top - h - 6;
      if (above >= 8) {
        top = above;
        origin = origin.replace('top', 'bottom');
      } else {
        top = Math.max(8, vh - 8 - h);
      }
    }
    left = Math.min(Math.max(8, left), Math.max(8, vw - 8 - w));
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.style.transformOrigin = origin;
    pop.style.visibility = '';
  }

  function openMenu(root, anchor, items, opts) {
    opts = opts || {};
    const c = ctx(root);
    if (!opts.sub) closeMenu(c);
    const depth = c.stack.length;
    const pop = el('div', { class: 'cm-popover cm-scroll', role: 'menu' });
    items.forEach(function (it) {
      if (!it) return;
      if (it.divider) {
        pop.append(el('div', { class: 'cm-popover-div' }));
        return;
      }
      if (it.head) {
        const headRow = el('button', {
          class: 'cm-popover-row cm-popover-head',
          type: 'button',
          onclick: function (e) {
            e.stopPropagation();
            if (it.head.onSelect) {
              closeMenu(c);
              it.head.onSelect();
            }
          }
        },
          avatar(it.head.name, 32),
          el('div', { class: 'cm-pop-head-text' },
            el('div', { class: 'cm-popover-head-name', text: it.head.name }),
            it.head.sub ? el('div', { class: 'cm-popover-head-sub', text: it.head.sub }) : null
          ),
          it.head.chevron ? el('span', { class: 'cm-pop-chev' }, icon('chevron-right', 16)) : null
        );
        pop.append(headRow);
        return;
      }
      const row = el('button', {
        class: 'cm-popover-row' + (it.danger ? ' cm-danger' : ''),
        role: 'menuitem',
        onclick: function (e) {
          e.stopPropagation();
          if (it.children) {
            while (c.stack.length > depth + 1) c.stack.pop().el.remove();
            if (c.stack.length === depth + 1 && c.stack[depth].anchor === row) {
              c.stack.pop().el.remove();
              return;
            }
            openMenu(root, row, it.children, { sub: true, placement: 'right-start' });
            return;
          }
          closeMenu(c);
          if (it.onSelect) it.onSelect();
        }
      });
      if (it.icon) row.append(el('span', { class: 'cm-pop-ic' }, icon(it.icon, 20)));
      row.append(el('span', { class: 'cm-pop-label', text: it.label }));
      if (it.checked) row.append(el('span', { class: 'cm-pop-check' }, icon('check', 16)));
      if (it.children) row.append(el('span', { class: 'cm-pop-chev' }, icon('chevron-right', 16)));
      pop.append(row);
    });
    root.append(pop);
    position(pop, anchor, opts.placement || 'bottom-start');
    requestAnimationFrame(function () { pop.classList.add('cm-open'); });
    c.stack.push({ el: pop, anchor: anchor, sx: window.scrollX, sy: window.scrollY });
    return pop;
  }

  function button(o) {
    o = o || {};
    const b = el('button', {
      class: 'cm-btn cm-btn-' + (o.variant || 'secondary') + (o.size === 'sm' ? ' cm-btn-sm' : '') + (o.class ? ' ' + o.class : ''),
      type: 'button',
      disabled: o.disabled || false,
      'aria-label': o.aria || null,
      'data-cm-tip': o.tip || null,
      onclick: o.onClick || null
    });
    if (o.icon) b.append(icon(o.icon, o.iconSize || 16));
    if (o.label != null) b.append(el('span', { text: o.label }));
    if (o.iconRight) b.append(icon(o.iconRight, 16));
    return b;
  }

  function iconBtn(o) {
    o = o || {};
    return el('button', {
      class: 'cm-icon-btn' + (o.class ? ' ' + o.class : ''),
      type: 'button',
      'aria-label': o.label || o.tip || 'Action',
      'data-cm-tip': o.tip || null,
      disabled: o.disabled || false,
      onclick: o.onClick || null
    }, icon(o.icon, o.size || 20));
  }

  function checkbox(o) {
    o = o || {};
    const input = el('input', {
      type: 'checkbox',
      'aria-label': o.label || 'Select',
      checked: o.checked || false,
      onclick: function (e) { e.stopPropagation(); },
      onchange: function (e) { if (o.onChange) o.onChange(e.target.checked, e); }
    });
    if (o.indeterminate) input.indeterminate = true;
    const box = el('span', { class: 'cm-check-box', 'aria-hidden': 'true' },
      icon('checkbox-off', 22, 'cm-check-off'),
      icon('checkbox-on', 22, 'cm-check-on'),
      icon('checkbox-mixed', 22, 'cm-check-mid')
    );
    const wrap = el('span', { class: 'cm-check' }, input, box);
    return { el: wrap, input: input };
  }

  function segmented(o) {
    const wrap = el('div', {
      class: 'cm-seg' + (o.size === 'sm' ? ' cm-seg-sm' : ''),
      role: 'tablist',
      'aria-label': o.label || 'View',
      style: '--cm-seg-count:' + o.options.length
    });
    const ind = el('span', { class: 'cm-seg-ind', 'aria-hidden': 'true', hidden: true });
    const move = function (index) {
      ind.hidden = false;
      ind.style.transform = 'translateX(' + (index * 100) + '%)';
    };
    wrap.append(ind);
    let active = null;
    o.options.forEach(function (opt, index) {
      const selected = opt.value === o.value;
      const b = el('button', {
        class: 'cm-seg-item' + (selected ? ' cm-active' : ''),
        type: 'button',
        role: 'tab',
        'aria-selected': String(selected),
        text: opt.label,
        onclick: function () {
          if (active === b) return;
          if (active) {
            active.classList.remove('cm-active');
            active.setAttribute('aria-selected', 'false');
          }
          b.classList.add('cm-active');
          b.setAttribute('aria-selected', 'true');
          active = b;
          move(index);
          if (o.onChange) o.onChange(opt.value);
        }
      });
      if (selected) {
        active = b;
        move(index);
      }
      wrap.append(b);
    });
    return wrap;
  }

  function searchField(o) {
    o = o || {};
    const input = el('input', {
      type: 'text',
      placeholder: o.placeholder || 'Search',
      value: o.value || '',
      'aria-label': o.placeholder || 'Search',
      oninput: function (e) { if (o.onInput) o.onInput(e.target.value); }
    });
    const wrap = el('div', { class: 'cm-search' + (o.class ? ' ' + o.class : '') },
      icon('search', 20),
      input
    );
    return { el: wrap, input: input };
  }

  function composer(o) {
    o = o || {};
    const input = el('input', {
      type: 'text',
      placeholder: o.placeholder || 'Ask anything',
      'aria-label': o.placeholder || 'Ask anything',
      onkeydown: function (e) {
        if (e.key === 'Enter' && input.value.trim() && o.onSend) {
          o.onSend(input.value.trim());
          input.value = '';
        }
      }
    });
    const send = iconBtn({
      icon: 'audio-lines',
      label: 'Voice mode',
      tip: 'Voice mode',
      class: 'cm-green',
      size: 20,
      onClick: function () {
        if (o.onVoice) o.onVoice();
        input.focus();
      }
    });
    return el('div', { class: 'cm-composer' },
      iconBtn({ icon: 'plus', label: 'Attach', tip: 'Attach files', onClick: o.onAttach || null }),
      input,
      el('button', { class: 'cm-composer-model', type: 'button', onclick: o.onModel || null },
        el('span', { text: o.model || 'Model' }),
        icon('chevron-down', 16)
      ),
      iconBtn({ icon: 'mic', label: 'Dictate', tip: 'Dictate', onClick: o.onMic || null }),
      send
    );
  }

  function avatar(name, size) {
    const initials = String(name || '?')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (p) { return p[0].toUpperCase(); })
      .join('') || '?';
    return el('span', {
      class: 'cm-avatar' + (size === 28 ? ' cm-avatar-28' : ''),
      text: initials,
      'aria-hidden': 'true'
    });
  }

  function navRow(o) {
    return el('button', {
      class: 'cm-nav-row' + (o.active ? ' cm-active' : ''),
      type: 'button',
      'data-cm-tip': o.tip || null,
      onclick: o.onClick || null
    },
      el('span', { class: 'cm-nav-ic' }, icon(o.icon, 20)),
      el('span', { text: o.label })
    );
  }

  function sectionHead(o) {
    const b = el('button', {
      class: 'cm-section-head',
      type: 'button',
      'aria-expanded': 'true',
      onclick: function () {
        const collapsed = b.classList.toggle('cm-collapsed');
        b.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        if (o.onToggle) o.onToggle(collapsed);
      }
    },
      el('span', { text: o.label }),
      icon('chevron-down', 16)
    );
    return b;
  }

  function listRow(o) {
    return el('div', { class: 'cm-list-row' },
      el('span', { class: 'cm-tile' }, icon(o.icon || 'message', 20)),
      el('div', { class: 'cm-list-text' },
        el('div', { class: 'cm-list-title', text: o.title }),
        el('div', { class: 'cm-list-sub', text: o.sub || '' })
      ),
      o.trailing || null
    );
  }

  function badge(text, iconName) {
    return el('span', { class: 'cm-badge' },
      iconName ? icon(iconName, 12) : null,
      el('span', { text: text })
    );
  }

  function skeletonRows(n) {
    const wrap = el('div', { 'aria-hidden': 'true' });
    for (let i = 0; i < (n || 6); i++) {
      wrap.append(
        el('div', { class: 'cm-skel' },
          el('span', { class: 'cm-skel-block cm-skel-tile' }),
          el('div', { class: 'cm-skel-lines' },
            el('span', { class: 'cm-skel-block', style: 'height:14px;width:' + (45 + ((i * 13) % 35)) + '%' }),
            el('span', { class: 'cm-skel-block', style: 'height:10px;width:' + (25 + ((i * 7) % 20)) + '%' })
          )
        )
      );
    }
    return wrap;
  }

  function emptyState(o) {
    return el('div', { class: o.error ? 'cm-error' : 'cm-empty' },
      icon(o.icon || 'inbox', 40),
      el('div', { class: o.error ? 'cm-error-title' : 'cm-empty-title', text: o.title }),
      o.sub ? el('div', { class: o.error ? 'cm-error-sub' : 'cm-empty-sub', text: o.sub }) : null,
      o.action || null
    );
  }

  function tooltip(root) {
    const c = ctx(root);
    if (c.tip) return;
    const tip = el('div', { class: 'cm-tooltip', role: 'tooltip' });
    root.append(tip);
    c.tip = tip;
    let timer = null;
    let current = null;
    const hide = function () {
      clearTimeout(timer);
      current = null;
      tip.classList.remove('cm-open');
    };
    const show = function (t) {
      const msg = t.getAttribute('data-cm-tip');
      if (!msg || !t.isConnected) return;
      current = t;
      tip.textContent = msg;
      tip.style.visibility = 'hidden';
      tip.classList.add('cm-open');
      const r = t.getBoundingClientRect();
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      let left = r.left + r.width / 2 - w / 2;
      left = Math.min(Math.max(8, left), Math.max(8, window.innerWidth - 8 - w));
      let top = r.top - h - 6;
      if (top < 8) top = r.bottom + 6;
      tip.style.left = left + 'px';
      tip.style.top = top + 'px';
      tip.style.visibility = '';
    };
    root.addEventListener('pointerover', function (e) {
      const t = e.target.closest ? e.target.closest('[data-cm-tip]') : null;
      if (!t || t === current) return;
      hide();
      timer = setTimeout(function () { show(t); }, 250);
    });
    root.addEventListener('pointerout', function (e) {
      const t = e.target.closest ? e.target.closest('[data-cm-tip]') : null;
      if (t && (!e.relatedTarget || !t.contains(e.relatedTarget))) hide();
    });
    root.addEventListener('pointerdown', hide, true);
    root.addEventListener('focusin', function (e) {
      const t = e.target.closest ? e.target.closest('[data-cm-tip]') : null;
      if (t) show(t);
    });
    root.addEventListener('focusout', hide);
    root.addEventListener('scroll', hide, true);
    c.tipHide = hide;
  }

  function toast(root, message, o) {
    o = o || {};
    const c = ctx(root);
    if (!c.toasts || !c.toasts.isConnected) {
      c.toasts = el('div', { class: 'cm-toasts', 'aria-live': 'polite' });
      root.append(c.toasts);
    }
    const host = c.toasts;
    while (host.children.length >= 4) host.firstChild.remove();
    const type = o.type || 'info';
    const iconName = type === 'success' ? 'check-circle' : type === 'error' ? 'alert' : 'info';
    const t = el('div', { class: 'cm-toast', role: 'status' },
      el('span', { class: 'cm-toast-ic-' + type }, icon(iconName, 18)),
      el('span', { class: 'cm-toast-msg', text: message })
    );
    let timer = null;
    const dismiss = function () {
      clearTimeout(timer);
      if (!t.isConnected) return;
      t.classList.add('cm-leaving');
      setTimeout(function () { t.remove(); }, 160);
    };
    if (o.action) {
      t.append(el('button', {
        class: 'cm-toast-action',
        type: 'button',
        text: o.action.label,
        onclick: function () {
          dismiss();
          o.action.onClick();
        }
      }));
    }
    t.append(iconBtn({ icon: 'x', label: 'Dismiss', size: 14, class: 'cm-icon-btn-sm', onClick: dismiss }));
    host.append(t);
    timer = setTimeout(dismiss, o.duration || (o.action ? 8000 : 4200));
    return dismiss;
  }

  function focusables(container) {
    return Array.prototype.filter.call(
      container.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'),
      function (n) { return !n.disabled && n.offsetParent !== null; }
    );
  }

  let nextModalId = 0;

  function modal(root, o) {
    o = o || {};
    const c = ctx(root);
    const prev = root.getRootNode().activeElement || document.activeElement;
    const bodyId = o.body ? 'cm-modal-body-' + (++nextModalId) : null;
    const panel = el('div', {
      class: 'cm-modal cm-scroll',
      role: o.role || 'dialog',
      'aria-modal': 'true',
      'aria-label': o.title || 'Dialog',
      'aria-describedby': bodyId,
      tabindex: '-1',
      style: o.width ? 'width:' + o.width + 'px' : null
    });
    if (o.title) panel.append(el('div', { class: 'cm-modal-title', text: o.title }));
    if (o.body) panel.append(el('div', { class: 'cm-modal-body', id: bodyId, text: o.body }));
    if (o.content) panel.append(el('div', { class: 'cm-modal-content' }, o.content));
    if (o.actions && o.actions.length) panel.append(el('div', { class: 'cm-modal-actions' }, o.actions));
    const overlay = el('div', {
      class: 'cm-overlay' + (o.top ? ' cm-overlay-top' : ''),
      onpointerdown: function (e) {
        if (e.target === overlay && o.dismissible !== false) close();
      }
    }, panel);
    let closed = false;
    const close = function () {
      if (closed) return;
      closed = true;
      const i = c.layers.indexOf(escape);
      if (i >= 0) c.layers.splice(i, 1);
      overlay.remove();
      if (prev && prev.isConnected && prev.focus) prev.focus();
      if (o.onClose) o.onClose();
    };
    const escape = function () {
      if (o.dismissible !== false) close();
    };
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      const f = focusables(panel);
      if (!f.length) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const active = panel.getRootNode().activeElement || document.activeElement;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    });
    root.append(overlay);
    c.layers.push(escape);
    requestAnimationFrame(function () {
      if (!panel.isConnected || c.layers.at(-1) !== escape) return;
      const target = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
      target.focus();
    });
    return { close: close, overlay: overlay, panel: panel };
  }

  function confirmDialog(root, o) {
    const m = modal(root, {
      role: o.danger === false ? 'dialog' : 'alertdialog',
      title: o.title,
      body: o.body,
      top: true,
      width: 420,
      actions: [
        button({ label: o.cancelLabel || 'Cancel', variant: 'secondary', onClick: function () { m.close(); } }),
        button({
          label: o.confirmLabel || 'Confirm',
          variant: o.danger === false ? 'primary' : 'danger-solid',
          onClick: function () {
            m.close();
            if (o.onConfirm) o.onConfirm();
          }
        })
      ]
    });
    return m;
  }

  function progress() {
    const fill = el('div', { class: 'cm-progress-fill' });
    const track = el('div', { class: 'cm-progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' }, fill);
    return {
      el: track,
      set: function (done, total) {
        const pct = total ? Math.round((done / total) * 100) : 0;
        fill.style.width = pct + '%';
        track.setAttribute('aria-valuenow', String(pct));
      }
    };
  }

  function themeOf() {
    const cl = document.documentElement.classList;
    if (cl.contains('light')) return 'light';
    if (cl.contains('dark')) return 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function observeTheme(cb) {
    const obs = new MutationObserver(function () { cb(themeOf()); });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    return obs;
  }

  function mountShadow(o) {
    o = o || {};
    const theme = o.theme || themeOf();
    const host = document.createElement('div');
    host.style.cssText = 'position:relative;z-index:' + (o.z || 2147482000) + ';';
    if (theme === 'light') host.classList.add('cm-light');
    const shadow = host.attachShadow({ mode: 'open' });
    const base = CGCM.assetBase || '';
    const styles = ['tokens.css', 'components.css'].map(function (f) {
      return new Promise(function (resolve) {
        shadow.append(el('link', {
          rel: 'stylesheet',
          href: base + f,
          onload: function () { resolve(true); },
          onerror: function () { resolve(false); }
        }));
      });
    });
    const root = el('div', { class: 'cgcm' + (theme === 'light' ? ' cm-light' : '') });
    const dialog = o.dialogLabel ? el('dialog', {
      class: 'cm-manager-dialog',
      'aria-label': o.dialogLabel
    }, root) : null;
    shadow.append(dialog || root);
    document.body.append(host);
    const ready = Promise.all(styles).then(function (loaded) { return loaded.every(Boolean); });
    return { host: host, shadow: shadow, root: root, dialog: dialog, ready: ready };
  }

  function setTheme(mount, theme) {
    mount.root.classList.toggle('cm-light', theme === 'light');
    mount.host.classList.toggle('cm-light', theme === 'light');
  }

  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  function debounce(fn, ms) {
    let t = null;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, ms);
    };
  }

  function toDate(v) {
    if (v == null) return null;
    if (typeof v === 'number') return new Date(v < 1e12 ? v * 1000 : v);
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  function fmtRel(v) {
    const d = toDate(v);
    if (!d) return '';
    const s = Math.max(0, (Date.now() - d.getTime()) / 1000);
    if (s < 45) return 'just now';
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + 'm ago';
    if (s < 86400) return Math.round(s / 3600) + 'h ago';
    if (s < 604800) return Math.round(s / 86400) + 'd ago';
    const opts = { month: 'short', day: 'numeric' };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString('en-US', opts);
  }

  function fmtDate(v) {
    const d = toDate(v);
    if (!d) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function stamp() {
    const d = new Date();
    const p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  function download(filename, mime, data) {
    const blob = new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: filename, style: 'display:none' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  async function pool(items, worker, o) {
    o = o || {};
    const concurrency = Math.max(1, Math.min(o.concurrency || 3, items.length || 1));
    let i = 0;
    let done = 0;
    const errors = [];
    const lane = async function () {
      while (i < items.length) {
        if (o.cancelled && o.cancelled()) return;
        const item = items[i++];
        try {
          await worker(item);
        } catch (e) {
          errors.push({ item: item, error: e });
        }
        done++;
        if (o.onProgress) o.onProgress(done, items.length);
      }
    };
    const lanes = [];
    for (let k = 0; k < concurrency; k++) lanes.push(lane());
    await Promise.all(lanes);
    return errors;
  }

  window.CGCM = {
    ICONS: ICONS,
    icon: icon,
    el: el,
    ctx: ctx,
    destroyCtx: destroyCtx,
    openMenu: openMenu,
    closeMenu: function (root) { closeMenu(ctx(root)); },
    button: button,
    iconBtn: iconBtn,
    checkbox: checkbox,
    segmented: segmented,
    searchField: searchField,
    composer: composer,
    avatar: avatar,
    navRow: navRow,
    sectionHead: sectionHead,
    listRow: listRow,
    badge: badge,
    skeletonRows: skeletonRows,
    emptyState: emptyState,
    tooltip: tooltip,
    toast: toast,
    modal: modal,
    focusables: focusables,
    confirmDialog: confirmDialog,
    progress: progress,
    themeOf: themeOf,
    observeTheme: observeTheme,
    mountShadow: mountShadow,
    setTheme: setTheme,
    sleep: sleep,
    debounce: debounce,
    fmtRel: fmtRel,
    fmtDate: fmtDate,
    stamp: stamp,
    download: download,
    pool: pool,
    assetBase: ''
  };
})();
