#include "tree_sitter/parser.h"
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

enum TokenType {
  NEWLINE,
  INDENT,
  DEDENT,
  LINE_BREAK,
  TEMPLATE_CHARS,
  DATA_ATTRIBUTE_NAME,
  VENDOR_ATTRIBUTE_NAME,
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

static inline bool is_ascii_alpha(int32_t c) {
  return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');
}

static inline bool is_ascii_digit(int32_t c) {
  return c >= '0' && c <= '9';
}

static inline bool is_attr_char(int32_t c) {
  return is_ascii_alpha(c) || is_ascii_digit(c) || c == '-' || c == '_';
}

static bool followed_by_single_eq(TSLexer *lexer) {
  while (lexer->lookahead == ' ' || lexer->lookahead == '\t') {
    advance(lexer);
  }
  if (lexer->lookahead != '=') {
    return false;
  }
  advance(lexer);
  return lexer->lookahead != '=';
}

static bool match_literal(TSLexer *lexer, const char *lit) {
  for (const char *p = lit; *p != '\0'; p++) {
    if (lexer->lookahead != (int32_t)(unsigned char)*p) {
      return false;
    }
    advance(lexer);
  }
  return true;
}

static bool scan_data_attribute_name(TSLexer *lexer) {
  if (!match_literal(lexer, "data-")) {
    return false;
  }
  if (!is_attr_char(lexer->lookahead)) {
    return false;
  }
  while (is_attr_char(lexer->lookahead)) {
    advance(lexer);
  }
  lexer->mark_end(lexer);
  if (!followed_by_single_eq(lexer)) {
    return false;
  }
  lexer->result_symbol = DATA_ATTRIBUTE_NAME;
  return true;
}

static bool scan_vendor_attribute_name(TSLexer *lexer) {
  if (lexer->lookahead != '-') {
    return false;
  }
  advance(lexer);

  if (lexer->lookahead == '-') {
    advance(lexer);
    int32_t c = lexer->lookahead;
    if (!(is_ascii_alpha(c) || is_ascii_digit(c) || c == '_')) {
      return false;
    }
    while (is_attr_char(lexer->lookahead)) {
      advance(lexer);
    }
  } else {
    const char *rest = NULL;
    if (lexer->lookahead == 'w') {
      rest = "webkit-";
    } else if (lexer->lookahead == 'a') {
      rest = "apple-";
    } else if (lexer->lookahead == 'e') {
      rest = "exact-";
    } else {
      return false;
    }
    if (!match_literal(lexer, rest)) {
      return false;
    }
    if (!is_ascii_alpha(lexer->lookahead)) {
      return false;
    }
    while (is_attr_char(lexer->lookahead)) {
      advance(lexer);
    }
  }

  lexer->mark_end(lexer);
  if (!followed_by_single_eq(lexer)) {
    return false;
  }
  lexer->result_symbol = VENDOR_ATTRIBUTE_NAME;
  return true;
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
  bool error_recovery = valid_symbols[ERROR_SENTINEL];
  uint16_t current_indent = scanner->indents[scanner->indent_count - 1];

  // Context-sensitive lexical tokens are disabled during error recovery.
  if (!error_recovery) {
    if (valid_symbols[TEMPLATE_CHARS]) {
      return scan_template_chars(lexer);
    }

    if ((valid_symbols[DATA_ATTRIBUTE_NAME] || valid_symbols[VENDOR_ATTRIBUTE_NAME]) &&
        lexer->get_column(lexer) != 0) {
      while (lexer->lookahead == ' ' || lexer->lookahead == '\t') {
        skip(lexer);
      }
      if (valid_symbols[DATA_ATTRIBUTE_NAME] && lexer->lookahead == 'd') {
        return scan_data_attribute_name(lexer);
      }
      if (valid_symbols[VENDOR_ATTRIBUTE_NAME] && lexer->lookahead == '-') {
        return scan_vendor_attribute_name(lexer);
      }
    }
  }

  // Handle end-of-line NEWLINE token.
  // In error recovery, only emit NEWLINE at an actual line break (not col 0 / EOF).
  if (valid_symbols[NEWLINE] && (!error_recovery || lexer->get_column(lexer) != 0)) {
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
    if (lexer->eof(lexer) && !error_recovery) {
      lexer->mark_end(lexer);
      lexer->result_symbol = NEWLINE;
      return true;
    }
    if (!valid_symbols[INDENT] && !valid_symbols[DEDENT] &&
        !valid_symbols[DATA_ATTRIBUTE_NAME] && !valid_symbols[VENDOR_ATTRIBUTE_NAME]) {
      return false;
    }
  }

  // Handle INDENT and DEDENT at line boundaries (zero-width tokens).
  if (valid_symbols[INDENT] || valid_symbols[DEDENT]) {
    lexer->mark_end(lexer);

    bool saw_newline = false;
    if (lexer->get_column(lexer) != 0) {
      while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r') {
        skip(lexer);
      }
      if (lexer->lookahead == '\n') {
        saw_newline = true;
        advance(lexer);
      } else if (!lexer->eof(lexer)) {
        return false;
      }
    }

    if (lexer->lookahead == 0xFEFF) {
      skip(lexer);
    }

    uint16_t indent = 0;
    for (;;) {
      if (lexer->lookahead == ' ') {
        indent++;
        if (saw_newline) {
          advance(lexer);
        } else {
          skip(lexer);
        }
      } else if (lexer->lookahead == '\t') {
        indent += 2;
        if (saw_newline) {
          advance(lexer);
        } else {
          skip(lexer);
        }
      } else if (lexer->lookahead == '\r') {
        if (saw_newline) {
          advance(lexer);
        } else {
          skip(lexer);
        }
      } else if (lexer->lookahead == '\n') {
        saw_newline = true;
        indent = 0;
        advance(lexer);
      } else {
        break;
      }
    }

    // Comment-only lines do not affect indentation.
    bool is_comment = false;
    if (lexer->lookahead == '/') {
      lexer->mark_end(lexer);
      if (saw_newline && valid_symbols[LINE_BREAK] && !error_recovery) {
        advance(lexer);
        if (lexer->lookahead == '/') {
          // Consume the blank line(s)/newline before `//` via LINE_BREAK so
          // the main lexer can match `$.comment` next.
          lexer->result_symbol = LINE_BREAK;
          return true;
        }
      } else {
        skip(lexer);
        if (lexer->lookahead == '/') {
          is_comment = true;
        }
      }
    }

    if (!is_comment) {
      if (lexer->eof(lexer)) {
        indent = 0;
      }

      if (indent > current_indent && valid_symbols[INDENT] && !error_recovery) {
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

      if (saw_newline && valid_symbols[LINE_BREAK] && !error_recovery) {
        lexer->mark_end(lexer);
        lexer->result_symbol = LINE_BREAK;
        return true;
      }

      if (!error_recovery && indent == current_indent) {
        if (valid_symbols[DATA_ATTRIBUTE_NAME] && lexer->lookahead == 'd') {
          return scan_data_attribute_name(lexer);
        }
        if (valid_symbols[VENDOR_ATTRIBUTE_NAME] && lexer->lookahead == '-') {
          return scan_vendor_attribute_name(lexer);
        }
      }
    }

    return false;
  }

  // Handle LINE_BREAK extra (only when NEWLINE, INDENT, DEDENT were not valid):
  // skips `\n` inside brackets or blank lines, but stops if the next non-blank
  // non-comment line dedents below current_indent (unless it starts with a
  // closing bracket), so unclosed `{`/`(`/ `[` recover cleanly at the line break.
  if (valid_symbols[LINE_BREAK] && !error_recovery) {
    while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r') {
      skip(lexer);
    }
    if (lexer->lookahead == '\n') {
      advance(lexer);
      lexer->mark_end(lexer);

      // Peek at the indentation of the next non-blank, non-comment line.
      uint16_t next_indent = 0;
      for (;;) {
        if (lexer->lookahead == ' ') {
          next_indent++;
          advance(lexer);
        } else if (lexer->lookahead == '\t') {
          next_indent += 2;
          advance(lexer);
        } else if (lexer->lookahead == '\r') {
          advance(lexer);
        } else if (lexer->lookahead == '\n') {
          next_indent = 0;
          advance(lexer);
        } else if (lexer->lookahead == '/') {
          advance(lexer);
          if (lexer->lookahead == '/') {
            while (lexer->lookahead != 0 && lexer->lookahead != '\n') {
              advance(lexer);
            }
          } else {
            break;
          }
        } else {
          break;
        }
      }

      int32_t next_ch = lexer->lookahead;
      bool closing_bracket = next_ch == '}' || next_ch == ')' || next_ch == ']';
      if (closing_bracket || (next_ch != 0 && next_indent >= current_indent) ||
          (next_ch == 0 && current_indent == 0)) {
        lexer->result_symbol = LINE_BREAK;
        return true;
      }
      return false;
    }
  }

  // At column 0 when INDENT/DEDENT are not valid, still match data-* / vendor attrs.
  if (!error_recovery && (valid_symbols[DATA_ATTRIBUTE_NAME] || valid_symbols[VENDOR_ATTRIBUTE_NAME])) {
    while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r') {
      skip(lexer);
    }
    if (valid_symbols[DATA_ATTRIBUTE_NAME] && lexer->lookahead == 'd') {
      return scan_data_attribute_name(lexer);
    }
    if (valid_symbols[VENDOR_ATTRIBUTE_NAME] && lexer->lookahead == '-') {
      return scan_vendor_attribute_name(lexer);
    }
  }

  return false;
}
