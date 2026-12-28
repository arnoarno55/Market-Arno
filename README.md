# Market Cycles

Replay a 20% decline or inspect a revised economic release as of a chosen date. The intended reader can compare the first reading with the estimate known by the selected day, then rewind without seeing future revisions.

- [English](https://arnaudjoakim.com/market/?lang=en) · [Français](https://arnaudjoakim.com/market/?lang=fr)
- The public and indexable page is [Market Cycles](https://arnaudjoakim.com/market/). English is the first-visit default. Explicit language links take precedence over a saved choice. A language change retains the date, indicator, period, loaded data and filters. Existing `#fr` and `#en` links work.
- The production file mapping supports one HTML document. An independent French folder, reciprocal language annotations and a second sitemap URL require a coordinated host and sitemap release. The language selector uses the existing canonical page.
- The interface uses Pilot Light assets from `/brand/`. Use the original header artwork in both colour schemes, and keep the bilingual footer and privacy control.

## Replays

**Reset example** restores synthetic closing prices and earnings. A fall from 105 to 84.01 stays above the 20% threshold. At 84 the decline qualifies. A return to 105 clears it.

**US jobs & Fed · 2024** starts on September 18. July US nonfarm payroll growth is the seasonally adjusted monthly change in jobs. The example market price remains at 100 throughout, so these data cannot measure a market reaction. Advance or rewind across the official releases.

| July 2024 payroll publication | Jobs | Change from prior estimate |
| --- | ---: | ---: |
| [BLS · August 2](https://www.bls.gov/news.release/archives/empsit_08022024.htm) | +114,000 | First estimate |
| [BLS · September 6](https://www.bls.gov/news.release/archives/empsit_09062024.htm) | +89,000 | −25,000 |
| [BLS · October 4](https://www.bls.gov/news.release/archives/empsit_10042024.htm) | +144,000 | +55,000 |

The Federal Reserve indicator uses the **announced** upper limit of the target range. [July 31](https://www.federalreserve.gov/newsevents/pressreleases/monetary20240731a.htm) and [September 18](https://www.federalreserve.gov/newsevents/pressreleases/monetary20240918a.htm) are separate decisions. Each has its own period. Release links display Eastern time. The replay has end-of-day precision only. It cannot establish which values were available before an intraday decision or prove a trading signal.

## Local files

Replay JSON accepts a `label`, ascending `closes` with unique dates and positive values, and `indicators` with unique IDs, labels, units, sources and observations. Use ISO dates. All vintages for a period share its `period` and carry their own `released` and `value`. The chart includes every release through the selected day. The detail panel defaults to the period of the latest publication. Choose another known period to inspect earlier estimates. Same-day rows for a period keep file order. Percentage differences use percentage points. Daily replay stops at the final close.

The separate cycle import accepts version 1 output from `export_dataset.py`. Local files and their text stay in memory. Labels supplied by the reader retain their original language. Imported URLs never become clickable. Invalid files preserve the previous view and produce a localized error. Use the private import controls only for trusted local data. Keep datasets and workbooks out of Git.

## Measurement

On production, the existing GTM loader requests one container on an eligible navigation. Consent settings, opt-out and Global Privacy Control apply. Preview hosts do not load it. Actions use a fixed code in both languages. No selected value, period, file name, source URL, release contents, query string or fragment is sent by the app. A requested navigation can be counted before the destination loads.

| Trigger | Event and fixed action, once per deliberate activation |
| --- | --- |
| Confirm recent same-tab selection | `app_select` · `card_click` |
| Language, tools or logo | `app_action` · `language_change`, `all_tools`, `return_home` |
| Examples | `app_action` · `demo_reset`, `jobs_replay` |
| Date, step, indicator or period | `app_action` · `replay_change`, `replay_step`, `indicator_change`, `period_change` |
| Format or official link | `app_action` · `format_toggle`, `release_source` |
| Filter, comparison, cycle details | `app_action` · `index_change`, `turn_filter`, `comparison_change`, `turn_open` |
| Related app | `app_action` · `open_turn_watch`, `open_observatory` |
| Footer links | `portfolio_action` · `footer_home`, `footer_tools`, `footer_profile`, `footer_linkedin`, `footer_contact`, `footer_top` |
| Privacy, imports, import errors, automatic rendering | Excluded to protect local inputs and privacy choices, and avoid duplicate actions |

## Checks and recovery

Run `node --test tests/replay.test.cjs` and `python3 -I deploy.py check` with Node, Python 3.10+, Google Chrome and access to the public brand assets. Verify both languages on a narrow phone and desktop with keyboard, dark mode, 200% zoom and analytics intercepted. Check both examples, source visibility, file failures, language switching and reloading. Verify that the September 5 view shows 114,000 and cannot expose the September or October releases. Check ordinary and fresh HTTPS responses, the homepage card, language links, GTM privacy controls and processed reports separately.

The GitHub Actions workflow **Publish to InMotion** runs on relevant pushes to main. Only `site/index.html`, `site/app.js` and `site/style.css` are deployed. Keep the existing allowlist and deployment checks. Investigate any live content conflict before a retry.

### Mixed cache recovery

The current HTML requests both assets with the same version key. Change both keys together on future releases. Older HTML can still request the bare assets. Keep the JavaScript scope isolated and detect the old layout before binding replay controls. Its inline replay already owns those controls. The common script must still handle cycle imports. Restrict custom select positioning to the dedicated wrapper.

Test the old HTML from `2ed0ab2e61` with the new script and each stylesheet, as well as both current language links. Import a replay and a cycle file, change language, reset, and verify the indicator selector stays inside its label. When cache states disagree, check both the original links and normal release paths, then refresh only the affected entries through the approved host controls. Never restore the unversioned script and stylesheet in isolation. The previous full revision `9f043218fa` works with its matching HTML, but its bare assets can conflict with the older inline replay. For a full rollback, prefer the known-compatible baseline below and recheck previous versioned HTML before resuming traffic.

The last verified version before the revision feature is `2ed0ab2e6173c69c44082a638207da6061fb04f0`. Rehearse recovery on a fresh branch from current main. Compare changes since the release and preserve intervening edits. If the three site files are still the exact revision to reverse, restore them with `git restore --source=2ed0ab2e6173c69c44082a638207da6061fb04f0 -- site/index.html site/app.js site/style.css`. Otherwise revert only the affected code and retest. Restore matching tests and documentation as needed. Run the prior layout check, verify the January 5 threshold and reset in English and French, and compare each restored file against its expected bytes. Commit the rollback and use the normal release workflow. Recheck both live languages and all three files after release.


## 2026-12-27 · French routes and reflow

English /market/ and French /fr/market/ use reciprocal alternates and self-canonicals. The app workflow ships the English entry and shared assets. Upload fr/index.html to /fr/market/ separately with the reviewed sitemap change. Check direct loads, keyboard switching with preserved progress and 200% zoom. Roll back by reverting this change, restoring the earlier sitemap entries and removing only the new French entry after checking for later edits. Verify the prior English app, ?lang=fr and replay controls.

## 2026-12-27 · Bilingual URLs

English pages use the original root paths. French equivalents use /fr/ with self-canonical URLs and reciprocal language links. Keep both versions in sync. The registered release file list is unchanged. Routing and separately hosted translations are maintained at domain level.

For recovery, compare against d5c8f51208a44b874d3bd77af0732e11b5190273 before reverting the migration commit. Coordinate the domain routing and sitemap rollback with the page restoration. Keep the new destinations available for cached redirects. Verify both direct loads, language switches, local links, metadata and the main interaction over HTTPS.

## Public feature pages · 2026-12-28

Linked the task pages from both app entry pages.

- [/market/stock-market-history/](https://arnaudjoakim.com/market/stock-market-history/)
- [/fr/market/historique-cycles-boursiers/](https://arnaudjoakim.com/fr/market/historique-cycles-boursiers/)
- [/market/compare-stock-indices/](https://arnaudjoakim.com/market/compare-stock-indices/)
- [/fr/market/comparaison-indices-boursiers/](https://arnaudjoakim.com/fr/market/comparaison-indices-boursiers/)
- [/market/market-signal-backtesting/](https://arnaudjoakim.com/market/market-signal-backtesting/)
- [/fr/market/test-signaux-boursiers/](https://arnaudjoakim.com/fr/market/test-signaux-boursiers/)

The feature-pages folder mirrors the site root. Release only these static files through the separate site procedure before publishing the entry links. The existing app workflow keeps its fixed payload. Verify the French entry separately. Test the direct feature, language switch, reload, Back and Forward, analytics opt-out and both sitemap links. Historical results use the dated public snapshots from Market Turn Watch and Market Observatory. Refresh the date and aggregates together. Never commit visitor exports.

Recovery from fb7c2a2. Revert the feature commit on a clean branch and run the same release checks. Restore the previous navigation and sitemap before retiring any new pages. Restore only affected files from the verified backup. Check the original English and French entry points, then repeat the primary action and compare live files to the previous revision.
