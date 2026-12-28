# Change Log

All notable changes to this project will be documented in this file. This project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Configurable search bar position** (closes #191) — Move the global search input to any corner of the table: Top
  Left, Top Right, Bottom Left, or Bottom Right. Default remains Top Right.
- **Configurable text alignment for string columns** (closes #282) — A new panel-level **Right Align Text** toggle and a
  per-column **Cell Alignment** selector (Left / Center / Right) give full control over text alignment for all column
  types.
- **Clickthrough URLs now resolve Grafana dashboard variables** — Variables like `$host`, `${var}`, and `[[var]]` are
  substituted in clickthrough URLs, matching the behavior of built-in data links. Plugin macros (`$__cell`, `$__from`,
  etc.) are applied first.
- **Minimum Grafana version is now 12.4.0** — Required for Grafana 13 / React 19 compatibility.
- **Plugin loads significantly faster** — Bundle size reduced from 1.13 MB to 445 KB (60% smaller).

### Bug Fixes

- **Clickthrough macros only replaced the first occurrence** (closes #324) — `$__cell_N`, `$__cell`, `$__from`, `$__to`,
  `$__keepTime`, and `$__pattern_N` now replace every occurrence in a URL template, not just the first. A URL like
  `?from=$__from&label=$__from` now expands both references correctly.
- **Column filters misaligned columns and typing didn't filter** (closes #278) — Enabling "Filter by Column" no longer
  shifts column content, and typing in a filter input now actually filters rows. Filtering matches the displayed
  (formatted) value, not the raw number.
- **Setting 0 decimal places was ignored** — A column style configured with 0 decimal places now correctly shows
  integers instead of falling back to the field default.
- **Panel crashed with split-by-pattern on null cell values** — Fixed a crash when a cell contained a null value and a
  split-by-pattern clickthrough was configured.
- **Time columns showed wrong time in non-UTC timezones** — Timestamps are now correctly converted from UTC to the
  target timezone. Previously, UTC digits were displayed with the target zone's offset applied to the label only,
  producing incorrect times.
- **Clickthrough URLs lost the port number and rejected relative paths** (closes #276) — URLs like
  `http://host:8080/path` now preserve the port. Relative paths like `/d/uid/slug?var=x` and non-HTTP schemes are also
  handled correctly.
- **First paint briefly showed unformatted data** — The table is now hidden until DataTables has fully initialized,
  preventing a flash of raw, unstyled content.
- **Threshold color was silently lost after editing thresholds** — Editing a threshold no longer drops the color mode
  setting, restoring threshold cell coloring after any threshold change.
- **Column open/close state shifted after reordering or removing column styles** — Expanded column style editors now
  stay expanded for the correct column after a reorder or delete operation.
- **Hidden column style had no effect** — Configuring a column style with `activeStyle: hidden` now correctly
  removes the column from the rendered table. The `visible: false` flag was being set internally but never
  propagated to the DataTables column definition.

### Changed

- **Replaced the flaky cellColors timing benchmark with a deterministic equivalence test** — the "single scan
  faster than two separate scans" assertion compared two single-sample timings and inverted on shared CI
  runners under coverage instrumentation. `GetColorAndIndexForValue` is now verified against the separate
  color/index scans across the whole value range (defined and empty threshold lists), and the speed
  comparison moved to an informational `pnpm bench` script (`scripts/bench/*.bench.ts`, excluded from the
  jest run, never asserts).

### Dependencies

- **Updated `.nvmrc` to Node 26** — Local development now targets Node 26 (engines remain `>=24`).
- **Safe patch/minor dependency updates** — Bumped within existing majors only: `jszip` 3.10.2, `uuid` 14.0.3,
  `tslib` 2.9.1, `pdfmake` 0.3.16, `webpack` 5.114.4, `@swc/core` 1.16.32, `@swc/helpers` 0.5.24, `semver` 7.8.6,
  `eslint` 9.39.5, `@typescript-eslint/*` 8.77.0, `@playwright/test` 1.66.1, `markdownlint-cli2` 0.25.0,
  `@grafana/plugin-meta-extractor` 0.14.1, and type packages `@types/node` 26.6.12, `@types/lodash` 4.17.28,
  `@types/react` 18.3.33, `@types/pdfmake` 0.3.6. Major-version upgrades (Grafana 13, DataTables 3, React 19,
  ESLint 10, Prettier 3, TypeScript 7) are intentionally left for separate work.
- **Testing and tooling upgrades aligned with briangann-gauge-panel** — `@testing-library/react` 16.3.3,
  `@testing-library/jest-dom` 8.0.0, explicit `@testing-library/dom` 10.4.2, `typescript` 5.9.3,
  `@grafana/eslint-config` ^10.0.3, and `eslint-config-prettier` ^10.2.0.
- **Lint tooling majors** — `@stylistic/eslint-plugin` 6.1.1 and `eslint-plugin-jsdoc` 62.9.0, verified against the
  shared scaffold eslint base config with no rule changes required.
- **Grafana 13 / React 19 migration** — `@grafana/data`, `@grafana/i18n`, `@grafana/runtime`, `@grafana/schema`,
  `@grafana/ui`, and `@grafana/e2e-selectors` updated to 13.4.1; `react`/`react-dom` to 19.3.1 with
  `@types/react` 19.3.4 and `@types/react-dom` 19.3.0; `@grafana/plugin-e2e` 4.2.0 and `@grafana/sign-plugin` 4.0.0.
  `grafanaDependency` remains `>=12.4.0`: the bundle was verified API-compatible against `@grafana/*@12.4.2` with
  levitate. Adjusted the jest transformer-registry seed to Grafana 13's lazy `transformation()` factory contract,
  replaced deprecated `FormEvent` types with `ChangeEvent` in the column editors, and aligned CI Node with `.nvmrc`
  (24 → 26).
- **GitHub Actions updated and re-verified** — Bumped every SHA-pinned action to its latest release: checkout v7.0.1,
  setup-node v7.2.0, cache v6.1.0, upload/download-artifact v7.0.2/v8.0.2, setup-go v7.1.0, pnpm/action-setup v6.1.1,
  actionlint v2.3.0, zizmor-action v0.9.2, vitest-coverage-report v2.13.2, and the Grafana plugin actions
  (build-plugin v3.0.0, e2e-version v4.0.1, create-plugin-update v3.0.0, bundle-size v1.1.3, is-compatible v1.1.1,
  wait-for-grafana v1.0.5, upload-report-artifacts v1.0.3). Verified every pin resolves to its claimed tag via
  `git ls-remote`; the release workflow now validates the signed package (build-plugin `archive` output) and pins
  `grafana/plugin-validator-cli:v0.57.9` instead of floating `:latest`; the e2e matrix passes an explicit
  `grafana-dependency` input; and the remaining workflows use `node-version-file: .nvmrc` instead of hard-coded
  Node 24.

## [2.0.2] - 2025-05-29

### Fixed

- Fixes playwright tests

## [2.0.1] - 2025-05-29

### Fixed

- Fixes loss of styles when sorting by column interactively
- Fixes crashing bug on bad data input

### Removed

- Removed empty `src/README.md`

## [2.0.0] - 2025-05-20

Ported to React, not published.

## [1.0.4] - 2023-09-11

### Changed

- Updates for compatibility with v10.x
- Packages updated

### Fixed

- Signature Fixed
- Minor bug fix

> NOTE: this plugin will be migrated to React soon!

## [1.0.3] - 2020-12-05

### Added

- Added mark plugin to highlight matching text in search results (from PR #98)
- Align Number to right option (default is on)

### Changed

- Plugin is now signed

### Fixed

- Crash when regex formatter is empty (Issue #124)

## [1.0.2] - 2020-06-26

### Added

- Column filtering option
- Template variables inside links can now reference other cell content of same row number (Issue #87)

### Fixed

- Sorting is working correctly now (Issue #104)
- Row/Column coloring working again (Issue #100)
- Formatting working (general appearance problems) (Issue #105)
- Now loads with older versions of Grafana (Issue #97)

## [1.0.1] - 2020-05-02

### Changed

- Pulled in `file_export` from older version of Grafana for compatibility
- Added `file-saver` dependency required by `file_export`
- v7 no longer supplies `isUTC` setting from dashboard; test and default to false

## [1.0.0] - 2020-04-21

### Added

- Option to use orthogonal data option to sort by value and not formatted value
  - <https://datatables.net/manual/data/orthogonal-data>
- Time macros `$__from`, `$__to`, `$__keepFrom` will be replaced in clickable urls

### Changed

- Updated to use new `@grafana/toolkit` build process
- Packages updated

### Fixed

- Column index sorting was wrong when row numbers set true
- Light theme search area now more visible

### Removed

- `moment` package

## [0.0.9] - 2019-09-07

### Fixed

- `stringToJsRegex` reference error

## [0.0.8] - 2019-09-07

### Changed

- Updated packages

## [0.0.7] - 2019-07-26

### Added

- CircleCI added to publishing

### Changed

- Conversion to typescript
- Updated all packages

> New features/bugfixes by contributor jmp0x00, thanks!!

## [0.0.6]

### Fixed

- Compatibility for v5

## [0.0.5]

### Fixed

- SystemJS path changes for Grafana > 4.6

## [0.0.4]

### Added

- Autoscroll horizontally if number of columns is wider than the rendered panel (Issue #6)

## [0.0.3]

### Added

- Export options for Clipboard/CSV/PDF/Excel/Print

### Fixed

- Saving State should now work — wrong option was in the datatable constructor
- Columns from datasources other than JSON can now be aliased
- No data now clears table (Issue #5)

## [0.0.2]

### Added

- Option for a cell or row to link to another page
- Clickable links inside table
- Multi-column sorting — sort by any number of columns ascending/descending
- Column Aliasing — modify the name of a column as sent by the datasource
- Column width hints — suggest a width for a named column

### Fixed

- Missing CSS files
- CSS files now load when Grafana has a subpath

## [0.0.1]

- First release
