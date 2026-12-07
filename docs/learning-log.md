# Learning Log

Claude reads this file at the start of every conversation and adds an entry
after every learning session (see [CLAUDE.md](../CLAUDE.md)).

**Current level:** 1, foundations

## Can do on his own

Mark each skill: `-` not yet, `with help` (did it with step-by-step
instructions), or `on his own` (did it from just the goal).

| Skill | Status |
|-------|--------|
| Find the `hatchling` folder in File Explorer | - |
| Turn on file extensions and say what `.js` / `.html` / `.md` mean | - |
| Read a file path and say which folder a file is in | - |
| Create, rename, move, and delete a file or folder | - |
| Use copy / paste / undo / save shortcuts | - |
| Open a file in VS Code from the Explorer sidebar | - |
| Quick-open a file with Ctrl+P | with help |
| Find text in one file with Ctrl+F | with help |
| Search the whole project with Ctrl+Shift+F | - |
| Go to a line number with Ctrl+G | - |
| Spot an unsaved file and save it | - |
| Open the VS Code terminal and run a simple command | - |
| See which files changed in Source Control | - |
| Open the game in the browser at `http://localhost:8642` | with help (via double-clicking `index.html`; localhost not yet) |
| Refresh / hard-refresh the page | - |
| Take a URL apart (protocol, domain, path) | - |
| Open developer tools (F12) and find an error in the Console | - |
| Search the web with good keywords | - |
| Tell a trustworthy site from a sketchy one; spot fake download buttons | - |
| Use tabs, back/forward, and bookmarks | - |

## Concepts so far

| Concept | First taught | How confident | Review again? |
|---------|--------------|---------------|---------------|
| Variables: values with labels (`neckLen: 10`) | 2026-12-04 | good: 2 of 2 right | yes: the `neckAng` question was never answered |
| `if`: a condition, AND (`&&`), NOT (`!`) | 2026-12-05 | 1 of 1 right, but the lesson was cut short | yes: do the full lesson and mission 1 |

## Sessions

<!--
Entry template:

### YYYY-MM-DD: <what changed in the game>
- **Concept:** ...
- **Quiz:** what was easy, what was hard
- **Review next time:** ...
-->

### 2026-12-04: no game change (stegosaur makeover planned)
- **Concept:** variables, values with labels (`neckLen`, `neckAng`).
- **Quiz:** Mission 1 went well: Ctrl+P, then Ctrl+F to find `Hesperosaurus mjosi`, then reading `neckLen` (answer: 10). Question 2, what `neckLen: 20` does, was right (A, a longer neck). Question 3 was never answered: which `neckAng` lowers the head, 0.4, 0.2 or −0.3?
- **Also:** opening the game. The address bar landed on another site because no server was running on port 8642. Double-clicking `index.html` in File Explorer worked. He typed into `sprites.js` by accident; it was never saved, and undo (Ctrl+Z) was explained. Git commits as checkpoints were explained, but the A/B/C question wasn't answered.
- **Review next time:** ask Question 3 before making the stegosaur change; the Git-commit question; localhost and ports.

### 2026-12-05: wild dinos now heal
- **Change:** every wild animal slowly heals (0.4% of its max HP a second) while it isn't bleeding and nothing has bitten it for a few seconds. Oldee Bob keeps his own healing and the Yunmenglong boss doesn't heal. Before this, a Marshosaurus mauled by a herd stayed hurt forever.
- **Concept:** `if` statements: a condition, `&&` (AND), `!` (NOT), shown with the Marshosaurus's healing line.
- **Quiz:** asked to work without lessons ("I may come back to it another time"), so it was cut to one question. A bleeding Hesperosaurus: does it heal? Answered B (no): right. Mission 1 (find `MARSHO_HEAL` with Ctrl+P and Ctrl+F) was not done.
- **Review next time:** the full `if` lesson, and mission 1 with only a hint, no step-by-step instructions.
- **Still open (2026-12-07):** the wrap-up mission "find `NPC_HEAL` in `entities.js` and say its number" (hint only: the same two shortcuts as last time). Also the commit vs push question (A only a commit / B a commit, then a push / C just Ctrl+S). It was asked, but he had already moved to the other computer, so his dad made the commit instead.
