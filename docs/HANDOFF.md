# Handoff: continuing Hatchling on another machine

Written 2026-12-04, from the Windows PC session.

## 1. Before you leave this machine

None of the work below reaches the other machine until it is committed and
pushed. Right now:

- **Branch:** `lesser-archipelago-fauna`. It is level with
  `origin/lesser-archipelago-fauna` (last pushed commit: `c36ea88 missing background`).
- **Not committed yet:** `js/entities.js`, `js/main.js`, `js/sprites.js`,
  `js/util.js` (about 615 lines added), plus the untracked files `CLAUDE.md`,
  `docs/learning-log.md` and this note.
- **Leftover `.bak` files:** `README.md.bak`, `js/entities.js.bak`,
  `js/main.js.bak`, `js/sprites.js.bak` and `js/touch.js.bak`.
  - They are dated Nov 20 to 22.
  - None of them matches any commit.
  - The game doesn't use them.
  - Plan: delete them (or keep them out of Git with `*.bak` in a
    `.gitignore`). Don't commit them.

## 2. What the uncommitted code contains

All of it is in the Lesser Archipelago (`World.eco === 'archi'`).

- **Iani rebalance:**
  - Player Iani: speed 160, `stamMax` 480, bite 95.
  - Wild Iani: flee speed 176, stamina 480, bite 95.
  - Wild Iani fear Marshosaurus (`fears: [['marsho', 320]]`) and only fight back when winded.
  - The lobby card text and the hatching banner were updated to match.
- **Procompsognathus:**
  - Packs on every island except Okiri.
  - In `isleQuarry`, they only go after Iani below growth 0.6.
- **Oldee Bob:**
  - The old procomp of Okiri, with a name tag and fade-in/out.
  - Eating him unlocks the `oldee` skin. It is checked by the `oldeeEaten` requirement in `SKIN_REQS` and drawn in `drawSkinSwatch`.
- **Hesperosaurus (`hespero`):**
  - Herds of mixed ages: 8 on Drevan and 4 on Kesh.
  - Uses `thinkHerdFighter`: the herd defends its members.
- **Marshosaurus (`marsho`), resident:**
  - One per island on Drevan and Kesh, using `thinkMarsho` and `tickMarsho`.
  - It hunts Iani of any age, and young Hesperosaurus when no grown one is within 200 px.
  - After a kill it goes into the `rest` state beside the carcass for about 20 s, healing, then eats (`scavenge`).
  - Then it is fed for 150 s.
  - It quits a fight below 35% HP.
- **Marshosaurus raids:**
  - `maintainMarshoRaids` and `startMarshoRaid`.
  - The first raid comes 150–300 s in, then every 240–420 s.
  - A raid is a duo, or a trio 25% of the time.
  - It targets the largest Hesperosaurus on Drevan (60%) or Kesh.
  - Raiders leave after the kill or after 300 s, and despawn once more than 1300 px from the player.
- **Art and voices:**
  - `DINO.marsho` and `DINO.hespero` in `sprites.js`.
  - Their `CLADE` entries are `megalosaur` and `stegosaur`.
  - `VOICE` entries in `util.js`.

### Known open items in that code

1. **`marshoCredit(e, attacker)`** in `js/entities.js` still has a
   `// TODO(human)` with placeholder logic: it credits only the marsho that
   lands the final hit.
   - In the one test run, kills by bleed-out or a stray procomp bite were not
     credited, so the marsho never lay down to rest.
   - Intended fix: also credit a nearby living marsho whose `target === e`
     (state chase/windup/lunge/recover, within about 200 px), or a raider
     whose raid target was `e`.
2. **Marshosaurus stats were raised after that run and are untested:** speed
   196, stamina 1000, bite 140, bleed 8/s for 8 s.
3. **Not verified yet:**
   - marsho actually catches and kills grown Iani;
   - the 20 s rest followed by eating;
   - raid outcomes (a duo can lose, a trio should win);
   - raiders despawning;
   - the rest-pose art.

## 3. Next request in the queue: stegosaur makeover (not started)

The kid's request: the stegosaurs have short, stubby necks.
- Lower the heads.
- Make the necks longer and thinner.
- Make the bodies more oval and more accurate, "like the Hatzegopteryx redraw".

It affects all five species that use `plates: true` in `js/sprites.js`:
`hespero`, `huayango`, `giganto`, `wuerho` and `adratik`. Today they all have
`neckLen` 10–11 and `neckAng` 0.2–0.26.

The settings that control this:
- **`L.neckLen`:** neck length.
- **`L.neckAng`:** neck angle. Positive points the neck up and negative points
  it down. See `sprites.js` around line 1613. Grazing blends it towards
  −0.6 (around line 2227).
- **`neckW`:** neck thickness multiplier (around line 2535). Sauropods use
  0.6–0.8.
- **`L.body`:** body [length, height].
- **The plates** are drawn around line 4659 (`plateMul`).

A first pass could be done by changing these numbers alone. A body shape that
is truly more oval may need a stegosaur-specific path in the draw code, as the
Hatzegopteryx redraw did.

## 4. The learning rules (read `CLAUDE.md`)

The main user is an 11-year-old, and `CLAUDE.md` says: **no quiz, no change**.
Teach and quiz before writing anything; give hands-on missions; talk in short,
simple sentences. If the user says they are the adult, normal rules apply.

Where the kid got to in this session (none of it is logged in
`docs/learning-log.md` yet):

- **Values with labels:**
  - Mission 1 (Ctrl+P, Ctrl+F to find `Hesperosaurus mjosi`, read `neckLen`) went well: he answered 10.
  - Question 2 (what `neckLen: 20` does) was right: A, longer neck.
  - Question 3 (which `neckAng` lowers the head: 0.4 / 0.2 / −0.3) was **never answered**. Ask it again before making the stegosaur change.
- **Opening the game:**
  - He landed on another site from the address bar, because no server was running on port 8642.
  - He then opened `index.html` by double-clicking it in File Explorer.
- **Unsaved changes:** he typed into `sprites.js` by accident. It was never saved to disk; undo with Ctrl+Z was explained.
- **Git commit as a checkpoint:** explained. The question (A/B/C) was not answered.
- **Learning log:** add a session entry for 2026-12-04 and mark *with help*
  for these skills:
  - quick-open with Ctrl+P;
  - find with Ctrl+F;
  - open the game in the browser (via `index.html`).

## 5. Practical notes

- **Running the game:** double-click `index.html`, or run
  `npx http-server -p 8642` in the project folder and open
  `http://localhost:8642`.
- **Old tools on the Windows PC:**
  - Git there is 2.7.1, so it doesn't have `git branch --show-current`.
  - Its Node was too old for `node --check`.
- **Test scripts:** the headless test scripts used to check the AI lived in a
  temp folder on the Windows PC and are gone.
  - They loaded `index.html` in headless Edge.
  - Each one ran `redeemCode("EVAX")` (unlocks everything), then
    `startGame(...)`, then stepped the sim with `window.step(...)` and logged
    the results.
  - Run one browser test at a time; two in parallel interfere.
