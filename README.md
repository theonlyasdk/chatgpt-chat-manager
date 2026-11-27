# ChatGPT Chat Manager

A Manifest V3 Chrome extension that adds a native-feeling on-page chat manager to `chatgpt.com` and `chat.openai.com` — search, filter, tag, sort, batch archive/delete, rename, and export your ChatGPT conversations.

![ChatGPT Chat Manager UI](assets/screenshot.png)

## Features

- **Sidebar & Shortcut Access** — Click **Chat manager** directly below **New chat** in the ChatGPT sidebar, or press `Alt+M` anywhere on the page.
- **Search & Quick Cleanup Filters** — Search chats by title and filter by date (`Last 7 days`, `Last 30 days`, `Older than 30 days`, `Older than 90 days`), short chats (`1–2 cached turns`), or local tags.
- **Sorting** — Sort by recently updated, recently created, oldest first, title A–Z, or turn count (`Most turns` / `Fewest turns`).
- **Local Tags** — Organize conversations with custom local tags and filter by tag.
- **Turn Counts (Opt-In)** — Enable **Show turn counts in list** in Settings to lazily fetch and locally cache conversation turn counts with rate-limit protection.
- **Batch Actions** — Select multiple chats (including `Shift+Click` range selection) to star/unstar, archive/unarchive, delete, or export at once.
- **Flexible Export** — Export single or multiple chats to **JSON** (`.json`), **Markdown** (`.md`), **Plain text** (`.txt`), or a **ZIP archive** (`.zip` with one Markdown file per chat + `index.json`).
- **Keyboard Navigation** — Press `/` to focus search, `↑`/`↓` to navigate rows, `Space` to select, and `Enter` to open the focused chat.
- **Light & Dark Themes** — Automatically matches ChatGPT's active theme inside an isolated Shadow DOM.

## Installation (Unpacked)

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the `chatgpt-chat-manager` folder.
4. Open [chatgpt.com](https://chatgpt.com) and click **Chat manager** in the sidebar (or press `Alt+M`).

## UI Demo

Open `demo.html` in any browser to preview all components and an interactive mock manager in both dark and light themes without signing in to ChatGPT.

## Privacy

All requests go directly from your browser to `chatgpt.com` / `chat.openai.com` using your existing session. Preferences, tags, and optional turn-count caches are stored locally in `localStorage` and are never sent to any external server.

## License

[MIT](LICENSE)
