# Syncing with upstream `expo/exact`

The tracked Exact commit SHA lives in [`.exact-rev`](../.exact-rev) (full 40-char SHA, single source of truth).

## Authoritative upstream files

- `contract/syntax/src/lexer.rs` — tokens, keywords, literals
- `contract/syntax/src/parser.rs` and `contract/syntax/src/parser/` — grammar rules
- `contract/syntax/src/test_steps.rs` — authored `test` block steps
- `docs/contract-grammar.md` — grammar reference
- `editors/vscode/syntaxes/exact-contract.tmLanguage.json` — built-in tag, event, and host command names for `queries/highlights.scm`

## Steps

1. **Inspect upstream syntax commits** since `$(cat .exact-rev)`:
   ```sh
   # Via GitHub CLI
   GH_PAGER=cat gh api "repos/expo/exact/commits?path=contract/syntax&per_page=30" \
     --jq '.[] | "\(.commit.author.date[:10]) \(.sha[:8]) \(.commit.message | split("\n")[0])"'

   # Or against a local checkout
   git -C /path/to/exact log --oneline "$(cat .exact-rev)"..HEAD -- \
     contract/syntax/src/lexer.rs \
     contract/syntax/src/parser.rs \
     contract/syntax/src/parser/ \
     contract/syntax/src/test_steps.rs
   ```
   Done when every commit affecting lexing or parsing is accounted for.

2. **Sweep the upstream corpus** against a current checkout of `expo/exact`:
   ```sh
   find /path/to/exact/apps /path/to/exact/contract/corpus /path/to/exact/semantics/corpus \
     -name '*.contract' -exec npx tree-sitter parse --quiet {} +
   ```
   Triage every failing file against `expo/exact` into either a valid syntax addition or an intentional refusal fixture; skip refusal fixtures.

3. **Implement updates**: update `grammar.js` (and `src/scanner.c` if external tokens change), add minimal regression tests in `test/corpus/`, and update `queries/*.scm` for any new node types or keywords.

4. **Verify and record**:
   - Pass every check in [`AGENTS.md`](../AGENTS.md#verification).
   - Re-run the step 2 corpus sweep until every valid upstream `.contract` file parses with zero errors.
   - Update [`.exact-rev`](../.exact-rev) and the commit permalinks in [`README.md`](../README.md) to the synced full 40-char SHA.
