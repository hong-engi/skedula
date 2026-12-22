# Repository Guidelines

## Project Structure & Module Organization

- `main.py` runs the original Pygame/PyQt5 desktop scheduler; `objects.py` defines plans and UI objects, and `db.py` handles SQLite persistence.
- `prototype/` contains the browser prototype: `today.html`, its CSS/JavaScript, calendar logic in `planning.js`, shared clock controls in `range-clock.*`, and `time-studies.html` for interaction comparisons.
- `qa/` contains Playwright configuration, dependencies, and browser regression tests in `today.spec.js`.
- `fonts/` and `images/` hold desktop assets. `docs/product-concept.md` records product direction; `docs/development-plan.md` tracks implementation and verification.

## Build, Test, and Development Commands

- Open `prototype/today.html` directly in Chrome to use the prototype; open `prototype/time-studies.html` to compare time-entry interactions. No build step or server is required.
- `cd qa && npm ci` installs the locked QA dependencies.
- `cd qa && npm test` runs browser regressions against the local HTML file. Node.js and installed Google Chrome are required; Playwright uses the `chrome` channel.
- `cd qa && npm test -- --headed` shows the browser during tests.
- For the desktop app, create a virtual environment, then run `python -m pip install -r requirements.txt PyQt5`, `mkdir -p plans`, and `python main.py` from the repository root. PyQt5 is imported but absent from `requirements.txt`; SQLite files live under `plans/`.

## Coding Style & Naming Conventions

Use four-space indentation and `snake_case` functions/variables in Python, with `PascalCase` classes. Browser JavaScript uses `camelCase`, single-quoted strings, and generally two-space block indentation. Match surrounding formatting and keep changes focused. Use descriptive, hyphenated asset filenames. No formatter or linter is configured. Preserve Korean UI labels and accessible names used by tests.

## Testing Guidelines

Add user-flow regressions to `qa/today.spec.js`; the configuration currently matches only that filename. Prefer role/label locators and verify saved state after reload. Cover relevant calendar boundaries, overlaps, and keyboard navigation. Use Playwright's clock for time-dependent behavior. Failure screenshots appear in `qa/test-results/`. No coverage threshold or Python test suite is configured.

## Commit & Pull Request Guidelines

Recent commits use imperative, sentence-case subjects, such as “Unify today, week and month in one calendar destination.” Follow this style and keep commits focused. PRs should describe the behavior changed, link relevant issues or planning notes, report validation commands/results, and include screenshots for visual changes. Update product or development notes when scope or verified behavior changes.
