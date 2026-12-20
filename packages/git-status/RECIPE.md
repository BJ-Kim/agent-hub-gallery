# Git status

![Branch name in the status bar](preview.svg)

Shows the selected project's Git branch and the number of changed files on the right of the status bar. Click it to open the changes.

## What you see

- On the right of the status bar: the branch name (`main`) and, if files have changed, a count like `±3`.
- Nothing is shown when the selected project is not a Git repository.

## How it behaves

- It reads again when you select a project, when you come back to the window, and every 15 seconds.
- Clicking it opens the "Changes" panel on the right.

## What's inside

- `mods/git-status/` — the status bar item (`mod.json`, `main.js`, `style.css`)

## Be careful

- **It runs a program.** It runs `git status --porcelain=v1 --branch` in the selected project folder. That is why `"uses"` in `mod.json` lists `"exec"`.
- It does not connect to the internet and does not write files.
- `git` must be on your `PATH`.

## How to check it worked

- `agent-hub ui check mods/git-status` reports no problems (uses: running programs).
- Selecting a project that is a Git repository shows the branch name in the status bar.
