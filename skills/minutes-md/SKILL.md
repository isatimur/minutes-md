---
name: minutes-md
description: Turn rough meeting notes into formal, print-ready minutes with numbered items, motions and votes, a decisions register, an action table and a chair and secretary signature block, as one HTML file the user prints or saves as PDF. Checks for actions without an owner or date and for votes that exceed the people present, and exports the actions as CSV or Markdown. Use when the user wants meeting minutes, committee or board minutes, AGM minutes, a decisions log, or an action list from a meeting.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/minutes-md/
  repository: https://github.com/isatimur/minutes-md
---

# minutes-md

Turn the user's rough notes into formal minutes. The output is one HTML file. The user opens it and prints it, or saves it as PDF. The same file also gives the action list as CSV or Markdown.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/minutes-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/minutes-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/minutes-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/minutes-md.mjs`.

## Rules

- **Never invent facts.** Use only the names, dates, times, motions, vote counts and decisions the user gives. If a vote count, an owner or a due date is missing, ask. Do not guess.
- **Keep the user's words.** Fix spelling and make sentences tidy. Do not add claims, praise or quotes.
- **Record what happened.** A decision is something the meeting agreed. An action has one owner and one due date. A motion needs a mover; a seconder if the user gives one.
- **Keep the user's files.** Do not overwrite or delete their notes.
- Write the minutes in the user's language. Set `lang` so Arabic, Hebrew, Persian and Urdu read right to left.
- Minutes can be sensitive. Do not send them anywhere. The engine runs on the user's machine.

## Workflow

### 1. Collect the details

Read the user's notes. Then ask, in one message, for what you still need: the meeting name and date, who came and who sent apologies, who chaired and who took the minutes, the vote counts for each motion, and the owner and due date for each action. Ask for the quorum only if the group has a rule.

If the user says "no questions", take the defaults: theme `club`, paper `a4`, status `draft`. Leave out what you do not know and say what is missing.

### 2. Write the minutes file

Write `minutes.md` next to the user's notes, as YAML between `---` lines. Every field is in [references/schema.md](references/schema.md).

```yaml
---
meeting: Committee meeting
organisation: Fernhill Residents' Association
date: 2026-11-18
start: "19:30"
chair: Margaret Okafor
secretary: Daniel Whitcombe
attendees:
  - {name: Margaret Okafor, role: Chair}
  - Daniel Whitcombe
  - Priya Raman
items:
  - title: Treasurer's report
    discussion: |
      Priya reported the bank balance.
    motions:
      - motion: That the association spends up to £350 on hired lights.
        mover: Priya Raman
        seconder: Daniel Whitcombe
        for: 3
        against: 0
        abstain: 0
    actions:
      - task: Book the lights
        owner: Priya Raman
        due: 2026-11-30
---
```

Quote times (`"19:30"`) and any text that holds a colon. A blank line in `discussion` starts a paragraph; lines that start with `- ` form a list.

### 3. Validate and close the gaps

```bash
node "ENGINE" validate minutes.md
```

Fix every error. Then read the warnings. They are the secretary's checklist: an action with no owner or no date, a motion with no seconder, a quorum not met, a due date before the meeting. Ask the user to fill each gap. Do not make up an answer. If the user cannot fill a gap, leave it: the page prints "Owner needed" or "Date needed" so the gap stays visible.

`validate --strict` fails on warnings too. Use it when the user wants minutes with no gaps.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render the first page in every theme side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview minutes.md --out minutes-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render minutes.md --theme club --paper a4 --out minutes.html
```

Open `minutes.html`. To print: margins "Default" (the page sets its own), "Background graphics" on, scale 100%. The minutes run over as many pages as they need, with a page number in the foot.

`node "ENGINE" pdf minutes.html --out minutes.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

### 6. Give the action list

```bash
node "ENGINE" actions minutes.md --format csv --out actions.csv
node "ENGINE" actions minutes.md --format markdown
node "ENGINE" actions minutes.md --missing
```

`--missing` lists only the actions that still lack an owner or a date. Use it to chase people.

## Report back

Tell the user the output paths, the theme and paper, the number of decisions and actions, and every warning that is still open. Keep it short.

## Troubleshooting

- **A YAML error names a line.** Fix that line. Common causes: a time without quotes, a colon inside text, a tab for indentation.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **The page number is missing.** Older browsers do not print page numbers from CSS. Use a current Chrome, Edge or the `pdf` command.
- **A table row splits across pages.** The page keeps rows and signature lines whole where it can. Print at scale 100% and margins "Default".

## Related skills

When the job grows past minutes-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/minutes-md.

- `agenda-md`, when the next meeting needs an agenda: `/plugin install agenda-md@artifacts`
- `ballot-md`, when a motion needs printed ballot papers: `/plugin install ballot-md@artifacts`
- `checklist-md`, when the action items become a checklist: `/plugin install checklist-md@artifacts`
