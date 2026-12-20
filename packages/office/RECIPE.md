# Office

![The office strip above a terminal](preview.png)

A cozy pixel-art office above your terminal where every agent is a little coworker. Working agents type at their desks, idle ones chat at the water cooler and nap on the couch, agents that need you wave for help, and finished ones cheer in confetti until you look. Click anyone to open their terminal.

## What you see

The layout is the default arrangement with one strip added. From top to bottom in the middle column:

- **The office**, a strip 250px tall (drag its edge: 170 to 520px).
- **The terminal**, with the project details as its first tab.

The project list stays on the left, the files/changes pane on the right, the top bar and the status bar where they always are.

The office is drawn with pixel-art sprites: soft pastel furniture with dark outlines, chibi coworkers, a cat. One art unit is `P` px and one sprite pixel is half a unit. `P` is 3 below 210px of strip height, 4 up to 330px and 6 above. When the room does not fit the strip's width, it tries in order: one step smaller (6 to 4, 4 to 3), the desks in two rows, two rows one step smaller, and the smallest size (3). If it still does not fit, the strip scrolls sideways. The floor line sits 30px above the strip's bottom edge.

- **Wall.** Cream, with a wainscot band and a baseboard. Along it, over the room: windows with pastel curtains and a flower on the sill, a framed picture every fifth slot (some with a brass plate: "SHIP IT", "LGTM", "BE KIND TO YOUR AGENTS", "push --force? no."), plants hanging from the ceiling, a yellow **DAYS SINCE LAST INCIDENT** sign, an **EMPLOYEE OF THE MONTH** portrait, a cat-shaped wall clock with the real time, and a whiteboard counting WORKING, DONE, NEEDS YOU and ON BREAK (plus NAPPING and PIZZA!! when they apply). Signs and the whiteboard follow the app's language.
- **Floor.** Wooden planks. A robot vacuum does slow laps along the baseboard behind the desks.
- **Room**, left to right: a door under a green EXIT sign and an umbrella stand, a fiddle-leaf fig, the row of desks, the kitchen (counter with a steaming coffee machine, a water cooler on a pink rug), a lavender couch, a floor lamp, a cat tree, and a monstera. When the strip is narrow, the umbrella stand, the lamp, the cat tree, the monstera and the fig go, in that order. When it is wider than the room, the wall on either side fills with furniture and more windows: a bookshelf, a fish tank, a claw machine, a vending machine, a fridge, an arcade cabinet and so on.
- **Desks.** At least 3, one per agent, in six colors with cat-eared chairs in four. Past 6 agents (or earlier, when the strip is too narrow) a second row appears half a slot over and further back; it is partly hidden by the front row, and its nameplates sit above the monitors. Each desk has a monitor with a gold bell and a small toy on top, a keyboard, a mug colored by the agent's engine (Claude `#d97757`, Codex `#e8e8e8`, Antigravity `#4f86f7`, pi `#9b6bdc`), a yellow sticky note with the agent's role, and a nameplate below with a status dot, the agent's mark and "project · agent".
- **People.** Eight coworkers: Berry, Biscuit, Jazz, Kuma, Mochi, Plum, Pops and Ribbit. Each agent is one of them, picked from its id; when that coworker is already in, it gets the next one who is not.
- **Windows** follow the hour: dawn, day, sunset, and night with stars and a moon.

## How it behaves

It reads each agent's `activity` from the app: `working` (doing a job, or its terminal printed in the last few seconds), `attention` (its terminal rang and nobody has looked) or `idle`.

- **Working.** Sits in the chair, feet off the floor, typing. Colored code lines grow and shrink on the screen. A pause in output shorter than 6 seconds still counts as working, so people do not jump up between commands.
  - **Overtime.** After 30 minutes of nonstop work, sweat drops fall. After an hour, mugs pile up on the desk.
- **Idle.** Walks to the water cooler with a paper cup. Speech bubbles cycle through small talk ("lgtm", "standup?", "🍩", "tabs > spaces"…). Their empty monitor shows a drifting screensaver dot.
  - **Napping.** After 10 minutes idle they move to the couch (two at a time) with "zZz".
- **Needs you** (`attention`). Stands at the desk waving, with a blinking "!" bubble and a red "!" screen.
  - **Fire alarm.** After 5 minutes, a red siren flashes over that desk, the room pulses red and the agent bounces, yelling "HELP!!". The incident sign drops to a blinking 0.
