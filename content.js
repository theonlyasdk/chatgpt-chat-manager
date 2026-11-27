(function () {
  const NS = window.CGCM;
  if (!NS || window.__CGCM_CONTENT__) return;
  window.__CGCM_CONTENT__ = true;

  const el = NS.el;
  const icon = NS.icon;
  const button = NS.button;
  const iconBtn = NS.iconBtn;

  const ROLE_LABEL = { user: 'You', assistant: 'ChatGPT', system: 'System', tool: 'Tool' };

  function toISO(v) {
    const d = v == null ? null : typeof v === 'number' ? new Date(v < 1e12 ? v * 1000 : v) : new Date(v);
    return d && !isNaN(d.getTime()) ? d.toISOString() : null;
  }

  function linearize(conv) {
    const map = conv.mapping || {};
    const msgs = [];
    const push = function (m) {
      if (!m || !m.author) return;
      const role = m.author.role;
      if (role !== 'user' && role !== 'assistant' && role !== 'system' && role !== 'tool') return;
      if (m.metadata && m.metadata.is_visually_hidden_from_conversation) return;
      const c = m.content || {};
      let parts = [];
      if (Array.isArray(c.parts)) {
        parts = c.parts.filter(function (p) { return typeof p === 'string' && p.trim(); });
        if (!parts.length && c.content_type === 'multimodal_text' && c.parts.some(function (p) { return p && p.content_type === 'image_asset_pointer'; })) {
          parts = ['[image]'];
        }
      } else if (typeof c.text === 'string' && c.text.trim()) {
        parts = [c.text];
      }
      const text = parts.join('\n\n').trim();
      if (!text) return;
      msgs.push({ role: role, time: toISO(m.create_time), content: text });
    };
    let cur = conv.current_node ? map[conv.current_node] : null;
    const seen = new Set();
    if (cur) {
      while (cur && !seen.has(cur.id)) {
        seen.add(cur.id);
        push(cur.message);
        cur = cur.parent ? map[cur.parent] : null;
      }
      msgs.reverse();
    } else {
      let node = Object.values(map).find(function (n) { return !n.parent || !map[n.parent]; });
      while (node && !seen.has(node.id)) {
        seen.add(node.id);
        push(node.message);
        node = node.children && node.children.length ? map[node.children[0]] : null;
      }
    }
    return msgs;
  }

  function slug(s) {
    return String(s || 'chat').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'chat';
  }

  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZip(files) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);

    files.forEach(function (f) {
      const name = enc.encode(f.name);
      const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const crc = crc32(data);

      const lh = new Uint8Array(30 + name.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lh.set(name, 30);
      parts.push(lh, data);

      const ch = new Uint8Array(46 + name.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint32(42, offset, true);
      ch.set(name, 46);
      central.push(ch);

      offset += lh.length + data.length;
    });

    const centralSize = central.reduce(function (n, c) { return n + c.length; }, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    const out = new Uint8Array(offset + centralSize + 22);
    let pos = 0;
    parts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    central.forEach(function (c) { out.set(c, pos); pos += c.length; });
    out.set(eocd, pos);
    return out;
  }

  function formatMarkdownEntry(e) {
    const head =
      '# ' + e.title + '\n\n' +
      '_Created ' + NS.fmtDate(e.create_time) + ' · Updated ' + NS.fmtDate(e.update_time) + ' · ' +
      e.messages.length + ' message' + (e.messages.length === 1 ? '' : 's') + '_\n\n';
    const body = e.messages.map(function (m) {
      return '## ' + (ROLE_LABEL[m.role] || m.role) + '\n\n' + m.content;
    }).join('\n\n');
    return head + body;
  }

  function buildExport(entries, format) {
    const stamp = NS.stamp();
    const base = entries.length === 1 ? slug(entries[0].title) : 'chatgpt-export-' + stamp;
    if (format === 'zip') {
      const used = new Map();
      const files = entries.map(function (e) {
        const s = slug(e.title);
        const n = (used.get(s) || 0) + 1;
        used.set(s, n);
        const name = (n === 1 ? s : s + '-' + n) + '.md';
        return { name: name, data: formatMarkdownEntry(e) + '\n' };
      });
      files.push({
        name: 'index.json',
        data: JSON.stringify({
          exported_at: new Date().toISOString(),
          source: 'chatgpt.com',
          conversation_count: entries.length,
          conversations: entries.map(function (e, i) {
            return {
              id: e.id,
              title: e.title,
              file: files[i].name,
              create_time: toISO(e.create_time),
              update_time: toISO(e.update_time),
              is_archived: !!e.is_archived,
              is_starred: !!e.is_starred,
              message_count: e.messages.length
            };
          })
        }, null, 2)
      });
      return { filename: base + '.zip', mime: 'application/zip', data: buildZip(files) };
    }
    if (format === 'json') {
      const data = {
        exported_at: new Date().toISOString(),
        source: 'chatgpt.com',
        conversation_count: entries.length,
        conversations: entries.map(function (e) {
          return {
            id: e.id,
            title: e.title,
            create_time: toISO(e.create_time),
            update_time: toISO(e.update_time),
            is_archived: !!e.is_archived,
            is_starred: !!e.is_starred,
            messages: e.messages
          };
        })
      };
      return { filename: base + '.json', mime: 'application/json', data: JSON.stringify(data, null, 2) };
    }
    if (format === 'md') {
      const blocks = entries.map(formatMarkdownEntry);
      return { filename: base + '.md', mime: 'text/markdown', data: blocks.join('\n\n---\n\n') + '\n' };
    }
    const blocks = entries.map(function (e) {
      const head = e.title + '\n' + '='.repeat(Math.min(Math.max(e.title.length, 8), 60)) + '\n\n';
      const body = e.messages.map(function (m) {
        return (ROLE_LABEL[m.role] || m.role) + ':\n' + m.content;
      }).join('\n\n');
      return head + body;
    });
    return { filename: base + '.txt', mime: 'text/plain', data: blocks.join('\n\n\n') + '\n' };
  }

  const REQUEST_GAP = 300;
  const MAX_RETRY_WAIT = 5000;
  const AUTO_SEARCH_PAGES = 5;
  const RATE_LIMIT_MESSAGE = 'Too many requests. Wait a moment and try again.';

  function retryDelay(response) {
    const header = response.headers.get('Retry-After')?.trim();
    if (header && /^\d+$/.test(header)) return Number(header) * 1000;
    const date = header ? Date.parse(header) : NaN;
    return Number.isFinite(date) ? Math.max(0, date - Date.now()) : 2500;
  }

  class RealApi {
    constructor() {
      this.token = null;
      this.account = null;
      this.sessionRequest = null;
      this.queue = [];
      this.active = 0;
      this.timer = null;
      this.nextStart = 0;
      this.cooldownUntil = 0;
    }

    request(path, init) {
      return new Promise((resolve, reject) => {
        const signal = init.signal;
        if (signal?.aborted) return reject(signal.reason);
        if (this.cooldownUntil - performance.now() > MAX_RETRY_WAIT || this.queue.length >= 12) {
          return reject({ code: 'rate_limit' });
        }
        const cancel = () => {
          const i = this.queue.indexOf(job);
          if (i >= 0) this.queue.splice(i, 1);
          reject(signal.reason);
        };
        const job = { path, init, resolve, reject, cancel };
        signal?.addEventListener('abort', cancel, { once: true });
        this.queue.push(job);
        this.drain();
      });
    }

    drain() {
      if (this.timer !== null || !this.queue.length || this.active >= 2) return;
      const now = performance.now();
      if (this.cooldownUntil - now > MAX_RETRY_WAIT) {
        for (const job of this.queue.splice(0)) {
          job.init.signal?.removeEventListener('abort', job.cancel);
          job.reject({ code: 'rate_limit' });
        }
        return;
      }
      const wait = Math.max(this.nextStart, this.cooldownUntil) - now;
      if (wait > 0) {
        this.timer = setTimeout(() => {
          this.timer = null;
          this.drain();
        }, Math.ceil(wait));
        return;
      }
      const job = this.queue.shift();
      job.init.signal?.removeEventListener('abort', job.cancel);
      this.active++;
      this.nextStart = now + REQUEST_GAP;
      this.send(job);
      this.drain();
    }

    async send(job) {
      const deadline = AbortSignal.timeout(20000);
      const signal = job.init.signal ? AbortSignal.any([job.init.signal, deadline]) : deadline;
      try {
        const response = await fetch(job.path, { ...job.init, credentials: 'include', signal });
        if (response.status === 429) {
          this.cooldownUntil = Math.max(this.cooldownUntil, performance.now() + Math.max(REQUEST_GAP, retryDelay(response)));
        }
        // Keep the concurrency slot until the response body is consumed.
        const data = response.ok ? await response.json().catch(() => ({})) : null;
        if (!response.ok) response.body?.cancel().catch(() => {});
        if (signal.aborted) throw signal.reason;
        job.resolve({ status: response.status, ok: response.ok, data });
      } catch (error) {
        job.reject(error);
      } finally {
        this.active--;
        this.drain();
      }
    }

    session() {
      if (this.token) return Promise.resolve();
      if (!this.sessionRequest) {
        this.sessionRequest = this.request('/api/auth/session', {}).then((r) => {
          if (r.status === 429) throw { code: 'rate_limit' };
          if (!r.ok || !r.data?.accessToken) throw { code: 'auth' };
          this.token = r.data.accessToken;
          this.account = r.data.accounts?.default?.account?.id || null;
        }).finally(() => { this.sessionRequest = null; });
      }
      return this.sessionRequest;
    }

    async req(path, opts) {
      opts = opts || {};
      opts.signal?.throwIfAborted();
      await this.session();
      let token;
      const send = () => {
        token = this.token;
        const h = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
        if (this.account) h['chatgpt-account-id'] = this.account;
        return this.request(path, { ...opts, headers: h });
      };
      let r = await send();
      if (r.status === 401) {
        if (this.token === token) this.token = null;
        opts.signal?.throwIfAborted();
        await this.session();
        r = await send();
      }
      if (r.status === 429 && this.cooldownUntil - performance.now() <= MAX_RETRY_WAIT) {
        r = await send();
        if (r.status === 429) {
          this.cooldownUntil = Math.max(this.cooldownUntil, performance.now() + 10000);
        }
      }
      if (r.status === 429) throw { code: 'rate_limit' };
      if (r.status === 401 || r.status === 403) throw { code: 'auth' };
      if (!r.ok) throw { code: 'http', status: r.status };
      return r.data;
    }
    list(o) {
      const p = new URLSearchParams({ offset: String(o.offset || 0), limit: String(o.limit || 100), order: o.order || 'updated' });
      if (o.archived) p.set('is_archived', 'true');
      if (o.starred) p.set('is_starred', 'true');
      return this.req('/backend-api/conversations?' + p.toString(), { signal: o.signal });
    }
    patch(id, body) {
      return this.req('/backend-api/conversation/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify(body) });
    }
    get(id, signal) {
      return this.req('/backend-api/conversation/' + encodeURIComponent(id), { signal });
    }
  }

  const SORTS = [
    { value: 'updated_desc', label: 'Recently updated' },
    { value: 'created_desc', label: 'Recently created' },
    { value: 'created_asc', label: 'Oldest first' },
    { value: 'title_asc', label: 'Title A–Z' },
    { value: 'turns_desc', label: 'Most turns' },
    { value: 'turns_asc', label: 'Fewest turns' }
  ];

  const DATE_FILTERS = [
    { value: 'all', label: 'All dates' },
    { value: 'last_7d', label: 'Last 7 days' },
    { value: 'last_30d', label: 'Last 30 days' },
    { value: 'older_30d', label: 'Older than 30 days' },
    { value: 'older_90d', label: 'Older than 90 days' }
  ];

  const FORMATS = [
    { value: 'json', label: 'JSON (.json)', icon: 'braces' },
    { value: 'md', label: 'Markdown (.md)', icon: 'file-text' },
    { value: 'txt', label: 'Plain text (.txt)', icon: 'type' },
    { value: 'zip', label: 'ZIP archive (.zip)', icon: 'archive' }
  ];

  const TAGS_KEY = 'cgcm-tags';

  function loadTags() {
    try {
      const raw = JSON.parse(localStorage.getItem(TAGS_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (e) {
      return {};
    }
  }

  function saveTags(tags) {
    try {
      localStorage.setItem(TAGS_KEY, JSON.stringify(tags));
    } catch (e) {}
  }

  function allTagNames(tags) {
    const set = new Set();
    Object.values(tags).forEach(function (arr) {
      if (Array.isArray(arr)) arr.forEach(function (t) { if (t) set.add(t); });
    });
    return Array.from(set).sort(function (a, b) { return a.localeCompare(b); });
  }

  function updatePrefs(patch) {
    const p = Object.assign(loadPrefs(), patch);
    savePrefs(p);
  }

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem('cgcm-prefs') || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem('cgcm-prefs', JSON.stringify(p));
    } catch (e) {}
  }

  const TURN_CACHE_KEY = 'cgcm-turn-cache';
  const TURN_CACHE_LIMIT = 1500;

  function loadTurnCache() {
    try {
      const raw = JSON.parse(localStorage.getItem(TURN_CACHE_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (e) {
      return {};
    }
  }

  function saveTurnCache(cache) {
    try {
      const keys = Object.keys(cache);
      if (keys.length > TURN_CACHE_LIMIT) {
        keys.slice(0, keys.length - TURN_CACHE_LIMIT).forEach(function (k) { delete cache[k]; });
      }
      localStorage.setItem(TURN_CACHE_KEY, JSON.stringify(cache));
    } catch (e) {}
  }

  function countTurns(conv) {
    const msgs = linearize(conv);
    const userCount = msgs.filter(function (m) { return m.role === 'user'; }).length;
    return userCount || msgs.length;
  }

  function ms(v) {
    const time = typeof v === 'number' ? (v < 1e12 ? v * 1000 : v) : Date.parse(v);
    return Number.isFinite(time) ? time : 0;
  }

  class Manager {
    constructor(api, opts) {
      opts = opts || {};
      this.api = api;
      this.opts = opts;
      this.pageSize = opts.pageSize || 100;
      this.dead = false;
      this.starUpdates = new Map();
      this.starRevision = 0;
      this.listController = null;
      this.listLoad = null;
      this.scan = null;
      this.searchPages = 0;
      this.starListDirty = false;
      this.turnCache = loadTurnCache();
      this.tags = loadTags();
      this.focusIdx = -1;
      this.turnQueue = [];
      this.turnQueuedIds = new Set();
      this.turnWorkerRunning = false;
      this.turnsPaused = false;
      this.turnController = null;
      this.turnObserver = null;
      this.onClose = opts.onClose || null;
      const prefs = loadPrefs();
      this.state = {
        tab: ['all', 'archived', 'starred'].indexOf(prefs.tab) >= 0 ? prefs.tab : 'all',
        sort: SORTS.some(function (s) { return s.value === prefs.sort; }) ? prefs.sort : 'updated_desc',
        showTurns: !!prefs.showTurns,
        dateFilter: 'all',
        shortOnly: false,
        tagFilter: '',
        query: '',
        items: [],
        total: 0,
        offset: 0,
        loading: true,
        loadingMore: false,
        loadingAll: false,
        error: null,
        busy: false,
        sel: new Set(),
        lastIdx: null
      };
      this.starExtras = new Map();
      this.mount = NS.mountShadow({ theme: opts.theme, dialogLabel: 'Chat manager' });
      this.root = this.mount.root;
      this.prevFocus = (document.activeElement && document.activeElement.shadowRoot && document.activeElement.shadowRoot.activeElement) || document.activeElement;
      NS.ctx(this.root);
      NS.tooltip(this.root);
      this.themeObs = opts.theme ? null : NS.observeTheme((t) => NS.setTheme(this.mount, t));
      this.buildShell();
      this.mount.dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        this.close();
      });
      this.mount.dialog.addEventListener('close', () => this.close());
      this.refresh(true);
      this.mount.ready.then((ready) => {
        if (this.dead) return;
        if (!ready) {
          this.close();
          console.error('ChatGPT Chat Manager could not load its dialog styles.');
          return;
        }
        this.mount.dialog.showModal();
      });
    }

    buildShell() {
      const self = this;
      const s = this.state;
      const head = el('div', { class: 'cm-mgr-head' },
        el('div', { class: 'cm-mgr-titles' },
          el('div', { class: 'cm-mgr-title', text: 'Chat manager' })
        ),
        iconBtn({ icon: 'info', label: 'Credits', tip: 'Credits', onClick: function () { self.showCredits(); } }),
        iconBtn({ icon: 'settings', label: 'Settings', tip: 'Settings', onClick: function () { self.showSettings(); } }),
        iconBtn({ icon: 'x', label: 'Close', tip: 'Close (Esc)', onClick: function () { self.close(); } })
      );

      this.search = NS.searchField({
        placeholder: 'Search chats by title',
        onInput: NS.debounce(function (v) { self.setQuery(v); }, 250)
      });
      this.search.input.autofocus = true;
      this.search.el.classList.add('cm-mgr-search');

      this.seg = NS.segmented({
        label: 'Chat scope',
        value: s.tab,
        options: [
          { value: 'all', label: 'All' },
          { value: 'archived', label: 'Archived' },
          { value: 'starred', label: 'Starred' }
        ],
        onChange: function (v) { self.setTab(v); }
      });

      this.filterBtn = button({
        variant: 'ghost',
        icon: 'filter',
        iconSize: 16,
        label: 'Filter',
        iconRight: 'chevron-down',
        tip: 'Filter chats',
        onClick: function (e) {
          const tagNames = allTagNames(self.tags);
          const items = DATE_FILTERS.map(function (df) {
            return {
              label: df.label,
              checked: s.dateFilter === df.value,
              onSelect: function () { self.setDateFilter(df.value); }
            };
          });
          items.push({ divider: true });
          items.push({
            label: 'Short chats (1–2 cached turns)',
            checked: s.shortOnly,
            onSelect: function () { self.toggleShortOnly(); }
          });
          if (tagNames.length) {
            items.push({ divider: true });
            items.push({
              label: s.tagFilter ? 'Tag: ' + s.tagFilter : 'Tag',
              icon: 'folder',
              children: [{
                label: 'All tags',
                checked: !s.tagFilter,
                onSelect: function () { self.setTagFilter(''); }
              }].concat(tagNames.map(function (t) {
                return {
                  label: t,
                  checked: s.tagFilter === t,
                  onSelect: function () { self.setTagFilter(t); }
                };
              }))
            });
          }
          if (s.dateFilter !== 'all' || s.shortOnly || s.tagFilter) {
            items.push({ divider: true });
            items.push({
              label: 'Clear filters',
              icon: 'x',
              onSelect: function () { self.clearFilters(); }
            });
          }
          NS.openMenu(self.root, e.currentTarget, items, { placement: 'bottom-end' });
        }
      });

      const sortBtn = button({
        variant: 'ghost',
        icon: 'sort',
        iconSize: 18,
        label: 'Sort',
        iconRight: 'chevron-down',
        tip: 'Sort chats',
        onClick: function (e) {
          NS.openMenu(self.root, e.currentTarget, SORTS.map(function (so) {
            return {
              label: so.label,
              checked: s.sort === so.value,
              onSelect: function () { self.setSort(so.value); }
            };
          }), { placement: 'bottom-end' });
        }
      });

      const refreshBtn = iconBtn({
        icon: 'refresh',
        label: 'Refresh',
        tip: 'Refresh list',
        onClick: function () { self.refresh(true); }
      });
      this.refreshBtn = refreshBtn;

      const toolbar = el('div', { class: 'cm-mgr-toolbar' }, this.search.el, this.seg, this.filterBtn, sortBtn, refreshBtn);

      this.selectAll = NS.checkbox({
        label: 'Select all chats',
        onChange: function (v) { self.toggleAll(v); }
      });
      this.countEl = el('span', { class: 'cm-mgr-count', text: 'Select all' });
      this.countEl.addEventListener('click', function () { self.selectAll.input.click(); });

      this.exportBtn = button({
        variant: 'ghost', size: 'sm', icon: 'download', label: 'Export', disabled: true,
        onClick: function (e) {
          NS.openMenu(self.root, e.currentTarget, FORMATS.map(function (f) {
            return { label: f.label, icon: f.icon, onSelect: function () { self.exportChats(self.selectedItems(), f.value); } };
          }), { placement: 'bottom-end' });
        }
      });
      this.archiveBtn = button({
        variant: 'ghost', size: 'sm', icon: 'archive', label: 'Archive', disabled: true,
        onClick: function () { self.archiveChats(self.selectedItems()); }
      });
      this.starBtn = button({
        variant: 'ghost', size: 'sm', icon: 'star', label: 'Star', disabled: true,
        onClick: function () { self.starChats(self.selectedItems()); }
      });
      this.deleteBtn = button({
        variant: 'danger', size: 'sm', icon: 'trash', label: 'Delete', disabled: true,
        onClick: function () { self.deleteChats(self.selectedItems()); }
      });

      const selectbar = el('div', { class: 'cm-mgr-selectbar' },
        this.selectAll.el,
        this.countEl,
        el('div', { class: 'cm-mgr-actions' }, this.exportBtn, this.archiveBtn, this.starBtn, this.deleteBtn)
      );

      this.listEl = el('div', { class: 'cm-mgr-list cm-scroll' });
      this.listEl.addEventListener('scroll', function () {
        const st = self.state;
        if (st.loading || st.loadingMore || st.loadingAll || st.error) return;
        if (st.offset >= st.total) return;
        if (self.listEl.scrollTop + self.listEl.clientHeight > self.listEl.scrollHeight - 240) self.loadMore();
      });

      this.statsEl = el('span', { class: 'cm-mgr-stats', text: '' });
      this.loadMoreBtn = button({
        variant: 'secondary', size: 'sm', label: 'Load more',
        onClick: function () { self.loadMore(); }
      });
      this.exportAllBtn = button({
        variant: 'secondary', size: 'sm', icon: 'download', label: 'Export all', disabled: true,
        onClick: function (e) {
          NS.openMenu(self.root, e.currentTarget, FORMATS.map(function (f) {
            return { label: f.label, icon: f.icon, onSelect: function () { self.exportAll(f.value); } };
          }), { placement: 'bottom-end' });
        }
      });
      const foot = el('div', { class: 'cm-mgr-foot' }, this.statsEl, this.loadMoreBtn, this.exportAllBtn);

      this.panel = el('div', { class: 'cm-manager' }, head, toolbar, selectbar, this.listEl, foot);

      this.panel.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        const f = NS.focusables(self.panel);
        if (!f.length) return;
        const active = self.panel.getRootNode().activeElement || document.activeElement;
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

      this.overlay = el('div', {
        class: 'cm-overlay',
        onpointerdown: function (e) {
          if (e.target === self.overlay) self.close();
        }
      }, this.panel);

      this.root.append(this.overlay);
      NS.ctx(this.root).layers.push(() => this.close());
      this.mount.dialog.addEventListener('keydown', function (e) { self.onKeyDown(e); });
    }

    close() {
      if (this.dead) return;
      this.dead = true;
      this.listController?.abort();
      this.exportController?.abort();
      this.stopTurnLoader();
      if (this.themeObs) this.themeObs.disconnect();
      const dialog = this.mount.dialog;
      const finish = () => {
        NS.destroyCtx(this.root);
        dialog.close();
        this.mount.host.remove();
        if (this.prevFocus?.isConnected) this.prevFocus.focus();
        if (this.onClose) this.onClose();
      };
      if (!dialog.open) {
        finish();
        return;
      }
      NS.closeMenu(this.root);
      this.root.inert = true;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const options = { duration: reduced ? 100 : 160, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' };
      const animations = [
        dialog.animate([{ opacity: 1 }, { opacity: 0 }], options)
      ];
      if (!reduced) {
        animations.push(this.panel.animate([
          { transform: getComputedStyle(this.panel).transform },
          { transform: 'scale(0.98)' }
        ], options));
      }
      Promise.allSettled(animations.map(function (animation) { return animation.finished; })).then(finish);
    }

    showCredits() {
      const credits = NS.modal(this.root, {
        title: 'Credits',
        body: 'theonlyasdk',
        top: true,
        width: 320,
        actions: [
          el('a', {
            class: 'cm-btn cm-btn-secondary cm-credits-link',
            href: 'https://github.com/theonlyasdk',
            target: '_blank',
            rel: 'noopener noreferrer'
          }, 'GitHub', icon('external', 14)),
          button({ label: 'Done', variant: 'primary', onClick: function () { credits.close(); } })
        ]
      });
    }

    showSettings() {
      const self = this;
      const s = this.state;
      const turnsCb = NS.checkbox({
        checked: s.showTurns,
        label: 'Show turn counts in list',
        onChange: function (checked) {
          s.showTurns = checked;
          const p = loadPrefs();
          p.showTurns = checked;
          savePrefs(p);
          if (checked) {
            self.turnsPaused = false;
            self.renderList();
          } else {
            self.stopTurnLoader();
            self.renderList();
          }
        }
      });
      const toggleRow = el('label', {
        style: 'display:flex;align-items:center;gap:10px;cursor:pointer;color:var(--cm-text-primary);font-size:14px;font-weight:500;'
      },
        turnsCb.el,
        el('span', { text: 'Show turn counts in list' })
      );
      const note = el('div', {
        class: 'cm-modal-body',
        style: 'margin-top:6px;padding-left:32px;font-size:13px;line-height:19px;',
        text: 'Lazily fetches visible chats one at a time (~850ms apart) and caches counts locally. Automatically pauses if rate-limited.'
      });
      const cacheCount = Object.keys(this.turnCache).length;
      const cacheInfo = el('span', {
        style: 'font-size:13px;color:var(--cm-text-secondary);',
        text: cacheCount + ' cached chat' + (cacheCount === 1 ? '' : 's')
      });
      const clearBtn = button({
        label: 'Clear turn cache',
        variant: 'secondary',
        size: 'sm',
        disabled: cacheCount === 0,
        onClick: function () {
          self.turnCache = {};
          try { localStorage.removeItem(TURN_CACHE_KEY); } catch (e) {}
          self.turnsPaused = false;
          cacheInfo.textContent = '0 cached chats';
          clearBtn.disabled = true;
          self.renderList();
          NS.toast(self.root, 'Turn cache cleared', { type: 'info' });
        }
      });
      const cacheRow = el('div', {
        style: 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid var(--cm-border-subtle);'
      }, cacheInfo, clearBtn);
      const m = NS.modal(this.root, {
        title: 'Settings',
        top: true,
        width: 420,
        content: [el('div', { style: 'display:flex;flex-direction:column;' }, toggleRow, note, cacheRow)],
        actions: [
          button({ label: 'Done', variant: 'primary', onClick: function () { m.close(); } })
        ]
      });
    }

    normalize(it, revision) {
      const update = this.starUpdates.get(it.id);
      let starred = !!it.is_starred;
      if (update) {
        if (update.pending || update.revision > revision) starred = update.value;
        else update.saved = update.value = starred;
      }
      return {
        id: it.id,
        title: it.title || 'Untitled chat',
        create_time: it.create_time,
        update_time: it.update_time,
        is_archived: !!it.is_archived,
        is_starred: starred
      };
    }

    refresh(reset) {
      if (!reset && this.listLoad) return this.listLoad;
      if (reset) {
        this.listController?.abort();
        this.scan = null;
        this.searchPages = 0;
        this.state.loadingMore = false;
        this.state.loadingAll = false;
      }
      const controller = new AbortController();
      this.listController = controller;
      const task = this.loadPage(reset, controller.signal).finally(() => {
        if (this.listController !== controller) return;
        this.listLoad = null;
        if (reset && !this.dead && !this.state.error && this.state.offset < this.state.total &&
          this.state.query.trim().length >= 2) this.ensureAll();
      });
      this.listLoad = task;
      return task;
    }

    async loadPage(reset, signal) {
      const s = this.state;
      const revision = this.starRevision;
      const replace = reset || (s.tab === 'starred' && this.starListDirty);
      if (reset) {
        this.starExtras.clear();
        s.items = [];
        s.offset = 0;
        s.sel.clear();
        s.lastIdx = null;
      }
      s.loading = !!reset;
      s.error = null;
      if (reset) {
        this.renderList();
        this.renderMeta();
      }
      try {
        const offset = replace ? 0 : s.offset;
        const res = await this.api.list({
          offset: offset,
          limit: this.pageSize,
          order: 'updated',
          archived: s.tab === 'archived',
          starred: s.tab === 'starred',
          signal: signal
        });
        if (this.dead || signal.aborted) return;
        if (!Array.isArray(res.items)) throw { code: 'http' };
        const seen = new Set(replace ? [] : s.items.map(function (it) { return it.id; }));
        const items = [];
        for (const it of res.items) {
          if (!it?.id || seen.has(it.id)) continue;
          seen.add(it.id);
          items.push(this.normalize(it, revision));
        }
        if (replace) s.items = items;
        else s.items = s.items.concat(items);
        if (revision === this.starRevision) this.starListDirty = false;
        s.offset = offset + res.items.length;
        s.total = Number.isFinite(res.total) ? Math.max(s.offset, res.total) : s.offset;
        if (!items.length) s.total = s.offset;
        s.loading = false;
        if (s.tab === 'starred') {
          this.starExtras.clear();
          if (s.offset >= s.total) {
            const listed = new Set(s.items.map(function (it) { return it.id; }));
            for (const [id, update] of this.starUpdates) {
              if (update.value && !listed.has(id) && (update.pending || update.revision > revision)) {
                this.starExtras.set(id, update.item);
              }
            }
          }
        }
      } catch (e) {
        if (this.dead || signal.aborted) return;
        s.loading = false;
        s.error = e || { code: 'http' };
      }
      this.renderList();
      this.renderMeta();
    }

    async loadMore() {
      const s = this.state;
      if (this.listLoad || s.loadingAll || s.offset >= s.total) return;
      s.loadingMore = true;
      this.renderMeta();
      const page = this.refresh(false);
      const controller = this.listController;
      await page;
      if (this.dead || controller.signal.aborted) return;
      s.loadingMore = false;
      this.renderMeta();
    }

    ensureAll(forExport = false) {
      if (this.scan) {
        this.scan.forExport ||= forExport;
        return this.scan.done;
      }
      const scan = { forExport: forExport };
      this.scan = scan;
      scan.done = this.loadRemaining(scan);
      return scan.done;
    }

    async loadRemaining(scan) {
      const s = this.state;
      s.loadingAll = true;
      this.renderMeta();
      await this.listLoad;
      while (!this.dead && this.scan === scan && s.offset < s.total && !s.error &&
        (scan.forExport || (s.query.trim().length >= 2 && this.searchPages < AUTO_SEARCH_PAGES))) {
        if (!scan.forExport) this.searchPages++;
        await this.refresh(false);
      }
      if (this.dead || this.scan !== scan) return false;
      this.scan = null;
      s.loadingAll = false;
      this.renderMeta();
      return !s.error && s.offset >= s.total;
    }

    setQuery(q) {
      if (this.dead) return;
      const s = this.state;
      s.query = q;
      if (!q.trim()) this.searchPages = 0;
      s.sel.clear();
      s.lastIdx = null;
      this.renderList();
      this.renderMeta();
      if (q.trim().length >= 2 && (s.loading || s.offset < s.total) && !s.error) this.ensureAll();
    }

    setTab(t) {
      const s = this.state;
      if (s.tab === t) return;
      s.tab = t;
      updatePrefs({ tab: t });
      this.refresh(true);
    }

    setSort(v) {
      const s = this.state;
      s.sort = v;
      updatePrefs({ sort: v });
      this.renderList();
    }

    updateFilterBtn() {
      const s = this.state;
      const count = (s.dateFilter !== 'all' ? 1 : 0) + (s.shortOnly ? 1 : 0) + (s.tagFilter ? 1 : 0);
      const span = this.filterBtn && this.filterBtn.querySelector('span');
      if (span) span.textContent = count ? 'Filter (' + count + ')' : 'Filter';
    }

    setDateFilter(v) {
      this.state.dateFilter = v;
      this.focusIdx = -1;
      this.updateFilterBtn();
      this.renderList();
      this.renderMeta();
    }

    toggleShortOnly() {
      this.state.shortOnly = !this.state.shortOnly;
      this.focusIdx = -1;
      this.updateFilterBtn();
      this.renderList();
      this.renderMeta();
    }

    setTagFilter(t) {
      this.state.tagFilter = t;
      this.focusIdx = -1;
      this.updateFilterBtn();
      this.renderList();
      this.renderMeta();
    }

    clearFilters() {
      this.state.dateFilter = 'all';
      this.state.shortOnly = false;
      this.state.tagFilter = '';
      this.focusIdx = -1;
      this.updateFilterBtn();
      this.renderList();
      this.renderMeta();
    }

    viewItems() {
      const s = this.state;
      if (s.tab !== 'starred') return s.items;
      return s.items.filter(function (it) { return it.is_starred; }).concat([...this.starExtras.values()]);
    }

    matchingItems() {
      const self = this;
      const s = this.state;
      const q = s.query.trim().toLowerCase();
      const now = Date.now();
      const day = 86400000;
      return this.viewItems().filter(function (it) {
        if (q && !it.title.toLowerCase().includes(q)) return false;
        if (s.dateFilter !== 'all') {
          const age = now - ms(it.update_time);
          if (s.dateFilter === 'last_7d' && age > 7 * day) return false;
          if (s.dateFilter === 'last_30d' && age > 30 * day) return false;
          if (s.dateFilter === 'older_30d' && age <= 30 * day) return false;
          if (s.dateFilter === 'older_90d' && age <= 90 * day) return false;
        }
        if (s.shortOnly) {
          const t = self.getCachedTurns(it);
          if (t == null || t > 2) return false;
        }
        if (s.tagFilter) {
          const list = self.tags[it.id] || [];
          if (!list.includes(s.tagFilter)) return false;
        }
        return true;
      });
    }

    filtered() {
      const self = this;
      const s = this.state;
      const cmp = {
        updated_desc: function (a, b) { return ms(b.update_time) - ms(a.update_time); },
        created_desc: function (a, b) { return ms(b.create_time) - ms(a.create_time); },
        created_asc: function (a, b) { return ms(a.create_time) - ms(b.create_time); },
        title_asc: function (a, b) { return a.title.localeCompare(b.title); },
        turns_desc: function (a, b) {
          const ta = self.getCachedTurns(a);
          const tb = self.getCachedTurns(b);
          if (ta == null && tb == null) return ms(b.update_time) - ms(a.update_time);
          if (ta == null) return 1;
          if (tb == null) return -1;
          return tb - ta || (ms(b.update_time) - ms(a.update_time));
        },
        turns_asc: function (a, b) {
          const ta = self.getCachedTurns(a);
          const tb = self.getCachedTurns(b);
          if (ta == null && tb == null) return ms(b.update_time) - ms(a.update_time);
          if (ta == null) return 1;
          if (tb == null) return -1;
          return ta - tb || (ms(b.update_time) - ms(a.update_time));
        }
      }[s.sort];
      return this.matchingItems().slice().sort(cmp);
    }

    selectedItems() {
      const s = this.state;
      return this.viewItems().filter(function (it) { return s.sel.has(it.id); });
    }

    toggle(id, idx, value, e) {
      const s = this.state;
      if (e && e.shiftKey && s.lastIdx != null) {
        const arr = this.filtered();
        const a = Math.min(s.lastIdx, idx);
        const b = Math.max(s.lastIdx, idx);
        for (let i = a; i <= b; i++) {
          if (arr[i]) {
            if (value) s.sel.add(arr[i].id);
            else s.sel.delete(arr[i].id);
          }
        }
      } else if (value) {
        s.sel.add(id);
      } else {
        s.sel.delete(id);
      }
      s.lastIdx = idx;
      this.syncSelection();
    }

    toggleAll(v) {
      const s = this.state;
      const arr = this.filtered();
      if (v) arr.forEach(function (it) { s.sel.add(it.id); });
      else s.sel.clear();
      this.syncSelection();
    }

    syncSelection() {
      const s = this.state;
      this.listEl.querySelectorAll('.cm-chat-row').forEach(function (row) {
        const on = s.sel.has(row.getAttribute('data-id'));
        row.classList.toggle('cm-selected', on);
        const input = row.querySelector('.cm-check input');
        if (input) input.checked = on;
      });
      this.renderMeta();
    }

    renderMeta() {
      const s = this.state;
      const arr = this.matchingItems();
      const shown = arr.length;
      this.refreshBtn.classList.toggle('cm-spin', !!(s.loading || s.loadingMore || s.loadingAll));
      const hidden = s.tab === 'starred' ? s.items.filter(function (it) { return !it.is_starred; }).length : 0;
      let stats = 'Showing ' + shown + ' of ' + Math.max(shown, s.total - hidden + this.starExtras.size);
      if (s.loadingAll) stats += ' · loading all… ' + s.offset + '/' + s.total;
      else if (s.loadingMore) stats += ' · loading…';
      this.statsEl.textContent = stats;

      const remaining = Math.max(0, s.total - s.offset);
      this.loadMoreBtn.style.display = remaining > 0 && !s.loading && !s.error ? '' : 'none';
      this.loadMoreBtn.disabled = s.loadingMore || s.loadingAll;
      this.loadMoreBtn.querySelector('span').textContent = s.loadingMore || s.loadingAll ? 'Loading…' : 'Load more (' + remaining + ')';
      this.exportAllBtn.disabled = s.total === 0 || s.busy || s.loading || this.exportLoading;

      const sel = this.selectedItems();
      const selCount = sel.length;
      const allSel = arr.length > 0 && arr.every(function (it) { return s.sel.has(it.id); });
      const someSel = arr.some(function (it) { return s.sel.has(it.id); });
      this.selectAll.input.checked = allSel;
      this.selectAll.input.indeterminate = !allSel && someSel;
      this.countEl.textContent = selCount > 0 ? selCount + ' selected' : 'Select all';
      const off = selCount === 0 || s.busy;
      this.exportBtn.disabled = off;
      this.archiveBtn.disabled = off;
      this.starBtn.disabled = off;
      this.deleteBtn.disabled = off;
      const unarch = selCount ? sel.every(function (it) { return it.is_archived; }) : s.tab === 'archived';
      const archiveLabel = this.archiveBtn.querySelector('span');
      const archiveText = unarch ? 'Unarchive' : 'Archive';
      if (archiveLabel.textContent !== archiveText) {
        archiveLabel.textContent = archiveText;
        this.archiveBtn.replaceChild(icon(unarch ? 'unarchive' : 'archive', 16), this.archiveBtn.firstChild);
      }
      const allStarred = sel.length > 0 && sel.every(function (it) { return it.is_starred; });
      this.starBtn.querySelector('span').textContent = allStarred ? 'Unstar' : 'Star';
    }

    renderList() {
      const self = this;
      const s = this.state;
      NS.closeMenu(this.root);
      this.listEl.innerHTML = '';
      if (s.loading) {
        this.listEl.append(NS.skeletonRows(8));
        return;
      }
      if (s.error && !s.items.length) {
        const auth = s.error.code === 'auth';
        this.listEl.append(NS.emptyState({
          error: true,
          icon: 'alert',
          title: auth ? 'Session expired' : 'Couldn’t load your chats',
          sub: auth
            ? 'Your ChatGPT session expired. Reload this page, sign in again, then retry.'
            : s.error.code === 'rate_limit' ? RATE_LIMIT_MESSAGE
              : 'Something went wrong talking to ChatGPT. Check your connection and retry.',
          action: button({ label: 'Retry', variant: 'secondary', icon: 'refresh', onClick: function () { self.refresh(true); } })
        }));
        return;
      }
      const arr = this.filtered();
      if (!arr.length) {
        const q = s.query.trim();
        const hasFilter = s.dateFilter !== 'all' || s.shortOnly || !!s.tagFilter;
        this.listEl.append(NS.emptyState(
          q
            ? {
                icon: 'search',
                title: s.offset < s.total ? 'No matches in loaded chats' : 'No matches',
                sub: s.error?.code === 'rate_limit' ? RATE_LIMIT_MESSAGE
                  : s.offset < s.total ? 'Load more to keep searching.' : 'Nothing matches “' + q + '” in this view.',
                action: s.error ? button({
                  label: 'Retry loading more',
                  variant: 'secondary',
                  onClick: () => this.loadMore()
                }) : button({
                  label: 'Clear search', variant: 'secondary',
                  onClick: function () {
                    self.search.input.value = '';
                    self.setQuery('');
                  }
                })
              }
            : hasFilter
              ? {
                  icon: 'filter',
                  title: 'No chats match your filters',
                  sub: s.shortOnly && !s.showTurns
                    ? 'Enable “Show turn counts in list” in Settings and scroll to cache turn counts, or clear filters.'
                    : 'Try adjusting or clearing your active filters.',
                  action: button({ label: 'Clear filters', variant: 'secondary', onClick: function () { self.clearFilters(); } })
                }
            : s.tab === 'archived'
              ? { icon: 'archive', title: 'No archived chats', sub: 'Chats you archive will show up here, ready to restore or delete.' }
              : s.tab === 'starred'
                ? { icon: 'star', title: 'No starred chats', sub: 'Star important chats from the row menu to keep them here.' }
                : { icon: 'inbox', title: 'No chats yet', sub: 'Your ChatGPT conversations will appear here.' }
        ));
        return;
      }
      const rows = document.createDocumentFragment();
      arr.forEach(function (it, idx) { rows.append(self.row(it, idx)); });
      this.listEl.append(rows);
      this.observeTurns();
      if (s.error) {
        this.listEl.append(el('div', { class: 'cm-loadmore-row' }, button({
          label: 'Retry loading more',
          variant: 'secondary',
          tip: s.error.code === 'rate_limit' ? RATE_LIMIT_MESSAGE : 'Couldn’t load the next page',
          onClick: () => this.loadMore()
        })));
        return;
      }
      const remaining = Math.max(0, s.total - s.offset);
      if (remaining > 0) {
        this.listEl.append(
          el('div', { class: 'cm-loadmore-row' },
            button({
              variant: 'secondary', size: 'sm',
              label: s.loadingMore || s.loadingAll ? 'Loading…' : 'Load ' + remaining + ' more',
              disabled: s.loadingMore || s.loadingAll,
              onClick: function () { self.loadMore(); }
            })
          )
        );
      }
    }

    row(it, idx) {
      const self = this;
      const s = this.state;
      const selected = s.sel.has(it.id);
      const cb = NS.checkbox({ checked: selected, label: 'Select ' + it.title });
      const starBtn = iconBtn({
        icon: 'star',
        label: it.is_starred ? 'Unstar' : 'Star',
        tip: it.is_starred ? 'Unstar' : 'Star',
        class: 'cm-chat-star' + (it.is_starred ? ' cm-starred' : ''),
        size: 18,
        onClick: function (e) {
          e.stopPropagation();
          self.starChats([it]);
        }
      });
      const menuBtn = iconBtn({
        icon: 'more',
        label: 'More actions for ' + it.title,
        tip: 'More actions',
        class: 'cm-chat-menu',
        size: 18,
        onClick: function (e) {
          e.stopPropagation();
          NS.openMenu(self.root, e.currentTarget, self.rowMenu(it), { placement: 'bottom-end' });
        }
      });
      const tagBadges = (this.tags[it.id] || []).map(function (t) { return NS.badge(t, 'accent'); });
      const sub = el('div', { class: 'cm-chat-sub' },
        el('span', { class: 'cm-chat-sub-text', text: this.rowSubText(it) }),
        it.is_archived ? NS.badge('Archived', 'archive') : null
      );
      tagBadges.forEach(function (b) { sub.append(b); });
      const row = el('div', { class: 'cm-chat-row' + (selected ? ' cm-selected' : '') + (this.focusIdx === idx ? ' cm-focused' : ''), 'data-id': it.id },
        cb.el,
        el('span', { class: 'cm-tile' }, icon('message', 20)),
        el('div', { class: 'cm-chat-text' },
          el('div', { class: 'cm-chat-title', text: it.title, title: it.title }),
          sub
        ),
        starBtn,
        menuBtn
      );
      row.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        const checked = e.target === cb.input ? cb.input.checked : !s.sel.has(it.id);
        self.toggle(it.id, idx, checked, e);
      }, true);
      return row;
    }

    getCachedTurns(it) {
      const entry = this.turnCache[it.id];
      if (!entry) return null;
      if (it.update_time != null && entry.u != null && ms(entry.u) !== ms(it.update_time)) return null;
      return typeof entry.t === 'number' ? entry.t : null;
    }

    rowSubText(it) {
      let text = 'Updated ' + NS.fmtRel(it.update_time) + ' · Created ' + NS.fmtDate(it.create_time);
      if (this.state.showTurns) {
        const turns = this.getCachedTurns(it);
        if (turns != null) text += ' · ' + turns + ' turn' + (turns === 1 ? '' : 's');
      }
      return text;
    }

    updateRowSub(it) {
      const rows = this.listEl.querySelectorAll('.cm-chat-row');
      for (let i = 0; i < rows.length; i++) {
        if (rows[i].getAttribute('data-id') === it.id) {
          const elSub = rows[i].querySelector('.cm-chat-sub-text');
          if (elSub) elSub.textContent = this.rowSubText(it);
          break;
        }
      }
    }

    stopTurnLoader() {
      if (this.turnObserver) {
        this.turnObserver.disconnect();
        this.turnObserver = null;
      }
      if (this.turnController) {
        this.turnController.abort();
        this.turnController = null;
      }
      this.turnQueue = [];
      this.turnQueuedIds.clear();
    }

    observeTurns() {
      this.stopTurnLoader();
      if (!this.state.showTurns || this.turnsPaused || this.dead) return;
      const self = this;
      const byId = new Map();
      this.state.items.forEach(function (it) { byId.set(it.id, it); });
      this.turnObserver = new IntersectionObserver(function (entries) {
        if (self.dead || !self.state.showTurns || self.turnsPaused) return;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('data-id');
          const it = id ? byId.get(id) : null;
          if (!it || self.getCachedTurns(it) != null || self.turnQueuedIds.has(id)) return;
          self.turnQueuedIds.add(id);
          self.turnQueue.push(it);
        });
        self.pumpTurns();
      }, { root: this.listEl, rootMargin: '80px 0px', threshold: 0.01 });

      const rows = this.listEl.querySelectorAll('.cm-chat-row');
      for (let i = 0; i < rows.length; i++) this.turnObserver.observe(rows[i]);
    }

    async pumpTurns() {
      if (this.turnWorkerRunning || this.dead || !this.state.showTurns || this.turnsPaused) return;
      this.turnWorkerRunning = true;
      try {
        await new Promise(function (r) { setTimeout(r, 350); });
        while (!this.dead && this.state.showTurns && !this.turnsPaused && this.turnQueue.length) {
          const it = this.turnQueue.shift();
          this.turnQueuedIds.delete(it.id);
          if (this.getCachedTurns(it) != null) continue;
          const controller = new AbortController();
          this.turnController = controller;
          try {
            const conv = await this.api.get(it.id, controller.signal);
            if (this.dead || !this.state.showTurns) break;
            const turns = countTurns(conv);
            this.turnCache[it.id] = { t: turns, u: it.update_time };
            saveTurnCache(this.turnCache);
            this.updateRowSub(it);
          } catch (err) {
            if (err && (err.name === 'AbortError' || err.code === 'aborted')) break;
            if (err && (err.code === 'rate_limit' || err.code === 'auth')) {
              this.turnsPaused = true;
              this.turnQueue = [];
              this.turnQueuedIds.clear();
              if (err.code === 'rate_limit') {
                NS.toast(this.root, 'Turn count loading paused due to rate limit', { type: 'info' });
              }
              break;
            }
          } finally {
            if (this.turnController === controller) this.turnController = null;
          }
          if (!this.dead && this.state.showTurns && !this.turnsPaused && this.turnQueue.length) {
            await new Promise(function (r) { setTimeout(r, 850); });
          }
        }
      } finally {
        this.turnWorkerRunning = false;
      }
    }

    onKeyDown(e) {
      if (this.dead) return;
      if (this.root.querySelector('.cm-modal-backdrop, .cm-popover')) return;
      const active = this.root.activeElement || document.activeElement;
      const inInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
      if (e.key === '/' && !inInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.search.input.focus();
        this.search.input.select();
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const arr = this.filtered();
        if (!arr.length) return;
        e.preventDefault();
        if (inInput) this.search.input.blur();
        const next = e.key === 'ArrowDown'
          ? Math.min(arr.length - 1, this.focusIdx < 0 ? 0 : this.focusIdx + 1)
          : Math.max(0, this.focusIdx <= 0 ? 0 : this.focusIdx - 1);
        this.setFocusIdx(next);
        return;
      }
      if (inInput) return;
      if (e.key === ' ' && this.focusIdx >= 0) {
        const arr = this.filtered();
        const it = arr[this.focusIdx];
        if (!it) return;
        e.preventDefault();
        this.toggle(it.id, this.focusIdx, !this.state.sel.has(it.id), e);
        return;
      }
      if (e.key === 'Enter' && this.focusIdx >= 0) {
        const arr = this.filtered();
        const it = arr[this.focusIdx];
        if (!it) return;
        e.preventDefault();
        window.open(location.origin + '/c/' + it.id, '_blank', 'noopener');
      }
    }

    setFocusIdx(idx) {
      this.focusIdx = idx;
      const rows = this.listEl.querySelectorAll('.cm-chat-row');
      for (let i = 0; i < rows.length; i++) {
        const active = i === idx;
        rows[i].classList.toggle('cm-focused', active);
        if (active) rows[i].scrollIntoView({ block: 'nearest' });
      }
    }

    tagsDialog(it) {
      const self = this;
      const current = new Set(this.tags[it.id] || []);
      const existing = allTagNames(this.tags);
      const chipsWrap = el('div', { class: 'cm-tag-list' });
      const renderChips = function () {
        chipsWrap.innerHTML = '';
        const names = Array.from(new Set(existing.concat(Array.from(current)))).sort(function (a, b) {
          return a.localeCompare(b);
        });
        if (!names.length) {
          chipsWrap.append(el('span', { style: 'font-size:13px;color:var(--cm-text-secondary);', text: 'No tags yet. Type one below to create it.' }));
          return;
        }
        names.forEach(function (name) {
          const active = current.has(name);
          const chip = el('button', {
            type: 'button',
            class: 'cm-tag-chip' + (active ? ' cm-active' : ''),
            text: (active ? '✓ ' : '') + name,
            onclick: function () {
              if (current.has(name)) current.delete(name);
              else current.add(name);
              renderChips();
            }
          });
          chipsWrap.append(chip);
        });
      };
      renderChips();
      const input = el('input', {
        class: 'cm-input',
        type: 'text',
        placeholder: 'Add tag (comma-separated)',
        'aria-label': 'Add tag',
        'data-autofocus': ''
      });
      const addTyped = function () {
        const raw = input.value.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        if (!raw.length) return;
        raw.forEach(function (t) { current.add(t); });
        input.value = '';
        renderChips();
      };
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addTyped();
        }
      });
      const save = function () {
        addTyped();
        const next = Array.from(current).sort(function (a, b) { return a.localeCompare(b); });
        if (next.length) self.tags[it.id] = next;
        else delete self.tags[it.id];
        saveTags(self.tags);
        m.close();
        self.renderList();
      };
      const m = NS.modal(this.root, {
        title: 'Tags for “' + it.title + '”',
        top: true,
        width: 420,
        content: [
          el('div', { style: 'display:flex;flex-direction:column;gap:8px;' }, input, chipsWrap)
        ],
        actions: [
          button({ label: 'Cancel', variant: 'secondary', onClick: function () { m.close(); } }),
          button({ label: 'Save', variant: 'primary', onClick: save })
        ]
      });
    }

    rowMenu(it) {
      const self = this;
      const items = [
        {
          label: 'Open chat', icon: 'external',
          onSelect: function () { window.open(location.origin + '/c/' + it.id, '_blank', 'noopener'); }
        },
        { label: 'Rename…', icon: 'pencil', onSelect: function () { self.renameDialog(it); } },
        { label: 'Tags…', icon: 'folder', onSelect: function () { self.tagsDialog(it); } },
        {
          label: it.is_starred ? 'Unstar' : 'Star', icon: 'star',
          onSelect: function () { self.starChats([it]); }
        },
        { divider: true }
      ];
      FORMATS.forEach(function (f) {
        items.push({
          label: 'Export as ' + f.label.replace(/\s*\(.+\)$/, ''), icon: f.icon,
          onSelect: function () { self.exportChats([it], f.value); }
        });
      });
      items.push({ divider: true });
      items.push({
        label: it.is_archived ? 'Unarchive' : 'Archive',
        icon: it.is_archived ? 'unarchive' : 'archive',
        onSelect: function () { self.archiveChats([it]); }
      });
      items.push({
        label: 'Delete', icon: 'trash', danger: true,
        onSelect: function () { self.deleteChats([it]); }
      });
      return items;
    }

    renameDialog(it) {
      const self = this;
      const input = el('input', {
        class: 'cm-input',
        type: 'text',
        value: it.title,
        'aria-label': 'Chat title',
        'data-autofocus': ''
      });
      const save = button({ label: 'Save', variant: 'primary', disabled: true });
      const m = NS.modal(this.root, {
        title: 'Rename chat',
        top: true,
        width: 440,
        content: input,
        actions: [
          button({ label: 'Cancel', variant: 'secondary', onClick: function () { m.close(); } }),
          save
        ]
      });
      const commit = function () {
        const v = input.value.trim();
        if (!v || v === it.title) return;
        m.close();
        const old = it.title;
        it.title = v;
        self.renderList();
        self.api.patch(it.id, { title: v }).then(function () {
          if (self.dead) return;
          NS.toast(self.root, 'Chat renamed', { type: 'success' });
        }).catch(function (error) {
          it.title = old;
          if (self.dead) return;
          self.renderList();
          NS.toast(self.root, error?.code === 'rate_limit' ? RATE_LIMIT_MESSAGE : 'Couldn’t rename the chat', { type: 'error' });
        });
      };
      save.addEventListener('click', commit);
      input.addEventListener('input', function () {
        const v = input.value.trim();
        save.disabled = !v || v === it.title;
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !save.disabled) commit();
      });
      requestAnimationFrame(function () { input.select(); });
    }

    deleteChats(items) {
      const self = this;
      if (!items.length || this.state.busy) return;
      const n = items.length;
      NS.confirmDialog(this.root, {
        title: 'Delete ' + n + ' chat' + (n === 1 ? '' : 's') + '?',
        body: 'This removes ' + (n === 1 ? 'it' : 'them') + ' from your ChatGPT history. You can undo for a few seconds afterwards.',
        confirmLabel: 'Delete',
        onConfirm: function () {
          self.bulk(items, {
            title: 'Deleting chats',
            verb: 'delete',
            worker: function (it) { return self.api.patch(it.id, { is_visible: false }); },
            undoWorker: function (it) { return self.api.patch(it.id, { is_visible: true }); },
            apply: function (ok) {
              const ids = new Set(ok.map(function (i) { return i.id; }));
              self.removeLoadedChats(ids);
              ok.forEach(function (i) {
                self.starExtras.delete(i.id);
                self.starUpdates.delete(i.id);
              });
            },
            msg: function (k) { return 'Deleted ' + k + ' chat' + (k === 1 ? '' : 's'); },
            undoMsg: function (k) { return 'Restored ' + k + ' chat' + (k === 1 ? '' : 's'); },
            undo: true
          });
        }
      });
    }

    archiveChats(items) {
      const self = this;
      if (!items.length || this.state.busy) return;
      const target = !items.every(function (it) { return it.is_archived; });
      items = items.filter(function (it) { return it.is_archived !== target; });
      this.bulk(items, {
        title: target ? 'Archiving chats' : 'Unarchiving chats',
        verb: target ? 'archive' : 'unarchive',
        worker: function (it) { return self.api.patch(it.id, { is_archived: target }); },
        undoWorker: function (it) { return self.api.patch(it.id, { is_archived: !target }); },
        apply: function (ok) {
          const ids = new Set(ok.map(function (i) { return i.id; }));
          for (const it of self.viewItems()) if (ids.has(it.id)) it.is_archived = target;
          if (self.state.tab !== 'starred' && target !== (self.state.tab === 'archived')) {
            self.removeLoadedChats(ids);
          }
        },
        msg: function (k) { return (target ? 'Archived ' : 'Unarchived ') + k + ' chat' + (k === 1 ? '' : 's'); },
        undoMsg: function (k) { return (target ? 'Unarchived ' : 'Archived ') + k + ' chat' + (k === 1 ? '' : 's'); },
        undo: true
      });
    }

    removeLoadedChats(ids) {
      const s = this.state;
      const initial = s.items.length;
      s.items = s.items.filter(function (item) { return !ids.has(item.id); });
      const removed = initial - s.items.length;
      s.offset = Math.max(0, s.offset - removed);
      s.total = Math.max(0, s.total - removed);
      for (const id of ids) s.sel.delete(id);
    }

    starChats(items) {
      if (!items.length || this.state.busy) return;
      const target = !items.every(function (i) { return i.is_starred; });
      this.saveStars(items, target);
    }

    syncStars(ids, animate) {
      if (this.dead) return;
      const s = this.state;
      let changed = false;
      for (const it of s.items) {
        if (!ids.has(it.id)) continue;
        const value = this.starUpdates.get(it.id).value;
        changed ||= it.is_starred !== value;
        it.is_starred = value;
      }
      if (s.tab === 'starred' && !s.loading && !s.error && s.offset >= s.total) {
        const listed = new Set(s.items.map(function (it) { return it.id; }));
        for (const id of ids) {
          const update = this.starUpdates.get(id);
          if (update.value && !listed.has(id)) {
            this.starExtras.set(id, update.item);
            changed = true;
          } else if (this.starExtras.delete(id)) {
            changed = true;
          }
        }
      }
      if (!changed) return;
      if (s.tab === 'starred') this.renderList();
      for (const row of this.listEl.querySelectorAll('.cm-chat-row')) {
        const id = row.dataset.id;
        if (!ids.has(id)) continue;
        const value = this.starUpdates.get(id).value;
        const button = row.querySelector('.cm-chat-star');
        const label = value ? 'Unstar' : 'Star';
        button.setAttribute('aria-label', label);
        button.setAttribute('data-cm-tip', label);
        button.classList.toggle('cm-starred', value);
        button.classList.toggle('cm-just-starred', value && animate);
      }
      this.renderMeta();
    }

    async saveStars(items, target, undo = false) {
      const writes = [];
      for (const it of items) {
        const update = this.starUpdates.get(it.id) || { saved: it.is_starred, value: it.is_starred };
        if (update.value === target) continue;
        // Queue writes for a chat in click order, including clicks made during a batch.
        const previous = update.pending;
        let finish;
        const pending = new Promise(function (resolve) { finish = resolve; });
        update.pending = pending;
        update.value = target;
        update.item = { ...it, is_starred: target };
        this.starUpdates.set(it.id, update);
        writes.push({ item: it, update: update, previous: previous, pending: pending, finish: finish });
      }
      if (!writes.length) return;
      this.syncStars(new Set(writes.map(function (write) { return write.item.id; })), target);

      const saved = [];
      const failed = [];
      await NS.pool(writes, async (write) => {
        const { item, update, previous, pending, finish } = write;
        await previous;
        try {
          if (update.pending !== pending || this.starUpdates.get(item.id) !== update) return;
          if (update.saved !== target) {
            await this.api.patch(item.id, { is_starred: target });
            update.saved = target;
            if (this.state.tab === 'starred') this.starListDirty = true;
          }
          saved.push(write);
        } catch (error) {
          if (update.pending === pending && this.starUpdates.get(item.id) === update) {
            update.value = update.saved;
            update.item.is_starred = update.saved;
            this.syncStars(new Set([item.id]), false);
          }
          failed.push({ ...write, error: error });
        } finally {
          update.revision = ++this.starRevision;
          if (update.pending === pending) {
            update.pending = null;
            update.lastWrite = pending;
          }
          finish();
        }
      }, { concurrency: 3 });
      if (this.dead) return;
      const current = (write) => this.starUpdates.get(write.item.id) === write.update &&
        !write.update.pending && write.update.lastWrite === write.pending;
      const count = saved.filter(current).length;
      const failures = failed.filter(current);
      const verb = target ? 'star' : 'unstar';
      if (count) NS.toast(this.root, (target ? 'Starred ' : 'Unstarred ') + count + ' chat' + (count === 1 ? '' : 's'), {
        type: 'success',
        action: undo ? null : {
          label: 'Undo',
          onClick: () => this.saveStars(saved.filter(current).map(function (write) { return write.update.item; }), !target, true)
        }
      });
      if (failures.length) NS.toast(this.root, failures.some((failure) => failure.error?.code === 'rate_limit')
        ? RATE_LIMIT_MESSAGE
        : 'Couldn’t ' + verb + ' ' + failures.length + ' chat' + (failures.length === 1 ? '' : 's'), { type: 'error' });
    }

    async bulk(items, cfg) {
      const self = this;
      const s = this.state;
      if (s.busy) return;
      s.busy = true;
      this.renderMeta();
      let cancelled = false;
      let pm = null;
      const prog = NS.progress();
      const status = el('div', { class: 'cm-modal-body', text: '0 of ' + items.length });
      if (items.length > 1) {
        pm = NS.modal(this.root, {
          title: cfg.title,
          top: true,
          dismissible: false,
          width: 400,
          content: [prog.el, status],
          actions: [button({ label: 'Cancel', variant: 'ghost', onClick: function () { cancelled = true; } })]
        });
      }
      const ok = [];
      const errs = await NS.pool(items, async function (it) {
        await cfg.worker(it);
        ok.push(it);
      }, {
        concurrency: 3,
        cancelled: function () { return cancelled || self.dead; },
        onProgress: function (d, t) {
          prog.set(d, t);
          status.textContent = d + ' of ' + t;
        }
      });
      if (pm) pm.close();
      if (this.dead) return;
      cfg.apply(ok);
      s.busy = false;
      this.renderList();
      this.renderMeta();
      if (ok.length) {
        NS.toast(this.root, cfg.msg(ok.length), {
          type: 'success',
          action: cfg.undo ? {
            label: 'Undo',
            onClick: function () { self.undoBulk(ok, cfg); }
          } : null
        });
      }
      if (errs.length) {
        NS.toast(this.root, 'Couldn’t ' + cfg.verb + ' ' + errs.length + ' chat' + (errs.length === 1 ? '' : 's'), { type: 'error' });
      }
    }

    async undoBulk(ok, cfg) {
      const self = this;
      const s = this.state;
      if (s.busy) return;
      s.busy = true;
      this.renderMeta();
      const errs = await NS.pool(ok, cfg.undoWorker, { concurrency: 3, cancelled: function () { return self.dead; } });
      if (this.dead) return;
      s.busy = false;
      await this.refresh(true);
      const restored = ok.length - errs.length;
      if (restored > 0) NS.toast(this.root, cfg.undoMsg(restored), { type: 'success' });
      if (errs.length) NS.toast(this.root, 'Couldn’t restore ' + errs.length + ' chat' + (errs.length === 1 ? '' : 's'), { type: 'error' });
    }

    async exportChats(items, format) {
      const self = this;
      const s = this.state;
      if (!items.length || s.busy) return;
      s.busy = true;
      this.renderMeta();
      const controller = new AbortController();
      this.exportController = controller;
      const prog = NS.progress();
      const status = el('div', { class: 'cm-modal-body', text: 'Fetching conversation 0 of ' + items.length });
      const pm = NS.modal(this.root, {
        title: 'Exporting chats',
        top: true,
        dismissible: false,
        width: 400,
        content: [prog.el, status],
        actions: [button({ label: 'Cancel', variant: 'ghost', onClick: function () { controller.abort(); } })]
      });
      const byId = new Map();
      const errs = await NS.pool(items, async function (it) {
        const conv = await self.api.get(it.id, controller.signal);
        const messages = linearize(conv);
        const userTurns = messages.filter(function (m) { return m.role === 'user'; }).length || messages.length;
        const stamp = conv.update_time != null ? conv.update_time : it.update_time;
        self.turnCache[it.id] = { t: userTurns, u: stamp };
        byId.set(it.id, {
          id: it.id,
          title: conv.title || it.title,
          create_time: conv.create_time != null ? conv.create_time : it.create_time,
          update_time: stamp,
          is_archived: it.is_archived,
          is_starred: it.is_starred,
          messages: messages
        });
      }, {
        concurrency: 2,
        cancelled: function () { return controller.signal.aborted || self.dead; },
        onProgress: function (d, t) {
          prog.set(d, t);
          status.textContent = 'Fetching conversation ' + d + ' of ' + t;
        }
      });
      pm.close();
      saveTurnCache(this.turnCache);
      this.exportController = null;
      if (this.dead) return;
      s.busy = false;
      this.renderMeta();
      if (controller.signal.aborted) return;
      const entries = items.filter(function (i) { return byId.has(i.id); }).map(function (i) { return byId.get(i.id); });
      if (entries.length) {
        const file = buildExport(entries, format);
        NS.download(file.filename, file.mime, file.data);
        const fname = FORMATS.find(function (f) { return f.value === format; }).label.replace(/\s*\(.+\)$/, '');
        NS.toast(this.root, 'Exported ' + entries.length + ' chat' + (entries.length === 1 ? '' : 's') + ' as ' + fname, { type: 'success' });
      }
      if (errs.length) {
        NS.toast(this.root, 'Couldn’t export ' + errs.length + ' chat' + (errs.length === 1 ? '' : 's'), { type: 'error' });
      }
    }

    async exportAll(format) {
      const s = this.state;
      if (s.busy || this.exportLoading) return;
      this.exportLoading = true;
      this.renderMeta();
      try {
        const ready = s.offset >= s.total || await this.ensureAll(true);
        if (ready && !this.dead && !s.error) await this.exportChats(this.viewItems().slice(), format);
      } finally {
        this.exportLoading = false;
        if (!this.dead) this.renderMeta();
      }
    }
  }

  NS.RealApi = RealApi;
  NS.Manager = Manager;
  NS.linearize = linearize;
  NS.buildExport = buildExport;

  const onSite = /(^|\.)chatgpt\.com$/.test(location.hostname) || /(^|\.)chat\.openai\.com$/.test(location.hostname);
  if (!onSite) return;

  NS.assetBase = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL ? chrome.runtime.getURL('') : '';

  const api = new RealApi();
  let manager = null;
  function openManager() {
    if (manager) {
      manager.close();
      return;
    }
    manager = new Manager(api, {
      onClose: function () { manager = null; }
    });
  }

  let rowHost = null;
  let floatMount = null;

  function themedHost() {
    const host = document.createElement('div');
    const theme = NS.themeOf();
    if (theme === 'light') host.classList.add('cm-light');
    const shadow = host.attachShadow({ mode: 'open' });
    ['tokens.css', 'components.css'].forEach(function (f) {
      shadow.append(el('link', { rel: 'stylesheet', href: NS.assetBase + f }));
    });
    const root = el('div', { class: 'cgcm' + (theme === 'light' ? ' cm-light' : '') });
    shadow.append(root);
    return { host: host, root: root };
  }

  function makeRow() {
    const m = themedHost();
    m.host.setAttribute('data-cgcm', 'row');
    m.host.style.cssText = 'display:block;margin:0;flex-shrink:0;';
    m.root.append(NS.navRow({
      icon: 'list-checks',
      label: 'Chat manager',
      tip: 'Manage chats (Alt+M)',
      onClick: openManager
    }));
    NS.tooltip(m.root);
    return m.host;
  }

  function makeFloat() {
    const mount = NS.mountShadow({});
    mount.host.setAttribute('data-cgcm', 'float');
    const b = button({
      variant: 'secondary',
      icon: 'list-checks',
      iconSize: 18,
      label: 'Chat manager',
      tip: 'Manage chats (Alt+M)',
      onClick: openManager
    });
    b.style.cssText = 'position:fixed;right:20px;bottom:20px;height:44px;background:var(--cm-bg-elevated);box-shadow:var(--cm-shadow);';
    mount.root.append(b);
    NS.tooltip(mount.root);
    return mount;
  }

  function isSidebarNav(nav) {
    if (!nav) return false;
    const rect = nav.getBoundingClientRect();
    if (rect.width > 0 && rect.width < 140) return false;
    return true;
  }

  function findNav() {
    const navs = Array.from(document.querySelectorAll('nav')).filter(isSidebarNav);
    for (let i = 0; i < navs.length; i++) {
      if (navs[i].querySelector('[data-testid="create-new-chat-button"], a[href="/"]')) return navs[i];
    }
    for (let i = 0; i < navs.length; i++) {
      if (navs[i].querySelector('a[href^="/c/"]')) return navs[i];
    }
    return null;
  }

  function isHorizontalRow(parent, child) {
    if (!parent || !child) return false;
    const cs = getComputedStyle(parent);
    if ((cs.display === 'flex' || cs.display === 'inline-flex') && cs.flexDirection === 'row') return true;
    const pRect = parent.getBoundingClientRect();
    const cRect = child.getBoundingClientRect();
    if (pRect.width > 0 && cRect.width > 0 && cRect.width < pRect.width * 0.75) {
      const siblings = parent.children;
      for (let i = 0; i < siblings.length; i++) {
        if (siblings[i] === child) continue;
        const sRect = siblings[i].getBoundingClientRect();
        if (sRect.width > 0 && Math.abs(sRect.top - cRect.top) < 12) return true;
      }
    }
    return false;
  }

  function isHeaderLogoLink(node) {
    const label = (node.getAttribute('aria-label') || node.textContent || '').trim().toLowerCase();
    if (label === 'chatgpt' || label === 'home') return true;
    return isHorizontalRow(node.parentElement, node);
  }

  function findNewChatAnchor(nav) {
    const explicit = nav.querySelector('[data-testid="create-new-chat-button"]');
    if (explicit) return explicit;
    const items = nav.querySelectorAll('a, button');
    for (let i = 0; i < items.length; i++) {
      const txt = (items[i].textContent || '').trim().toLowerCase();
      if (txt === 'new chat') return items[i];
    }
    const links = nav.querySelectorAll('a[href="/"]');
    for (let i = 0; i < links.length; i++) {
      if (!isHeaderLogoLink(links[i])) return links[i];
    }
    return links[0] || null;
  }

  function syncRowAlignment(host, anchor) {
    if (!host || !anchor) return;
    const anchorStyle = getComputedStyle(anchor);
    if (anchor.parentNode === host.parentNode) {
      host.style.marginLeft = anchorStyle.marginLeft;
      host.style.marginRight = anchorStyle.marginRight;
    } else {
      host.style.marginLeft = '0px';
      host.style.marginRight = '0px';
    }
    const row = host.shadowRoot && host.shadowRoot.querySelector('.cm-nav-row');
    if (!row) return;
    const padLeft = parseFloat(anchorStyle.paddingLeft);
    const padRight = parseFloat(anchorStyle.paddingRight);
    if (!isNaN(padLeft)) row.style.paddingLeft = padLeft + 'px';
    if (!isNaN(padRight)) row.style.paddingRight = padRight + 'px';
    const anchorIcon = anchor.querySelector('svg');
    if (anchorIcon) {
      const iconRect = anchorIcon.getBoundingClientRect();
      const anchorRect = anchor.getBoundingClientRect();
      if (anchorRect.width > 0 && iconRect.width > 0) {
        const offsetLeft = Math.round(iconRect.left - anchorRect.left);
        if (offsetLeft >= 0 && offsetLeft <= 24) row.style.paddingLeft = offsetLeft + 'px';
        const textNode = Array.from(anchor.querySelectorAll('span, div')).find(function (n) {
          return n.children.length === 0 && n.textContent && n.textContent.trim();
        });
        if (textNode) {
          const gap = Math.round(textNode.getBoundingClientRect().left - iconRect.right);
          if (gap >= 4 && gap <= 20) row.style.gap = gap + 'px';
        }
      }
    }
  }

  function inject() {
    const nav = findNav();
    if (nav) {
      if (floatMount) {
        NS.destroyCtx(floatMount.root);
        floatMount.host.remove();
        floatMount = null;
      }
      if (rowHost && rowHost.isConnected && nav.contains(rowHost)) return;
      if (rowHost) rowHost.remove();
      rowHost = makeRow();
      const anchor = findNewChatAnchor(nav);
      let target = anchor;
      while (target && target.parentNode && target.parentNode !== nav && isHorizontalRow(target.parentNode, target)) {
        target = target.parentNode;
      }
      if (target && target.parentNode && !isHorizontalRow(target.parentNode, target)) {
        target.parentNode.insertBefore(rowHost, target.nextSibling);
      } else {
        nav.prepend(rowHost);
      }
      syncRowAlignment(rowHost, anchor);
    } else {
      if (rowHost) {
        rowHost.remove();
        rowHost = null;
      }
      if (!floatMount) floatMount = makeFloat();
    }
  }

  const mo = new MutationObserver(NS.debounce(inject, 250));
  mo.observe(document.body, { childList: true, subtree: true });
  inject();

  NS.observeTheme(function (t) {
    [rowHost, floatMount ? floatMount.host : null].forEach(function (h) {
      if (!h || !h.shadowRoot) return;
      const r = h.shadowRoot.querySelector('.cgcm');
      if (r) r.classList.toggle('cm-light', t === 'light');
      h.classList.toggle('cm-light', t === 'light');
    });
  });

  document.addEventListener('keydown', function (e) {
    if (!e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'm' && e.key !== 'M')) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault();
    openManager();
  });
})();
