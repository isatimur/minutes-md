# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-04

First release.

### Added

- Agent skill `minutes-md` for Claude Code, Cursor, Codex and other agents. The skill collects rough notes, writes a YAML file, validates it, asks for each gap, shows theme previews and renders the minutes.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `actions`, `pdf` and `themes`.
- Input as YAML, Markdown with YAML front matter, or JSON. A small built-in YAML reader reports errors by line number.
- Formal minutes: numbered items, motions with mover, seconder and vote counts, a decisions register, an action table, next meeting, and a chair and secretary signature block.
- `validate` flags actions without an owner or a date, motions without a seconder, a quorum not met, and errors on votes above the people present or a result that contradicts the count. `--strict` fails on warnings.
- `actions` exports the action list as CSV, Markdown or JSON, with `--missing` to list only the open gaps. Spreadsheet formulas in cells become plain text.
- Five themes: `parish`, `startup`, `residents`, `register` and `club`.
- Print-ready HTML for A4 and US Letter, with the page number in the foot.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. Printed words in English, Arabic, Portuguese, Spanish, French and German, and a `labels` map to change any of them. All user text is escaped.
- Six fictional examples, including one in Arabic and one with gaps on purpose.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/minutes-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/minutes-md/releases/tag/v0.1.0
