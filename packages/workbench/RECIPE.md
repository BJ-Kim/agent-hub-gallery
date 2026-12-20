# Workbench

![A layout with the agent board on the right](preview.svg)

A layout that keeps an agent board for every project on the right. When you run many projects at once, you can see at a glance who is working.

## What you see

- Left: the project list (width 220). Middle: project details as the first tab, with terminals opening as tabs next to it.
- Right: the "Agent board" pane (width 280). One line per agent for each project, with its name and status (idle · working · in use in terminal).
- When opened, the Files / Changes panel sits to the left of the board. The status bar is at the bottom.

## How it behaves

- Click a project name on the board to go to that project. Click an agent to open it.
- It updates as soon as an agent starts or finishes work.
- Drag the edges of the project list and the board to change their width.

## What's inside

- `layouts/workbench.json` — the layout
- `mods/agents-board/` — the board on the right. The layout decides where it goes, so its `place` is `none`.

## Be careful

- It does not run programs, connect to the internet, or use files outside its folder.
- If a mod named `agents-board` already exists, it is added under another name and the layout is updated to point to that name.

## How to check it worked

- `agent-hub ui check layouts/workbench.json` and `agent-hub ui check mods/agents-board` report no problems.
- After `agent-hub ui do layout.switch '{"name":"workbench"}'`, the layout in `agent-hub ui status` is `workbench`.
