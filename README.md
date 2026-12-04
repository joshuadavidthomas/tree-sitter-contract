# tree-sitter-contract

[Exact Contract](https://github.com/expo/exact) grammar for [tree-sitter](https://tree-sitter.github.io/tree-sitter/). Tracks Exact commit [`a261a838`](https://github.com/expo/exact/tree/a261a838).

## Usage

### Neovim

Configure the `.contract` filetype (see [`exact-contract.lua`](https://github.com/expo/exact/blob/main/editors/neovim/exact-contract.lua)), register the grammar with `nvim-treesitter`, and start highlighting on the `exact-contract` filetype:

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

vim.api.nvim_create_autocmd("FileType", {
  pattern = "exact-contract",
  callback = function()
    vim.treesitter.start()
  end,
})
```

Run `:TSInstall contract`.

### Helix

In `~/.config/helix/languages.toml`, add `grammar = "contract"` to the `exact-contract` entry from [`editors/helix/languages.toml`](https://github.com/expo/exact/blob/main/editors/helix/languages.toml), and add the grammar source:

```toml
[[grammar]]
name = "contract"
source = { path = "/path/to/tree-sitter-contract" }
```

Copy `queries/` into `~/.config/helix/runtime/queries/exact-contract/` and run `hx --grammar build`.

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
