# minutes-md

[![CI](https://github.com/isatimur/minutes-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/minutes-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/minutes-md)](https://github.com/isatimur/minutes-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0b211b)](https://isatimur.github.io/minutes-md/)

Turn rough meeting notes into clean, signed-off minutes.

![Page one of the example minutes in the residents theme: a green banner, number badges and soft rounded type](site/shots/residents.jpg)

minutes-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/minutes-md/

## What it does

- Reads one small file: YAML, Markdown with YAML front matter, or JSON. It holds the meeting, the people present, the items, the motions with their votes, the decisions and the actions.
- Writes formal minutes as one print-ready HTML page (A4 or US Letter): numbered items, a decisions register, an action table, the next meeting and a signature block for the chair and the secretary.
- Checks the gaps: an action with no owner or date, a motion with no seconder, a quorum not met. It stops on votes above the people present.
- Exports the action list as CSV, Markdown or JSON.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/minutes-md
/plugin install minutes-md@minutes-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/minutes-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/minutes-md render minutes.md --out minutes.html
```

## Ask your agent

> Make minutes of tonight's committee meeting from these notes. Use the warm theme.

The skill will:

1. Ask for what is missing: vote counts, an owner and a date for each action.
2. Write `minutes.md` next to your notes.
3. Validate it and ask you to close each gap.
4. Show your minutes in every theme, so you can pick one.
5. Render the page, and give you the action list as CSV.

The skill never invents names, votes, dates or decisions.

## Themes

| | | |
| --- | --- | --- |
| ![Parish theme](site/shots/parish.jpg) **parish**: formal register, Roman numerals | ![Startup theme](site/shots/startup.jpg) **startup**: crisp board memo, vote bars | ![Residents theme](site/shots/residents.jpg) **residents**: warm newsletter |
| ![Register theme](site/shots/register.jpg) **register**: numbered clauses, monospace | ![Club theme](site/shots/club.jpg) **club**: minute book, marginal headings | ![Arabic minutes in the parish theme](site/shots/rtl.jpg) **any script**: right to left |

More in [skills/minutes-md/references/themes.md](skills/minutes-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/minutes-md.mjs <command>`.

```text
minutes-md validate <minutes.md> [--strict]
minutes-md render   <minutes.md> [--theme parish|startup|residents|register|club] [--paper a4|letter] [--out minutes.html]
minutes-md preview  <minutes.md> [--themes a,b,c] [--out previews.html]
minutes-md actions  <minutes.md> [--format csv|markdown|json] [--missing] [--out actions.csv]
minutes-md pdf      <minutes.html> [--out minutes.pdf]    # only when Playwright is installed
minutes-md themes
```

The input format is in [skills/minutes-md/references/schema.md](skills/minutes-md/references/schema.md) and [schema/minutes-md.schema.json](schema/minutes-md.schema.json). The six examples in [examples/](examples/) are fictional, and one is in Arabic. `examples/rough-notes.md` has gaps on purpose, to show what `validate` flags.

## Develop

```bash
npm test             # engine, YAML, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints within its page range (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[agenda-md](https://github.com/isatimur/agenda-md) (meeting agendas, the sister of minutes-md), [presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
