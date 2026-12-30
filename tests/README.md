# Tests

Frontend test suite for Wattle, covering the React/TypeScript layer in `src/`. See the [README](../README.md) for the project and [DEVELOPERS.md](../DEVELOPERS.md) for the developer guide.

Tests run with Vitest in a jsdom environment and are configured by `vitest.config.ts` at the repository root.

## What the tests cover

The suite focuses on application behavior, business logic, and regressions that could otherwise go unnoticed.

- **Data correctness** — date calculations, calendar boundaries, entry and Spark content conversions, palette fallbacks, and data transformations.
- **State management** — Redux state transitions, settings persistence invariants, entry state, pagination, attachment state, and independent UI state.
- **Native integrations** — Tauri command wrappers, argument validation, filesystem and dialog interactions, cancellation, and failure handling.
- **UI behavior** — rendering and user interactions across pages, dialogs, the entry editor, attachments, letters, Sparks, the AI panel, settings, and onboarding.
- **Async workflows** — autosave, loading states, request failures, cancellation, and asynchronous state transitions.
- **Regression protection** — backup and restore file restrictions, search snippets never rendering HTML, preservation of user content after failed operations, and other application invariants.

## Running the tests

```bash
# Run the full suite once
pnpm test

# Watch mode while developing
pnpm test -- --watch

# Run a single test file
pnpm test tests/settings.test.ts

# Run a specific test by name
pnpm test -t "test name"
```

`pnpm run dev` starts the Tauri application for manual development; it does not run the test suite.

The CI pipeline runs the Vitest suite and `cargo test` for the Rust side.

## Folder layout

Tests are organized by feature and responsibility:

| Folder         | Covers                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------ |
| `ai/`          | AI error mapping, AI panel behavior, and model catalog UI.                                 |
| `attachments/` | Attachment state, loading, adding, removal, and editor rendering.                          |
| `calendar/`    | Date calculations, calendar grid and keyboard navigation, and the date picker.             |
| `data/`        | Backup, restore, and export flows.                                                         |
| `editor/`      | Entry editor rendering, formatting controls, read-only behavior, and accessible roles.     |
| `entries/`     | Entry state, autosave, content validation, search, timeline, entry pages, and On This Day. |
| `letters/`     | Letter lifecycle, prompts, AI questions, sealing, availability, and letter pages.          |
| `onboarding/`  | Onboarding steps, validation, persistence, navigation, and guided tours.                   |
| `routing/`     | Route matching, navigation behavior, and focus after navigation.                           |
| `settings/`    | Settings state, persistence, document language, palette fallbacks, and palette contrast.   |
| `sparks/`      | Spark creation, editing, capture, archiving, and content conversion.                       |
| `writing/`     | Time-aware writing prompts and contextual suggestions.                                     |

## Conventions

- Test files follow the `<name>.test.ts` or `<name>.test.tsx` naming convention.
- Tests should be grouped by feature and follow the existing folder structure.
- Tauri APIs (`invoke`, dialogs, and window APIs) should be mocked at external boundaries using `vi.mock`.
- Component tests should use the existing React Testing Library setup.
- Mock `react-i18next` consistently with the project's shared test setup.
- Prefer testing observable behavior and user interactions over implementation details.
- Cover success, loading, empty, and error states where applicable.
- Test asynchronous behavior, cancellation, and race conditions when relevant.
- Keep tests deterministic and independent of execution order.
- Preserve existing application behavior and avoid unnecessary dependencies.
- Keep assertions focused on meaningful application invariants.

## Coverage philosophy

The number of tests alone does not represent test coverage.

Prioritize meaningful coverage of:

- Critical user workflows.
- Business logic and state transitions.
- Error handling and recovery.
- Persistence and data integrity.
- Asynchronous operations and race conditions.
- Conditional rendering and interaction states.

Avoid adding redundant tests simply to increase the test count.

## Maintenance

Before committing:

- Run `pnpm test`.
- Run the relevant Ultracite checks on modified files.
- Ensure no existing tests regress.
- Keep this README synchronized with the actual test directory structure and available commands.
