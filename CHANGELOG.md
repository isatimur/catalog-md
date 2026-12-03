# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `catalog-md` for Claude Code, Cursor, Codex and other agents. The skill reads a product sheet, asks for missing terms, writes a catalog JSON, validates it, shows three theme previews and renders the pages.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Four formats from one sheet: a wholesale line sheet (with an order form), a retail lookbook, a price list and an order form.
- Products from CSV (comma, semicolon or tab, quoted cells) or an inline list. Common header spellings in English, Portuguese and Spanish work.
- Prices stored as integer minor units and printed with `Intl.NumberFormat`; wholesale, retail, both or no prices.
- Categories as sections, with a contents page and page numbers planned by the engine.
- Colour swatches from hex codes, size runs, MOQ, New and Bestseller marks.
- Local images embedded as data URIs; a typographic placeholder for products without one. No image is ever fetched or invented.
- A4 and US Letter, landscape and portrait.
- Five themes: `fjord`, `atelier`, `kraft`, `circuit` and `noir`.
- Fixed words in English, Portuguese, Spanish, French and German, plus `labels` for any other language. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Five fictional example brands with drawn product illustrations, one in Portuguese.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/catalog-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/catalog-md/releases/tag/v0.1.0
