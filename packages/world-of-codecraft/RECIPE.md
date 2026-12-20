# World of Codecraft

![The village of Valbrume under one big terminal](preview.png)

A whole-window layout that turns Agent Hub into Valbrume, a fantasy village drawn in isometric pixel art around one big terminal. Every agent is a hero: it works at its class's building, rests by the campfire, flashes a "!" when it needs you and shows a golden "?" when a quest is done. Projects are districts, tabs are quests, and the header counts your usage like gold and wood. Click a hero to open its terminal.

## What you see

The layout replaces the top bar and the project list. From top to bottom:

- **The header** (48px, drag the window by it). A carved beam with, left to right: the crest and "World of Codecraft · village of Valbrume"; **gold** (Claude Code's weekly usage left, with the 5-hour window under it, or the first engine with numbers); **wood** (the next engine's usage left); **heroes at work** (working / all); **until the fair** (time to the 5-hour reset); a scroll with the current district and quest; a red **"… is waiting"** button when someone needs you (it opens that hero's terminal); **Immersion / Workshop**; a **⋯** menu (Files, Changes, Engines, Customize, Settings, All commands ⌘⇧P); and the **hour** of the day (Matins, Lauds, Terce, Sext, Nones, Vespers, Compline) with a sun or a moon and the clock. When the window is narrow, the parts drop in this order: wood, fair, hour name, scroll, gold, heroes. Gold and wood hide when the app has no usage numbers.
- **Left, the Districts board** (262px, 200 to 420). One card per project with its banner and Roman number, "sessions · heroes", chips per state (on a quest, needs help, to turn in, resting) and one line per tab of that project with its state mark, its title, how many panes and small portraits. A district whose hero needs you pulses red. At the bottom, **+ Quest** (a new shell tab) and **+ District** (a new project).
- **Middle, the arena.** The terminal in a gilded frame, without the tab strip. Each pane has a header: the hero's portrait, "Name, Race class", the engine, a state chip and "tab · project". Shell panes are guards (warriors "on guard"). A pane alone in its tab gets a close button.
- **Bottom, the village** (400px, 220 to 640). On the left, the **map** (minimap with every hero as a dot; click or drag to move the camera), the **Animations on/off** switch and the **selected unit** card (portrait, name, class, engine, state, quest, **Go** and **Next**). On the right, the village itself, 3000×400 art pixels, which you can drag or scroll sideways. The **town crier** in the top left corner tells what changed ("Hear ye! 9 heroes in the village, 1 awaiting your orders", "Aelith, Elf artificer (Codex) sets out on a quest").
- **Immersion** (the header button or `ctrl-shift-i`) moves the village up into a big view above the terminal, with the forests north and south, and the map and selected unit under the Districts board. **Workshop** puts it back.
- The files/changes pane opens on the right as usual (from the ⋯ menu).

## How it behaves

- **Heroes.** Each agent is a hero whose class comes from its engine: Claude Code a Mage (Mage Tower), Codex an Artificer (Forge Workshop), Antigravity a Priest (Temple of Dawn), OpenCode a Ranger (barn and fields), pi a Rogue (market), any other a Warrior (Barracks). Race (elf, orc, human, undead, dwarf) and name are picked from the agent's id, so they stay the same across restarts.
- **Working.** The hero walks along the road to its building. While it works, it plays one scene per stretch of 80 to 130 seconds: fighting a creature from that part of the village (imps, wolves, goblins, boars, golems, wraiths, and rarely a troll; five blows, then the creature falls and a new one comes), hitting a training dummy, working at its station, or scouting the edge of the village with ravens. A pause in output shorter than 6 seconds still counts as working.
- **Needs you** (`attention`). A red "!" bounces and flashes over the hero, which calls "Help!" in a bubble, and its district and quest turn red.
- **Done.** A hero that stops after at least 20 seconds of work shows a golden "?" with sparks until you look at its terminal.
- **Idle.** The hero walks back to the campfire, sits and dozes ("z z").
- **Around them:** villagers walking the roads by day (a peasant, a farmer, a merchant when two heroes work), a guard with a lantern from dusk, hens, a cat, sparrows by day, a stag at dawn and dusk, a fish jumping in the pond, smoke from the chimneys, coins in the treasury (more when there is more weekly usage left) and pennants over the square in the last hour before the fair.
- **Day and night** follow the clock: dawn 5 to 8, day 8 to 18, dusk 18 to 21, night after that, with lit windows and glows.
- **Click** a hero, a minimap dot's hero, a pane header or a crier line: opens that hero's terminal (`pane.focus`, or `agent.terminal` when it has no pane yet). **Double-click** the Barracks to open a new shell tab; the Mage Tower, Forge, Temple or barn to open the terminal of the first hero of that class. **Click** a district to select the project (and show its home tab); a quest line to open that tab.
- **Hover** anything for a parchment tooltip.
- **Animations off** (the switch, or the palette) freezes everything in place; heroes jump instead of walking. The system's "reduce motion" setting does the same. Nothing runs while the window is hidden or the village is scrolled out of view.
- Every visible word follows the app's language (English, Korean, Japanese, Chinese, Spanish, French, German).

## Keys

- `ctrl-shift-i` switches between Immersion and Workshop.
- `ctrl-shift-j` hides or shows the village of the current mode.
- `ctrl-shift-b` hides or shows the left column (Districts board).
- `⌘⇧P` opens the command palette, as always.

## Built from

- `layouts/world-of-codecraft.json` — the whole window: the header block (mod, `window_drag`), banners, a row with the left column (board, and the hidden map panel for immersion), the right column (the hidden immersive village above the arena: four rails around the terminal with `tabs: false` and a mod pane header), the files/changes pane, and the village strip at the bottom. `layouts/world-of-codecraft/style.css` declares the fonts for `ui_font`. `layouts/world-of-codecraft/preview.png` is its preview.
- `themes/world-of-codecraft.json` — dark leather, parchment text and gold accents, with the original's terminal colors.
- `mods/world-of-codecraft/` — the mod, with `place: none`. The layout gives each box a `role`:
  - `main.js` — picks the role and handles the commands `world-of-codecraft.mode` (`{on}` optional), `world-of-codecraft.animations` (`{on}` optional) and `world-of-codecraft.village`.
  - `realm.js` — shared state for all boxes: heroes from `hub.agents()` and `hub.tabs()`, the done and idle rules, the scenes, the crier's log, the usage numbers (`hub.usage()`, every minute) and the camera.
  - `header.js` (`fronton`), `board.js` (`tableau`), `village.js` (`place`), `panel.js` (`commande` and the map in the village), `pane.js` (`pane`), and the `rail` frame in `main.js`.
  - `kit.js`, `places.js`, `i18n.js` — helpers, positions in the village, and the words in seven languages.
  - `art-data.js` and `art/` — sprite sheets packed from the original frames into lossless (heroes, creatures, interface) or near-lossless (village) WebP, with where each frame is. Drawn with `image-rendering: pixelated`.
  - `fonts/` — Cinzel, Cinzel Decorative and Alegreya Sans as WOFF2, with their licenses.

## Be careful

- It does not run programs, connect to the internet, or touch files outside its folder. It stores three small values with `hub.storage`: `anim` (the switch), `immersive` (the mode) and `chronicle` (the last 40 crier lines).
- It takes over the whole window: there is no top bar, no tab strip and no status bar. The ⋯ menu and the palette reach everything they had.
- The art is about 7.4 MB; the package is about 8.5 MB.
- If a mod, layout or theme named `world-of-codecraft` already exists, it is added under another name and the layout is updated to point to it.

## Differences from the original

The Herdr layout was rewritten from GPUI to DOM and CSS, and its art repacked. Changed or left out:

- Scenes come from time, not from the agent's tool calls: the original read Claude Code hooks (commits, pushes, tests, thinking, sub-agents as familiars). Agent Hub gives a mod only working, needs you and idle, so those scenes are gone.
- No split, zoom or close-pane buttons in the pane header, no "next waiting hero" command and no resizing from the mode switch: Agent Hub has no command for them yet. **Next** cycles through heroes by opening their terminals.
- Double-clicking a building cannot recruit a hero of a given engine: only the Barracks opens a new shell.
- Two walking directions are mirrored from the other two instead of drawn; the Jacquard 24, Jersey 15 and Cinzel Black fonts and the demo mode were dropped.
- Shell panes appear as guards at the Barracks.

## Credits

Ported from [kevinpardo/world-of-codecraft](https://github.com/kevinpardo/world-of-codecraft) (MIT), a layout for Herdr by Kevin Pardo. The heroes, creatures, villagers, village and interface art are his, repacked into sprite sheets without redrawing. Fonts: Cinzel and Cinzel Decorative (Natanael Gama) and Alegreya Sans (Juan Pablo del Peral, Huerta Tipográfica), under the SIL Open Font License 1.1. World of Codecraft is an original work and a playful nod to the MMOs of old. See `LICENSE`.

## Done when

- `agent-hub ui check` reports no problems for the layout, the theme and the mod, and after `agent-hub ui do layout.switch '{"name":"world-of-codecraft"}'` the layout is `world-of-codecraft` with no mod errors.
- The header shows the crest, the hour and, when usage is known, gold and the fair; the Districts board lists every project with its tabs.
- A working agent walks to its class's building and fights, trains, works or scouts; an agent that needs you flashes "!"; one that finished shows "?" until you open its terminal; an idle one sits at the campfire.
- Clicking a hero opens its terminal; clicking a district selects that project.
- `ctrl-shift-i` moves the village up into the big view and back.
