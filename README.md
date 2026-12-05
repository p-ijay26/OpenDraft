# Open Draftback

An open-source Chrome extension that replays a Google Doc's revision history: scrub or play back every edit.

## Install (developer mode)
1. `chrome://extensions` → enable **Developer mode** → **Load unpacked** → select this folder.
2. Open a Google Doc you can edit; click **▶ Playback** (bottom right).

## Test
`node test/replay.test.mjs`

## Status / caveats
- Uses Google Docs' **undocumented** `revisions/load` endpoint. The token extraction and changelog format are based on public reverse-engineering notes and have **not yet been verified against a live document**; expect to tweak `src/viewer.js` and `src/replay.js`.
- Only text inserts/deletes are replayed; formatting, tables and images are ignored (TODO).
- Works only for docs you have edit access to. All fetching happens locally in your browser; nothing is sent elsewhere.
- Not affiliated with Draftback or Google.

## Layout
- `src/replay.js` – pure changelog parsing and text reconstruction (tested)
- `src/viewer.js/html` – playback UI
- `src/content.js` – injects the button into Docs
