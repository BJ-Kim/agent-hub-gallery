# Agent Hub Gallery

[Try Agent Hub in a browser](https://bj-kim.github.io/agent-hub-releases/#demo) · [Download for Mac (Apple Silicon)](https://github.com/BJ-Kim/agent-hub-releases/releases/latest/download/Agent-Hub_aarch64.dmg) · [한국어 시작 가이드](https://bj-kim.github.io/agent-hub-releases/ko/#start)

A place to share things that change how Agent Hub looks: **layouts** (how panes are arranged), **mods** (small features added to the screen) and **themes** (colors).

**Site: https://bj-kim.github.io/agent-hub-gallery/**

Adding, making and sharing all take one line to your agent (Claude Code, Codex, and so on).
The app puts a guide (`AGENTS.md`) in its settings folder, and the agent reads it to do the work.

## Add something someone else made

1. Pick one on the [site](https://bj-kim.github.io/agent-hub-gallery/) or in the app under **Customize › Gallery**.
2. Copy the line on its card. It looks like this:

   ```
   Read ~/.config/agent-hub/AGENTS.md and add this mod: https://github.com/BJ-Kim/agent-hub-gallery/tree/main/packages/pomodoro
   ```
3. Paste it to your agent. Keep the app running.

The agent reads the code first and tells you if it runs programs, connects to the internet or touches files, then adds it.
What you add shows up in the app right away, and you can turn it off or remove it in the **Customize** window.

## Make your own

No coding needed. Describe what you want in plain words. Keep the first part and change only the rest.

```
Read ~/.config/agent-hub/AGENTS.md and make a notes mod on the right where I can write down what I did today
Read ~/.config/agent-hub/AGENTS.md and make and apply a layout with a big terminal and a narrow project list
Read ~/.config/agent-hub/AGENTS.md and make and apply a theme that matches my current terminal colors
```

- A mod sits in the left, right, top or bottom pane, in the status bar at the bottom, or in its own floating window. It can read the
  state of projects and agents, save values, show notifications, and add commands and shortcuts to the command palette.
- If you don't like something, just say so ("make the text bigger", "move it to the left", "remove it"). When the files change, the app reloads it right away.
- What you make lives as files in the settings folder (`~/.config/agent-hub/`). The app's **Customize** window shows the line that fits your computer.

The packages in [`packages/`](packages) in this repository are examples. Open one to see what it looks like.

## Share what you made in the gallery

No sign-up and no review queue. **Push it to a public GitHub repository and add a topic**, and the gallery finds it and lists it.

The easiest way is to let your agent do it. It packages your work so it can be shared, asks whether it's OK to publish, then publishes it.

```
Read ~/.config/agent-hub/AGENTS.md and publish my notes mod to the gallery
```

To do it by hand:

1. Make a folder laid out like the settings folder.

   ```
   <name>/
   ├── RECIPE.md            the guide
   ├── preview.png          a screenshot (16:9, 1280×720 recommended; svg and jpg also work)
   ├── mods/<name>/         mod.json, main.js, style.css
   ├── layouts/<name>.json  when sharing a layout (put the mods it uses in mods/ too)
   └── themes/<name>.json   when sharing a theme
   ```
2. Write `RECIPE.md` in this order. The agent on the installing side reads it to decide.

   ```markdown
   # Title

   ![Preview](preview.png)

   One or two sentences on what it is. (This paragraph appears in the gallery list.)

   ## What you see
   ## How it behaves
   ## What's inside
   ## Be careful        (running programs, internet access, files; say so if there are none)
   ## How to check it worked
   ```
3. Push it to GitHub as a **public** repository.
4. On the repository's main page, click the gear next to "About" on the right and add the matching topic under Topics:
   `agent-hub-mod` for a mod, `agent-hub-layout` for a layout, `agent-hub-theme` for a theme. **Without a topic, the gallery can't find it.**

Good to know:

- **You can share it right away.** No need to wait for the list; just hand over this line:
  `Read ~/.config/agent-hub/AGENTS.md and add this mod: https://github.com/<your-account>/<repo>`
- **It appears in the list within a day.** The list is rebuilt once a day. The date of the last build is at the bottom of the site.
- **Updating or removing.** Push your changes to the repository and they show up the next time the list is built. To remove it, take off the topic or make the repository private.
- **Before you publish**, check that there are no tokens, passwords, your name, or paths from your computer. Once published, anyone can see it.
- One repository can hold several packages. Lay out each folder as above, and every folder with a `RECIPE.md` is listed (this repository works that way).

## Before you trust it

**A mod is code you trust.** It runs as-is inside the app and, if it declares so, can run programs or connect to the internet.
**Nobody reviews this list.** The list shows the powers each mod declares (running programs, internet access, files), and
whoever installs it decides, with their agent, after reading the code. The app blocks any power that is not declared.

The app doesn't blindly trust the list either: it downloads over https only, keeps only entries that point to GitHub, and checks what it downloaded again when installing.

## For gallery maintainers

```
packages/<name>/         packages that ship with the app (same layout as above)
site/                    the gallery site (a single index.html, registry.json, previews/)
tools/build_registry.py  builds the list (registry.json): this repository's packages + other repositories with the topics
tools/publish.sh         exports this folder to the public repository
deploy/gallery.yml       rebuilds the list automatically every day (GitHub Actions)
```

This folder is maintained as `gallery/` in the Agent Hub repository, and only this folder goes to the public repository. The app's source and commit history are not published.

```sh
uv run gallery/tools/build_registry.py                # build the list on this computer (packages point to builtin:)
python3 -m http.server -d gallery/site 8765           # preview the site: http://localhost:8765
cargo test -p hub-mods                                # check that every package passes the checks
gallery/tools/publish.sh BJ-Kim/agent-hub-gallery     # publish to the public repository
```

`publish.sh` pushes a copy of this folder to the `main` branch and the contents of `site/` to the `gh-pages` branch. GitHub Pages
serves `gh-pages` as the site.

The site is in English and can also be shown in Korean, Japanese, Chinese, Spanish, French and German: `?lang=ko` in the URL,
the language picker at the top, or the visitor's browser language. Packages can carry translated names and descriptions in the
`titles` / `descriptions` maps of their main file (layout JSON or `mod.json`; themes take `titles` only), and `build_registry.py`
copies them into the list.

**The list is rebuilt automatically every day.** `deploy/gallery.yml` (`.github/workflows/gallery.yml` in the public repository) rebuilds
the list once a day (03:17 UTC) and whenever `main` changes, and pushes it to `gh-pages`. Packages that others published with a topic are added then.
To run it right away: `gh workflow run gallery.yml -R BJ-Kim/agent-hub-gallery`.
GitHub requires a separate permission to push workflow files (`gh auth refresh -h github.com -s workflow`). On a computer without that
permission, `publish.sh` leaves the workflow file alone and publishes the rest.

The app fetches the list from `https://bj-kim.github.io/agent-hub-gallery/registry.json`. Users can switch to another list by writing
`"gallery": "<url>"` in `ui.json` in the settings folder, or turn it off with `"gallery": "off"`.

What was done once at the start (for reference when publishing somewhere new):

```sh
gh repo create <owner>/<repo> --public
gallery/tools/publish.sh <owner>/<repo>      # GitHub turns on Pages once the gh-pages branch is pushed
```
