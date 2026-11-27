# Chrome Web Store Listing — ChatGPT Chat Manager

> Last Updated: 2026-11-27

## Store Listing

**Extension Name** [REQUIRED]
ChatGPT Chat Manager

**Short Description** [REQUIRED]
Arrange, search, batch delete, archive, rename and export your ChatGPT chats from a native on-page manager.

**Detailed Description** [REQUIRED]
Manage all of your ChatGPT conversations from one fast, native-feeling overlay directly inside chatgpt.com.

Key features:
Search and filter across your entire conversation history, including archived chats
Sort chats by date or title and star important conversations
Select multiple chats at once for batch archive, unarchive, or delete
Rename individual chats inline without leaving the manager
Export single or multiple conversations to JSON, Markdown, or plain text
Open anytime from the sidebar button or with the Alt+M keyboard shortcut

How to use it:
1. Open chatgpt.com or chat.openai.com.
2. Click "Chat manager" in the left sidebar (below New chat) or press Alt+M.
3. Search, filter, select, rename, archive, delete, or export your chats.

Privacy:
Your conversations and preferences stay between your browser and ChatGPT. No data is collected, tracked, or sent to any external server.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Search, organize, batch-manage, and export ChatGPT conversations from an on-page manager.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | icons/icon128.png |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | |
| Small Promo Tile [RECOMMENDED] | 440×280 | ⬜ Not created | |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

### Screenshot Notes
- Capture the ChatGPT Chat Manager overlay open on chatgpt.com showing search, filters, batch selection, and export options.
- Optionally include a second screenshot showing the sidebar "Chat manager" button and export/action menu.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| https://chatgpt.com/* | content_scripts | Injects the on-page Chat manager button and modal UI into ChatGPT and communicates with ChatGPT's conversation endpoints on the user's behalf. |
| https://chat.openai.com/* | content_scripts | Supports the legacy ChatGPT domain so users accessing chat.openai.com get the same on-page Chat manager UI. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

*(All requests go directly from the user's browser to chatgpt.com/chat.openai.com using their existing session, and UI preferences are stored locally in `localStorage` under `cgcm-prefs`. No data is collected or transmitted to the developer or third parties.)*

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED if prompted, recommended for all listings]
<!-- Host a simple static page (e.g. GitHub Pages or public Gist) stating that no user data is collected or transmitted off-device. -->

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
<!-- Your name or developer brand -->

**Contact Email** [REQUIRED]
<!-- Monitored email displayed on the store listing -->

**Support URL / Email** [RECOMMENDED]
<!-- GitHub Issues URL or support email -->

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.3 | 2026-11-27 | Initial Chrome Web Store listing prep; fixed sidebar button alignment and removed hover transitions on menu/list items. | Draft |
