#include "tree_sitter/parser.h"
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

enum TokenType {
  NEWLINE,
  INDENT,
  DEDENT,
  TEMPLATE_CHARS,
  ERROR_SENTINEL,
};

#define MAX_INDENT_DEPTH 128

typedef struct {
  uint16_t indents[MAX_INDENT_DEPTH];
  uint8_t indent_count;
} Scanner;

void *tree_sitter_contract_external_scanner_create(void) {
  Scanner *scanner = (Scanner *)calloc(1, sizeof(Scanner));
  scanner->indents[0] = 0;
  scanner->indent_count = 1;
  return scanner;
}

void tree_sitter_contract_external_scanner_destroy(void *payload) {
  free(payload);
}

unsigned tree_sitter_contract_external_scanner_serialize(void *payload, char *buffer) {
  Scanner *scanner = (Scanner *)payload;
  unsigned size = 0;
  buffer[size++] = (char)scanner->indent_count;
  for (uint8_t i = 0; i < scanner->indent_count; i++) {
    buffer[size++] = (char)(scanner->indents[i] & 0xFF);
    buffer[size++] = (char)((scanner->indents[i] >> 8) & 0xFF);
  }
  return size;
}

void tree_sitter_contract_external_scanner_deserialize(void *payload, const char *buffer, unsigned length) {
  Scanner *scanner = (Scanner *)payload;
  scanner->indents[0] = 0;
  scanner->indent_count = 1;
  if (length == 0) {
    return;
  }
  uint8_t count = (uint8_t)buffer[0];
  if (count == 0) {
    return;
  }
  if (count > MAX_INDENT_DEPTH) {
    count = MAX_INDENT_DEPTH;
  }
  unsigned pos = 1;
  uint8_t loaded = 0;
  for (uint8_t i = 0; i < count && pos + 1 < length; i++) {
    uint16_t low = (uint8_t)buffer[pos++];
    uint16_t high = (uint8_t)buffer[pos++];
    scanner->indents[loaded++] = (uint16_t)(low | (high << 8));
  }
  if (loaded > 0) {
    scanner->indent_count = loaded;
  }
}

static inline void advance(TSLexer *lexer) {
  lexer->advance(lexer, false);
}

static inline void skip(TSLexer *lexer) {
  lexer->advance(lexer, true);
}

static bool scan_template_chars(TSLexer *lexer) {
  bool has_content = false;
  for (;;) {
    int32_t c = lexer->lookahead;
    if (c == 0 || c == '`' || c == '\\' || c == '\n' || c == '\r') {
      break;
    }
    if (c == '$') {
      lexer->mark_end(lexer);
      advance(lexer);
      if (lexer->lookahead == '{') {
        if (has_content) {
          lexer->result_symbol = TEMPLATE_CHARS;
          return true;
        }
        return false;
      }
      has_content = true;
      continue;
    }
    advance(lexer);
    has_content = true;
  }
  if (has_content) {
    lexer->mark_end(lexer);
    lexer->result_symbol = TEMPLATE_CHARS;
    return true;
  }
  return false;
}

bool tree_sitter_contract_external_scanner_scan(
  void *payload,
  TSLexer *lexer,
  const bool *valid_symbols
) {
  Scanner *scanner = (Scanner *)payload;

  // Avoid mutating indentation state during error recovery.
  if (valid_symbols[ERROR_SENTINEL]) {
    return false;
  }

  if (valid_symbols[TEMPLATE_CHARS]) {
    return scan_template_chars(lexer);
  }

  // Handle end-of-line NEWLINE token.
  if (valid_symbols[NEWLINE]) {
    // Skip trailing horizontal whitespace before checking for newline or EOF.
    while (lexer->lookahead == ' ' || lexer->lookahead == '\t') {
      skip(lexer);
    }
    if (lexer->lookahead == '\r') {
      advance(lexer);
      if (lexer->lookahead == '\n') {
        advance(lexer);
      }
      lexer->mark_end(lexer);
      lexer->result_symbol = NEWLINE;
      return true;
    }
    if (lexer->lookahead == '\n') {
      advance(lexer);
      lexer->mark_end(lexer);
      lexer->result_symbol = NEWLINE;
      return true;
    }
    if (lexer->eof(lexer)) {
      lexer->mark_end(lexer);
      lexer->result_symbol = NEWLINE;
      return true;
    }
    // Leave comments (`//`) and remaining tokens on the line to the main lexer.
    if (!valid_symbols[INDENT] && !valid_symbols[DEDENT]) {
      return false;
    }
  }

  // Handle INDENT and DEDENT at line boundaries (zero-width tokens).
  if (valid_symbols[INDENT] || valid_symbols[DEDENT]) {
    lexer->mark_end(lexer);

    // If not at column 0, we can only transition indentation after a newline
    // (e.g., following an inline comment) or at EOF.
    if (lexer->get_column(lexer) != 0) {
      while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r') {
        skip(lexer);
      }
      if (lexer->lookahead == '\n') {
        skip(lexer);
      } else if (!lexer->eof(lexer)) {
        return false;
      }
    }

    // Skip optional UTF-8 BOM at start of file.
    if (lexer->lookahead == 0xFEFF) {
      skip(lexer);
    }

    // Skip blank lines and count the indentation of the next non-blank line.
    uint16_t indent = 0;
    for (;;) {
      if (lexer->lookahead == ' ') {
        indent++;
        skip(lexer);
      } else if (lexer->lookahead == '\t') {
        indent += 2;
        skip(lexer);
      } else if (lexer->lookahead == '\r') {
        skip(lexer);
      } else if (lexer->lookahead == '\n') {
        indent = 0;
        skip(lexer);
      } else {
        break;
      }
    }

    // Comment-only lines do not affect indentation; let extras consume them.
    if (lexer->lookahead == '/') {
      skip(lexer);
      if (lexer->lookahead == '/') {
        return false;
      }
    }

    if (lexer->eof(lexer)) {
      indent = 0;
    }

    uint16_t current_indent = scanner->indents[scanner->indent_count - 1];

    if (indent > current_indent && valid_symbols[INDENT]) {
      if (scanner->indent_count < MAX_INDENT_DEPTH) {
        scanner->indents[scanner->indent_count++] = indent;
      }
      lexer->result_symbol = INDENT;
      return true;
    }

    if (indent < current_indent && valid_symbols[DEDENT]) {
      if (scanner->indent_count > 1) {
        scanner->indent_count--;
      }
      lexer->result_symbol = DEDENT;
      return true;
    }
  }

  return false;
}
