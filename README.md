# tree-sitter-contract

[Exact Contract](https://github.com/expo/exact) grammar for [tree-sitter](https://tree-sitter.github.io/tree-sitter/). Tracks Exact commit [`a261a838`](https://github.com/expo/exact/tree/a261a8380ee14b7f8de813e7f90af4f35d8af228).

For Exact's `.forma` design system files, see [tree-sitter-forma](https://github.com/joshuadavidthomas/tree-sitter-forma).

## Usage

### Neovim

Configure the `.contract` filetype (see [`exact-contract.lua`](https://github.com/expo/exact/blob/main/editors/neovim/exact-contract.lua)), register the grammar with `nvim-treesitter` (`main` branch), and start highlighting on the `exact-contract` filetype:

```lua
vim.api.nvim_create_autocmd("User", {
  pattern = "TSUpdate",
  callback = function()
    require("nvim-treesitter.parsers").contract = {
      install_info = {
        url = "https://github.com/joshuadavidthomas/tree-sitter-contract",
        queries = "queries",
      },
      tier = 2,
    }
  end,
})

vim.treesitter.language.register("contract", "exact-contract")

vim.api.nvim_create_autocmd("FileType", {
  pattern = "exact-contract",
  callback = function()
    vim.treesitter.start()
  end,
})
```

For local development, replace `url` with `path = "/path/to/tree-sitter-contract"`. Run `:TSInstall contract`.

### Helix

In `~/.config/helix/languages.toml`, add `grammar = "contract"` to the `exact-contract` entry from [`editors/helix/languages.toml`](https://github.com/expo/exact/blob/main/editors/helix/languages.toml), and add the grammar source:

```toml
[[grammar]]
name = "contract"
source = { git = "https://github.com/joshuadavidthomas/tree-sitter-contract", rev = "main" }
```

Copy `queries/` into `~/.config/helix/runtime/queries/exact-contract/` and run `hx --grammar build`.

## Contributing

This is a community-maintained grammar and is not checked by `expo/exact`'s CI. Contract is actively evolving — vocabulary additions (new built-in tags, events, or host commands) parse cleanly without grammar changes, while real parse breaks come mostly from new `test` block step syntax and occasional new core language constructs (e.g. `enum`, `@media`, `match`).

If you hit a parse error on a valid `.contract` file, open an issue or PR with a minimal snippet.

```sh
npx tree-sitter generate
npx tree-sitter test
npx tree-sitter parse path/to/file.contract
```

To check for drift against a local checkout of `expo/exact`:

```sh
find /path/to/exact/apps /path/to/exact/contract/corpus /path/to/exact/semantics/corpus \
  -name '*.contract' -exec npx tree-sitter parse --quiet {} +
```

Commit the regenerated `src/` files alongside any `grammar.js` changes (`nvim-treesitter` and Helix compile `src/` directly).

## References

- [Contract lexer](https://github.com/expo/exact/blob/a261a8380ee14b7f8de813e7f90af4f35d8af228/contract/syntax/src/lexer.rs)
- [Contract parser](https://github.com/expo/exact/tree/a261a8380ee14b7f8de813e7f90af4f35d8af228/contract/syntax/src/parser)
- [Contract grammar docs](https://github.com/expo/exact/blob/a261a8380ee14b7f8de813e7f90af4f35d8af228/docs/contract-grammar.md)
- [TextMate grammar](https://github.com/expo/exact/blob/a261a8380ee14b7f8de813e7f90af4f35d8af228/editors/vscode/syntaxes/exact-contract.tmLanguage.json)

## License

tree-sitter-contract is licensed under the MIT license. See the [`LICENSE`](LICENSE) file for more information.
