# tree-sitter-contract

[Exact Contract](https://github.com/expo/exact) grammar for [tree-sitter](https://tree-sitter.github.io/tree-sitter/).

## Usage

### Neovim

Configure the `.contract` filetype (see [`exact-contract.lua`](https://github.com/expo/exact/blob/main/editors/neovim/exact-contract.lua)), then register the grammar with `nvim-treesitter`:

```lua
vim.api.nvim_create_autocmd("User", {
  pattern = "TSUpdate",
  callback = function()
    require("nvim-treesitter.parsers").contract = {
      install_info = {
        path = "/path/to/tree-sitter-contract",
        queries = "queries",
      },
      tier = 2,
    }
  end,
})

vim.treesitter.language.register("contract", "exact-contract")
```

Run `:TSInstall contract`.

### Helix

Add to `~/.config/helix/languages.toml` and copy `queries/` into `~/.config/helix/runtime/queries/exact-contract/`:

```toml
[[language]]
name = "exact-contract"
scope = "source.exact-contract"
file-types = ["contract"]
roots = ["app.json", "app.contract", "Cargo.toml"]
comment-token = "//"
indent = { tab-width = 2, unit = "  " }
grammar = "contract"

[[grammar]]
name = "contract"
source = { path = "/path/to/tree-sitter-contract" }
```

Run `hx --grammar build`.

## Development

```sh
npx tree-sitter generate
npx tree-sitter test
npx tree-sitter parse path/to/file.contract
```

## References

- [Contract lexer](https://github.com/expo/exact/blob/main/contract/syntax/src/lexer.rs)
- [Contract parser](https://github.com/expo/exact/tree/main/contract/syntax/src/parser)
- [TextMate grammar](https://github.com/expo/exact/blob/main/editors/vscode/syntaxes/exact-contract.tmLanguage.json)
