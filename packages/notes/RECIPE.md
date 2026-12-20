# Notes

![The notes pane on the right](preview.svg)

Adds a Notes tab to the Files / Changes pane on the right. Each project gets its own notes, saved as you type.

## What you see

- A [Notes] button appears next to [Files] and [Changes] in the top bar. Click it to open the pane on the right; click again to close it.
- Inside the pane: "Notes" and the project name, with a place to write below. Drag the pane's left edge to change its width.

## How it behaves

- Selecting another project in the list on the left switches to that project's notes.
- It saves when you pause typing. Notes are still there after you restart the app.
- In Customize › mods you can move it to the left (below the project list) or turn it off.

## What's inside

- `mods/notes/` — the notes pane (`mod.json`, `main.js`, `style.css`)

## Be careful

- It does not run programs, connect to the internet, or use files outside its folder.
- Notes are kept in `data/notes.json`, not in the project folder. Removing a project does not remove its notes.

## How to check it worked

- `agent-hub ui check mods/notes` reports no problems.
- `agent-hub ui status` shows `notes` as on, and a [Notes] button appears in the top bar.
