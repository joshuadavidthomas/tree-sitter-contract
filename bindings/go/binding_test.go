package tree_sitter_contract_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_contract "github.com/joshuadavidthomas/tree-sitter-contract/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_contract.Language())
	if language == nil {
		t.Errorf("Error loading Exact Contract grammar")
	}
}
