# Harbor

![A dark screen with a blue tint](preview.svg)

A calm dark theme with a blue tint. It changes the colors of both the app and the terminal.

## What you see

- A deep navy background with a teal accent. The terminal's 16 colors are tuned to match.
- Brightness is "dark". Even if your system is in light mode, choosing this theme makes the app dark.

## How it behaves

- In Customize › Themes, click "Use" on "Harbor" and it changes right away. Open terminals change too.
- Choose "Auto" to go back to the app's default look.

## What's inside

- `themes/harbor.json` — 34 colors and the terminal colors

## Be careful

- It is a single file with no code.
- The theme's terminal colors take priority over the colors you used in your terminal (your Ghostty config).

## How to check it worked

- `agent-hub ui check themes/harbor.json` reports no problems.
- After `agent-hub ui do theme.set '{"name":"harbor"}'`, the theme in `agent-hub ui status` is `harbor`.
