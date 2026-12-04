# Agents

Rules for editing `tree-sitter-contract` (`.contract` files; `.forma` lives in [`tree-sitter-forma`](https://github.com/joshuadavidthomas/tree-sitter-forma)).

**Upstream sync**: when syncing with `expo/exact` or diagnosing a parse error on a `.contract` file, read [`.agents/sync.md`](./.agents/sync.md).

## Invariants

- **Commit generated `src/` files**: every change to `grammar.js` must be followed by `npx tree-sitter generate` and committed with the updated `src/parser.c`, `src/grammar.json`, and `src/node-types.json`. `nvim-treesitter` and Helix compile `src/` directly.
- **Scanner enum parity**: the `TokenType` enum in `src/scanner.c` must match `externals` in `grammar.js` in exact order.
- **Structural parsing**: parse tags, events, attributes, and host commands through generic identifier rules so upstream vocabulary additions parse cleanly. Keep built-in name lists strictly in `queries/highlights.scm`.
- **Permissive `test` steps**: Contract's `test` / `drive` DSL churns fastest upstream. Model test steps with modular, permissive rules so new step forms isolate cleanly.

## Verification

A grammar or query change is done only when every check passes:

1. `npx tree-sitter generate` exits 0.
2. `npx tree-sitter test` passes every corpus test, including a minimal regression test in `test/corpus/` for each added syntax construct or fixed bug.
3. `npx tree-sitter query queries/highlights.scm <sample.contract>` compiles with zero query errors.
