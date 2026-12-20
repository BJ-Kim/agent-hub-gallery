# Pomodoro

![A timer on the right of the status bar](preview.svg)

Puts a 25-minute timer on the right of the status bar. Click it to start; when it ends, it moves on to a 5-minute break.

## What you see

- A small lamp and the time left (`25:00`) on the right of the status bar.
- The lamp is red while you work and green during the break.

## How it behaves

- Click to start counting 25 minutes. Click again to stop and reset.
- After 25 minutes, a notification appears and a 5-minute break starts. It stops when the break ends.
- It saves the end time, so it keeps counting even after you restart the app.
- You can also start and stop it with "Start / stop Pomodoro" in the command palette (⌘⇧P).

## What's inside

- `mods/pomodoro/` — the timer (`mod.json`, `main.js`, `style.css`)

## Be careful

- It does not run programs, connect to the internet, or use files outside its folder.
- It keeps its values only in `hub.storage` (`data/pomodoro.json`).

## How to check it worked

- `agent-hub ui check mods/pomodoro` reports no problems.
- `agent-hub ui status` shows `pomodoro` as on.
- `agent-hub ui do pomodoro.toggle` returns `{"running": true}`.
