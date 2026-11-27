(function () {
  const NS = window.CGCM;
  const el = NS.el;
  const button = NS.button;
  const iconBtn = NS.iconBtn;

  const TITLES = [
    'Design system color tokens', 'Weekly sprint planning template', 'TypeScript discriminated unions', 'PostgreSQL query optimization',
    'Docker multi-stage build guide', 'Explain OAuth 2.0 PKCE flow', 'CSS Grid auto-fit vs auto-fill', 'Unit testing async hooks',
    'Refactor REST client to fetch', 'Git rebase vs merge workflow', 'Summarize Q3 product roadmap', 'Write release notes for v2.1',
    'Accessibility checklist for modals', 'Compare Redis and Memcached', 'React useEffect cleanup patterns', 'Fix CORS headers in Nginx',
    'SQL window functions examples', 'Python CLI with argparse', 'Keyboard shortcut UX patterns', 'Weekly meal prep plan',
    'Debug WebSocket reconnects', 'Explain transformers simply', 'Technical interview prep notes', 'Optimize Lighthouse LCP score',
    'Bash script to archive logs', 'Home Wi-Fi mesh placement', 'Compare OLED and IPS displays', 'System design: rate limiter',
    'Book recommendations: sci-fi', 'Explain recursion with examples', 'Reverse proxy caching rules', 'Travel packing checklist',
    'Chess openings for beginners', 'Summarize research paper notes', 'Spreadsheet formula for totals', 'Outline podcast episode #12',
    'Rust ownership and borrowing', 'Batch image resize script', 'Car maintenance schedule', 'Explain CRISPR briefly',
    'Beginner strength routine', 'Automated NAS backup plan', 'Draft polite follow-up email', 'Low-power microcontroller sleep',
    'Regex for ISO 8601 dates', 'Explain DNS resolution steps', 'Go concurrency with channels', 'Weekend city itinerary',
    'Macro photography lighting', 'Mutex vs semaphore explained', 'Migrate legacy JS to ESM', 'Sourdough starter schedule',
    'Acoustic guitar chord drills', 'Quantum tunneling overview', 'Linux dual-boot partitioning', 'Freelance invoice template',
    'Evening wind-down routine', 'LaTeX academic CV template', 'Ray tracing fundamentals', 'Weekend coding project ideas',
    'Clean OS install checklist', 'Intro to circuit breadboarding', 'Password manager comparison', 'Behavioral interview questions'
  ];

  class MockApi {
    constructor() {
      const now = Date.now() / 1000;
      this.store = TITLES.map(function (t, i) {
        const updated = now - i * 25200 - (i % 5) * 900;
        return {
          id: 'mock-' + (i + 1),
          title: t,
          create_time: updated - 3600 * (2 + (i % 40)),
          update_time: updated,
          is_archived: i % 9 === 4,
          is_starred: i % 7 === 3,
          deleted: false
        };
      });
    }
    async list(o) {
      await NS.sleep(160 + Math.random() * 200);
      let arr = this.store.filter(function (c) { return !c.deleted; });
      if (o.archived) arr = arr.filter(function (c) { return c.is_archived; });
      else if (o.starred) arr = arr.filter(function (c) { return c.is_starred; });
      else arr = arr.filter(function (c) { return !c.is_archived; });
      arr = arr.slice().sort(function (a, b) { return b.update_time - a.update_time; });
      const total = arr.length;
      const items = arr.slice(o.offset || 0, (o.offset || 0) + (o.limit || 100)).map(function (c) {
        return { id: c.id, title: c.title, create_time: c.create_time, update_time: c.update_time, is_archived: c.is_archived, is_starred: c.is_starred };
      });
      return { items: items, total: total };
    }
    async patch(id, body) {
      await NS.sleep(90 + Math.random() * 120);
      const c = this.store.find(function (x) { return x.id === id; });
      if (!c) throw { code: 'http', status: 404 };
      if ('is_visible' in body) c.deleted = !body.is_visible;
      if ('is_archived' in body) c.is_archived = !!body.is_archived;
      if ('is_starred' in body) c.is_starred = !!body.is_starred;
      if ('title' in body) {
        c.title = body.title;
        c.update_time = Date.now() / 1000;
      }
      return {};
    }
    async get(id) {
      await NS.sleep(200 + Math.random() * 260);
      const c = this.store.find(function (x) { return x.id === id; });
      if (!c) throw { code: 'http', status: 404 };
      const t = c.title;
      const mk = function (nid, parent, role, parts, extra) {
        return {
          id: nid,
          parent: parent,
          children: [],
          message: extra === null ? null : {
            id: nid,
            author: { role: role },
            create_time: c.create_time + (role === 'assistant' ? 60 : 0),
            content: { content_type: 'text', parts: parts },
            metadata: extra || {}
          }
        };
      };
      const mapping = {
        root: mk('root', null, 'system', [''], null),
        n1: mk('n1', 'root', 'user', ['Can you help me with ' + t.toLowerCase() + '?']),
        n2: mk('n2', 'n1', 'assistant', ['Absolutely. Here is a simple plan for “' + t + '”:\n\n1. Start with the basics and write down what you already know.\n2. Break the problem into two or three small steps.\n3. Test each step before moving on.']),
        n3: mk('n3', 'n2', 'user', ['Great, can you give me a concrete example?']),
        n4: mk('n4', 'n3', 'assistant', ['Sure — for example, if we take the first step, you could spend ten minutes listing the constraints, then pick the smallest one and solve it today. Want me to turn this into a checklist?']),
        n5: mk('n5', 'n4', 'assistant', [''], { is_visually_hidden_from_conversation: true })
      };
      mapping.root.children = ['n1'];
      mapping.n1.children = ['n2'];
      mapping.n2.children = ['n3'];
      mapping.n3.children = ['n4'];
      mapping.n4.children = ['n5'];
      return { title: c.title, create_time: c.create_time, update_time: c.update_time, mapping: mapping, current_node: 'n5' };
    }
  }

  function section(label) {
    const sec = el('div', { class: 'demo-sec' }, el('div', { class: 'demo-label', text: label }));
    for (let i = 1; i < arguments.length; i++) sec.append(arguments[i]);
    return sec;
  }

  function gallery(panel, theme) {
    const stack = panel.querySelector('.demo-stack');
    NS.ctx(panel);
    NS.tooltip(panel);
    const openManager = function () {
      new NS.Manager(new MockApi(), { theme: theme, pageSize: 24 });
    };
    const say = function (msg, o) { NS.toast(panel, msg, o); };
    const accountMenu = function () {
      return [
        { head: { name: 'Demo User', sub: 'Plus', chevron: true, onSelect: function () { say('Account (demo)'); } } },
        { label: 'Upgrade plan', icon: 'sparkles', onSelect: function () { say('Upgrade plan (demo)'); } },
        { label: 'Personalization', icon: 'smile', onSelect: function () { say('Personalization (demo)'); } },
        { label: 'Profile', icon: 'user-circle', onSelect: function () { say('Profile (demo)'); } },
        { label: 'Settings', icon: 'settings', onSelect: function () { say('Settings (demo)'); } },
        { divider: true },
        {
          label: 'Help', icon: 'life-buoy',
          children: [
            { label: 'Help center', icon: 'life-buoy', onSelect: function () { say('Help center (demo)'); } },
            { label: 'Release notes', icon: 'file-text', onSelect: function () { say('Release notes (demo)'); } },
            { label: 'Keyboard shortcuts', icon: 'type', onSelect: function () { say('Keyboard shortcuts (demo)'); } }
          ]
        },
        { label: 'Log out', icon: 'logout', onSelect: function () { say('Signed out (demo)'); } }
      ];
    };

    stack.append(
      el('div', { class: 'demo-panelhead' },
        el('div', {},
          el('div', { class: 'demo-paneltitle', text: theme === 'dark' ? 'Dark theme' : 'Light theme' }),
          el('div', { class: 'demo-panelnote', text: 'Live preview · 64 sample chats · nothing leaves this page' })
        ),
        button({ label: 'Open chat manager', variant: 'primary', icon: 'list-checks', onClick: openManager })
      )
    );

    const sidebar = el('div', { class: 'cm-mini-sidebar' });
    sidebar.append(
      NS.navRow({ icon: 'edit', label: 'New chat', active: true, onClick: function () { say('New chat (demo)'); } }),
      NS.navRow({ icon: 'clock', label: 'Scheduled', onClick: function () { say('Scheduled (demo)'); } }),
      NS.navRow({ icon: 'book', label: 'Library', onClick: function () { say('Library (demo)'); } }),
      NS.navRow({ icon: 'at', label: 'Plugins', onClick: function () { say('Plugins (demo)'); } }),
      NS.navRow({ icon: 'more', label: 'Explore', onClick: function () { say('Explore (demo)'); } }),
      NS.navRow({ icon: 'list-checks', label: 'Chat manager', tip: 'Opens the full manager', onClick: openManager }),
      el('div', { class: 'cm-nav-label', text: 'Recents' })
    );
    ['Design system color tokens', 'PostgreSQL query optimization', 'Docker multi-stage build guide'].forEach(function (t) {
      sidebar.append(el('button', { class: 'cm-nav-chat', type: 'button', text: t, title: t, onclick: function () { say('Opened “' + t + '” (demo)'); } }));
    });
    sidebar.append(
      el('div', { class: 'cm-nav-sep' }),
      el('button', {
        class: 'cm-nav-account',
        type: 'button',
        onclick: function (e) {
          NS.openMenu(panel, e.currentTarget, accountMenu(), { placement: 'bottom-start' });
        }
      },
        NS.avatar('Demo User', 28),
        el('span', { class: 'cm-nav-account-text' },
          el('span', { class: 'cm-nav-account-name', text: 'Demo User' }),
          el('span', { class: 'cm-nav-account-plan', text: 'Plus', style: 'display:block' })
        )
      )
    );
    stack.append(section('Sidebar navigation', sidebar));

    stack.append(section('Segmented control',
      el('div', { class: 'demo-row' },
        NS.segmented({
          label: 'Mode', value: 'chat',
          options: [{ value: 'chat', label: 'Chat' }, { value: 'work', label: 'Work' }],
          onChange: function (v) { say('Switched to ' + (v === 'chat' ? 'Chat' : 'Work')); }
        }),
        NS.segmented({
          label: 'Kind', value: 'plugins', size: 'sm',
          options: [{ value: 'plugins', label: 'Plugins' }, { value: 'skills', label: 'Skills' }],
          onChange: function (v) { say('Showing ' + v); }
        })
      )
    ));

    stack.append(section('Composer',
      NS.composer({
        placeholder: 'Ask anything',
        model: 'Medium',
        onSend: function (text) { say('Sent: ' + text, { type: 'success' }); },
        onAttach: function () { say('Attachments are demo-only'); },
        onMic: function () { say('Dictation is demo-only'); },
        onVoice: function () { say('Voice mode is demo-only'); },
        onModel: function (e) {
          NS.openMenu(panel, e.currentTarget, ['Medium', 'High', 'Low'].map(function (m, i) {
            return { label: m, checked: i === 0, onSelect: function () { say('Reasoning effort: ' + m); } };
          }));
        }
      })
    ));

    stack.append(section('Search field',
      NS.searchField({ placeholder: 'Search chats', onInput: function () {} }).el
    ));

    stack.append(section('Buttons',
      el('div', { class: 'demo-row' },
        button({
          label: 'Add', variant: 'primary', iconRight: 'chevron-down',
          onClick: function (e) {
            NS.openMenu(panel, e.currentTarget, [
              { label: 'New plugin', icon: 'plus', onSelect: function () { say('New plugin (demo)'); } },
              { label: 'Upload plugin', icon: 'download', onSelect: function () { say('Upload plugin (demo)'); } }
            ]);
          }
        }),
        button({ label: 'Cancel', variant: 'secondary', onClick: function () { say('Cancelled'); } }),
        button({ label: 'Share', variant: 'ghost', icon: 'external', onClick: function () { say('Link copied', { type: 'success' }); } }),
        button({
          label: 'Delete', variant: 'danger', icon: 'trash',
          onClick: function () {
            NS.confirmDialog(panel, {
              title: 'Delete this chat?',
              body: 'This is a demo dialog. In the extension, deleted chats can be restored with Undo.',
              confirmLabel: 'Delete',
              onConfirm: function () { say('Deleted 1 chat', { type: 'success', action: { label: 'Undo', onClick: function () { say('Restored 1 chat'); } } }); }
            });
          }
        }),
        button({ label: 'Disabled', variant: 'primary', disabled: true }),
        iconBtn({ icon: 'plus', label: 'Add', tip: 'Bare icon button' , onClick: function () { say('Added'); } }),
        iconBtn({ icon: 'more', label: 'More', tip: 'More actions', onClick: function (e) {
          NS.openMenu(panel, e.currentTarget, [
            { label: 'Rename', icon: 'pencil', onSelect: function () { say('Rename (demo)'); } },
            { label: 'Archive', icon: 'archive', onSelect: function () { say('Archived (demo)'); } },
            { divider: true },
            { label: 'Delete', icon: 'trash', danger: true, onSelect: function () { say('Deleted (demo)', { type: 'success' }); } }
          ], { placement: 'bottom-end' });
        } })
      )
    ));

    stack.append(section('Popover menu',
      el('div', { class: 'demo-row' },
        button({
          variant: 'secondary',
          onClick: function (e) {
            NS.openMenu(panel, e.currentTarget, accountMenu());
          },
          label: 'Account menu',
          iconRight: 'chevron-down'
        })
      )
    ));

    const installedList = el('div', { class: 'demo-col' },
      NS.listRow({
        icon: 'file-text', title: 'Data Analyst', sub: 'Analyze and visualize your data',
        trailing: iconBtn({ icon: 'plus', label: 'Add Data Analyst', tip: 'Add', onClick: function () { say('Added Data Analyst', { type: 'success' }); } })
      }),
      NS.listRow({
        icon: 'globe', title: 'Web Browser', sub: 'Browse the web in real time',
        trailing: iconBtn({ icon: 'plus', label: 'Add Web Browser', tip: 'Add', onClick: function () { say('Added Web Browser', { type: 'success' }); } })
      }),
      NS.listRow({
        icon: 'braces', title: 'Code Copilot', sub: 'Review and refactor code',
        trailing: iconBtn({ icon: 'plus', label: 'Add Code Copilot', tip: 'Add', onClick: function () { say('Added Code Copilot', { type: 'success' }); } })
      })
    );
    const popularList = el('div', { class: 'demo-grid2' },
      NS.listRow({
        icon: 'sparkles', title: 'Image Studio', sub: 'Generate and edit images',
        trailing: iconBtn({ icon: 'plus', label: 'Add Image Studio', tip: 'Add', onClick: function () { say('Added Image Studio', { type: 'success' }); } })
      }),
      NS.listRow({
        icon: 'message', title: 'Video Gen', sub: 'Create short clips from text',
        trailing: iconBtn({ icon: 'plus', label: 'Add Video Gen', tip: 'Add', onClick: function () { say('Added Video Gen', { type: 'success' }); } })
      }),
      NS.listRow({
        icon: 'audio-lines', title: 'Voice Lab', sub: 'Design and preview voices',
        trailing: iconBtn({ icon: 'plus', label: 'Add Voice Lab', tip: 'Add', onClick: function () { say('Added Voice Lab', { type: 'success' }); } })
      }),
      NS.listRow({
        icon: 'book', title: 'Deep Research', sub: 'Long-form cited reports',
        trailing: iconBtn({ icon: 'plus', label: 'Add Deep Research', tip: 'Add', onClick: function () { say('Added Deep Research', { type: 'success' }); } })
      })
    );
    stack.append(section('List rows and section headers',
      el('div', { class: 'demo-col' },
        NS.sectionHead({ label: 'Installed', onToggle: function (collapsed) { installedList.style.display = collapsed ? 'none' : ''; } }),
        installedList,
        NS.sectionHead({ label: 'Popular', onToggle: function (collapsed) { popularList.style.display = collapsed ? 'none' : ''; } }),
        popularList
      )
    ));

    stack.append(section('Avatars',
      el('div', { class: 'demo-row' },
        el('div', { class: 'demo-avatarline' },
          NS.avatar('Alex Kumar', 32),
          el('div', {},
            el('div', { class: 'demo-avatarname', text: 'Alex Kumar' }),
            el('div', { class: 'demo-avatarplan', text: 'Plus plan' })
          )
        ),
        NS.avatar('Meera K', 28),
        NS.avatar('John Doe', 32)
      )
    ));

    stack.append(section('Toasts, modals, tooltips',
      el('div', { class: 'demo-row' },
        button({
          label: 'Show toast', variant: 'secondary', icon: 'check-circle',
          onClick: function () {
            say('Saved just now', { type: 'success', action: { label: 'Undo', onClick: function () { say('Undone'); } } });
          }
        }),
        button({
          label: 'Open modal', variant: 'secondary', icon: 'message',
          onClick: function () {
            const input = el('input', { class: 'cm-input', type: 'text', value: 'Create piano scales video', 'aria-label': 'Chat title', 'data-autofocus': '' });
            const m = NS.modal(panel, {
              title: 'Rename chat',
              top: true,
              width: 440,
              content: input,
              actions: [
                button({ label: 'Cancel', variant: 'secondary', onClick: function () { m.close(); } }),
                button({ label: 'Save', variant: 'primary', onClick: function () { m.close(); say('Chat renamed', { type: 'success' }); } })
              ]
            });
          }
        }),
        iconBtn({ icon: 'info', label: 'Tooltip example', tip: 'Tooltips look like this', onClick: function () { say('Tooltip trigger clicked'); } })
      )
    ));

    stack.append(section('Loading and empty states',
      el('div', { class: 'demo-statebox' }, NS.skeletonRows(2)),
      el('div', { class: 'demo-statebox', style: 'margin-top:8px' },
        NS.emptyState({ icon: 'inbox', title: 'No chats found', sub: 'Try a different search or filter.' })
      )
    ));
  }

  gallery(document.getElementById('panel-dark'), 'dark');
  gallery(document.getElementById('panel-light'), 'light');
})();