- **Done.** An agent that stops working (goes idle or rings) after at least 20 seconds of work jumps with both arms up and a ✓ bubble. The screen turns green, the bell wiggles with "ding!" and confetti falls over the desk until you look at that agent's terminal or 2 minutes pass. Then it goes back to its normal state.
- **Walking.** People walk between spots at 0.16 px/ms with a walk cycle, facing the way they move, and settle into their chair when they arrive.
- **Arrivals and departures.** A new agent walks in through the door to its desk. A removed agent walks out carrying a box with a plant in it. The door stands open while someone passes through.
- **Hover** a person or a nameplate: a thought cloud (in the app's theme colors) shows the agent's name, role, project, engine and what it is doing.
- **Click** a person, their desk or their nameplate: opens that agent's terminal (`agent.terminal`). The nameplate of the agent whose terminal you are looking at turns cream. Nameplates are buttons, so Tab and Enter work too.
- **Pizza party.** When 3 agents finish within 5 minutes, a courier in a red cap walks in with a pizza, leaves it on the counter and walks out. For 8 minutes idle agents gather around the counter saying "🍕 nom", and nobody naps.
- **Incident sign.** Counts days since the last fire alarm. Saved across restarts (`hub.storage`).
- **Employee of the Month.** The agent with the most finishes this month. Saved across restarts and reset each month.
- **The cat.** About every 9 seconds it may pick a new spot: it wanders the floor and sits, or jumps onto an empty desk and curls up ("zzz"). It hops off when that agent comes back.
- **Night** (8pm to 6am). The room dims, the floor lamp glows, and busy monitors glow.
- **Seasons**, by date: jack-o'-lanterns from Oct 1 to Nov 7; in December a decorated tree in place of the fig, blinking string lights and snow in the windows; a HAPPY NEW YEAR banner from Dec 31 to Jan 2; a Valentine's banner on Feb 14.
- **Reduced motion.** With the system's "reduce motion" setting, loops freeze in place and walkers jump instead of walking.
- **`ctrl-shift-i`** hides or shows the office strip.

## Built from

- `layouts/office.json` — the default layout with a block `{ "id": "office", "size": { "px": 250 }, "min": 170, "max": 520, "content": { "mod": "office" } }` above the terminal, and the `ctrl-shift-i` key. `layouts/office/preview.png` is its preview.
- `mods/office/` — the mod. The layout decides where it goes, so its `place` is `none`.
  - `main.js` — the scene and all behavior. It reads `hub.agents()` (status and activity), `hub.tabs()` (which agent's terminal is focused), and listens to `update`, `tabs` and `visible`. It runs `agent.terminal`. Timers: `hub.every` for speech bubbles and a once-a-second refresh, the cat's 9-second wander, `hub.after` for walk ends and the party.
  - `scene.js` — keeps one element per piece of the scene and replaces it only when it changes, so CSS animations keep running. Stacking uses `z-index`; walkers keep their element and move with CSS `transition` on `left`/`top`.
  - `art.js`, `sprites.js` — where the sprites are, how big they are, how a desk's pieces fit together, who the cast is.
  - `decor.js` — windows, pictures, clock, whiteboard, incident sign, portrait, door, string lights, banners, alarm.
  - `dom.js` — small helpers to build elements with `hub.ui.h` and to start CSS loops.
  - `style.css` — the keyframes and the few styles that are not positions.
  - `assets/` — the sprites: PNG stills and animated WebP loops, each sprite pixel drawn 4×4. They are drawn with `image-rendering: pixelated`.

## Be careful

- It does not run programs, connect to the internet, or touch files outside its folder. It stores two small values (`incident`, `month`) with `hub.storage`.
- Every agent of every project gets a desk. With many agents the room is drawn small and may scroll sideways.
- If a mod named `office` already exists, it is added under another name and the layout is updated to point to it.

## Credits

Ported from [DustyPolk/herdr-office](https://github.com/DustyPolk/herdr-office) (MIT), a layout for Herdr. The pixel art (made with [PixelLab](https://pixellab.ai)) is copied unchanged; the drawing was rewritten from Herdr's GPUI kit to plain DOM and CSS. Left out from the original: sub-agents as animal interns, remote agents on a video call, and real weather in the windows (it needed the internet). See `LICENSE`.

## Done when

- `agent-hub ui check layouts/office.json` and `agent-hub ui check mods/office` report no problems, and after `agent-hub ui do layout.switch '{"name":"office"}'` the layout in `agent-hub ui status` is `office` with the `office` mod on and no errors.
- A working agent sits typing at a desk with moving code lines, and its nameplate shows "project · agent".
- An idle agent walks to the water cooler with a cup and a cycling speech bubble.
- An agent whose terminal rang waves at its desk with a red "!" screen.
- An agent that worked for a while and stopped jumps in confetti with "ding!" until you open its terminal.
- Adding an agent shows it walking in from the door; removing one shows it leaving with a box.
- Hovering a person shows a thought cloud; clicking them opens their terminal.
- `ctrl-shift-i` hides and shows the strip.
