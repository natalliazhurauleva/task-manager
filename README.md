# Task manager

A kanban board that only lets a task move where the workflow allows. Pick up a card and the columns it can go to light up, while the rest fade.

**[Open the demo](https://natalliazhurauleva.github.io/task-manager/)**

![The board with six columns drawn as stops on one line](docs/board.png)

## What it does

- Moves tasks by drag and drop, or with buttons that list only the allowed next steps
- Shows how long each task has been in its column
- Searches by text and filters by priority
- Undoes a delete
- Saves the board in the browser, and migrates boards saved by version 1
- Follows the system light or dark theme

## Workflow

```mermaid
flowchart LR
  todo[To do] --> progress[In progress]
  progress --> qa[In QA]
  progress --> blocked[Blocked]
  blocked --> todo
  qa --> done[Done]
  qa --> todo
  done --> deployed[Deployed]
```

The rules live in one map in [`workflow.ts`](src/features/tasks/workflow.ts). The reducer enforces them, and the card buttons and drop targets are built from the same map, so the UI and the state cannot disagree.

## Stack

React 19, TypeScript, Redux Toolkit, dnd-kit and Vite. Tests use Vitest, React Testing Library and Playwright with axe.

## Decisions

- **The reducer rejects illegal moves.** The UI already hides them, but the state should not depend on that.
- **Buttons are the keyboard path.** Drag and drop is a pointer shortcut. Every move is also a button, and focus follows the card to its new column.
- **Saved data is checked on load.** Malformed entries are dropped, so a bad value in local storage cannot break the board.
- **Plain CSS.** There are few components, and custom properties with `light-dark()` cover the theming.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev
```

| Command         | What it does                                |
| --------------- | ------------------------------------------- |
| `npm test`      | Unit and component tests                    |
| `npm run e2e`   | Browser tests against the production build  |
| `npm run lint`  | ESLint, including accessibility rules       |
| `npm run build` | Type check and production build into `dist` |

The first browser test run needs `npx playwright install chromium`.
