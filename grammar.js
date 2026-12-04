/**
 * @file Tree-sitter grammar for Exact Contract (.contract)
 * @author Josh Thomas <josh@joshthomas.dev>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  TERNARY: 1,
  OR: 2,
  AND: 3,
  EQUALITY: 4,
  COMPARE: 5,
  ADD: 6,
  MUL: 7,
  UNARY: 8,
  POSTFIX: 9,
  CALL: 10,
};

const RESERVED_WORDS = [
  'when',
  'if',
  'else',
  'for',
  'in',
  'match',
  'case',
  'as',
  'fn',
  'and',
  'or',
  'not',
  'true',
  'false',
  'none',
  'some',
];

/**
 * Comma-separated list with optional trailing comma (1 or more items).
 * @param {RuleOrLiteral} rule
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)), optional(','));
}

/**
 * Comma-separated list with optional trailing comma (0 or more items).
 * @param {RuleOrLiteral} rule
 */
function commaSep(rule) {
  return optional(commaSep1(rule));
}

/**
 * Strict comma-separated list without trailing comma (1 or more items).
 * @param {RuleOrLiteral} rule
 */
function commaSep1Strict(rule) {
  return seq(rule, repeat(seq(',', rule)));
}

export default grammar({
  name: 'contract',

  externals: $ => [
    $._newline,
    $._indent,
    $._dedent,
    $._line_break,
    $._template_chars,
    $.data_attribute_name,
    $.vendor_attribute_name,
    $._error_sentinel,
  ],

  extras: $ => [
    /[ \t\r\uFEFF]/,
    $.comment,
    $._line_break,
  ],

  word: $ => $.identifier,

  reserved: {
    global: _ => RESERVED_WORDS,
  },

  conflicts: $ => [
    [$.arrow_parameters, $._primary_expression],
    [$.dotted_name, $._primary_expression],
    [$.platform_attribute_name, $._primary_expression],
    [$.element_attributes_block, $.element_body],
    [$.style_attributes_block, $._style_body_item],
    [$.style_attributes_block, $._atom_body],
  ],

  rules: {
    source_file: $ => repeat($._top_level_item),

    _top_level_item: $ => choice(
      $.use_declaration,
      $.font_declaration,
      $.sound_declaration,
      $.routes_declaration,
      $.shape_declaration,
      $.enum_declaration,
      $.style_declaration,
      $.decoration_declaration,
      $.atom_declaration,
      $.keyframes_declaration,
      $.timeline_declaration,
      $.color_profile_declaration,
      $.theme_declaration,
      $.function_declaration,
      $.source_declaration,
      $.component_declaration,
      $.members_declaration,
      $.test_declaration,
      $.property_declaration,
      $._launch_step,
    ),

    // Top-level declarations

    use_declaration: $ => seq(
      'use',
      commaSep1Strict($.use_specifier),
      'from',
      field('source', $.string),
      $._newline,
    ),

    use_specifier: $ => seq(
      field('name', $.identifier),
      optional(seq('as', field('alias', $.identifier))),
    ),

    font_declaration: $ => choice(
      seq(
        'font',
        field('name', $.string),
        '=',
        field('source', $.string),
        $._newline,
      ),
      seq(
        'font',
        field('name', $.string),
        $._newline,
        $._indent,
        repeat1($.font_face),
        $._dedent,
      ),
    ),

    font_face: $ => seq(
      field('weight', $.number),
      optional(field('weight_max', $.number)),
      optional('italic'),
      '=',
      field('source', $.string),
      $._newline,
    ),

    sound_declaration: $ => seq(
      'sound',
      field('source', $.string),
      $._newline,
    ),

    routes_declaration: $ => seq(
      'routes',
      field('name', $.identifier),
      repeat($.attribute),
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.route_entry),
        $._dedent,
      )),
    ),

    route_entry: $ => seq(
      choice(
        seq(
          optional('tab'),
          field('name', $.identifier),
          field('pattern', $.string),
        ),
        field('name', alias('notfound', $.identifier)),
      ),
      repeat($.attribute),
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.route_entry),
        $._dedent,
      )),
    ),

    shape_declaration: $ => seq(
      'shape',
      field('name', $.identifier),
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.field_declaration),
        $._dedent,
      )),
    ),

    field_declaration: $ => seq(
      field('name', $._field_name),
      ':',
      field('type', $._type),
      $._newline,
    ),

    enum_declaration: $ => seq(
      'enum',
      field('name', $.identifier),
      $._newline,
      $._indent,
      repeat1(seq($.string, $._newline)),
      $._dedent,
    ),

    style_declaration: $ => seq(
      'style',
      field('name', $.identifier),
      $._newline,
      optional(choice(
        $._style_body,
        prec.dynamic(1, seq($.style_attributes_block, $._style_body)),
      )),
    ),

    style_attributes_block: $ => seq(
      $._indent,
      repeat1($.style_line),
      $._dedent,
    ),

    _style_body: $ => seq(
      $._indent,
      repeat1($._style_body_item),
      $._dedent,
    ),

    _style_body_item: $ => choice(
      $.part_block,
      $.state_block,
      $.media_block,
      $.style_line,
    ),

    style_line: $ => seq(
      repeat1($.attribute),
      $._newline,
    ),

    decoration_declaration: $ => choice(
      seq(
        'decoration',
        field('name', $.identifier),
        repeat1($.attribute),
        $._newline,
      ),
      seq(
        'decoration',
        field('name', $.identifier),
        $._newline,
        optional(choice(
          $._decoration_body,
          prec.dynamic(1, seq($.style_attributes_block, $._decoration_body)),
        )),
      ),
    ),

    _decoration_body: $ => seq(
      $._indent,
      repeat1($.style_line),
      $._dedent,
    ),

    atom_declaration: $ => seq(
      'atom',
      field('name', $.identifier),
      repeat($.attribute),
      $._newline,
      optional(choice(
        $._atom_body,
        prec.dynamic(1, seq($.style_attributes_block, $._atom_body)),
      )),
    ),

    _atom_body: $ => seq(
      $._indent,
      repeat1(choice($.state_block, $.style_line)),
      $._dedent,
    ),

    keyframes_declaration: $ => seq(
      'keyframes',
      field('name', $.identifier),
      $._newline,
      $._indent,
      repeat1($.keyframe_rule),
      $._dedent,
    ),

    keyframe_rule: $ => seq(
      commaSep1Strict($.keyframe_selector),
      repeat($.attribute),
      $._newline,
    ),

    keyframe_selector: $ => choice(
      alias(/[fF][rR][oO][mM]/, 'from'),
      alias(/[tT][oO]/, 'to'),
      seq($.number, '%'),
    ),

    timeline_declaration: $ => seq(
      'timeline',
      field('name', $.identifier),
      $._newline,
    ),

    color_profile_declaration: $ => seq(
      'color-profile',
      field('name', $.dashed_identifier),
      repeat($.attribute),
      $._newline,
    ),

    theme_declaration: $ => seq(
      'theme',
      $._newline,
      $._indent,
      repeat1($.theme_entry),
      $._dedent,
    ),

    theme_entry: $ => seq(
      field('name', $._attribute_name),
      '=',
      field('value', choice($.string, $.hex_color)),
      $._newline,
    ),

    function_declaration: $ => seq(
      'fn',
      field('name', $.identifier),
      field('parameters', $.parameter_list),
      ':',
      field('return_type', $._type),
      '=',
      choice(
        seq(field('body', $._expression), $._newline),
        seq($._newline, $._indent, field('body', $._expression), $._newline, $._dedent),
      ),
    ),

    parameter_list: $ => seq(
      '(',
      commaSep($.typed_parameter),
      ')',
    ),

    typed_parameter: $ => seq(
      field('name', $.identifier),
      ':',
      field('type', $._type),
    ),

    source_declaration: $ => seq(
      'source',
      field('name', $.identifier),
      field('parameters', $.parameter_list),
      'as',
      'shape',
      field('type', $._type),
      $._newline,
      $._indent,
      repeat1($.source_line),
      $._dedent,
    ),

    source_line: $ => seq(
      field('key', $.identifier),
      repeat(choice($.string, $.identifier)),
      $._newline,
    ),

    // Component & members

    component_declaration: $ => seq(
      'component',
      field('name', $.identifier),
      $._newline,
      $._indent,
      repeat1($._component_member),
      $._dedent,
    ),

    members_declaration: $ => seq(
      'members',
      field('name', $.identifier),
      $._newline,
      $._indent,
      repeat1($._component_member),
      $._dedent,
    ),

    _component_member: $ => choice(
      $.props_section,
      $.inject_section,
      $.provide_section,
      $.slot_section,
      $.members_include,
      $.params_section,
      $.parts_section,
      $.state_declaration,
      $.derive_declaration,
      $.resource_declaration,
      $.mutation_declaration,
      $.action_declaration,
      $.task_declaration,
      $.sequence_declaration,
      $.tool_declaration,
      $.view_section,
    ),

    props_section: $ => seq(
      'props',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.field_declaration),
        $._dedent,
      )),
    ),

    inject_section: $ => seq(
      'inject',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.field_declaration),
        $._dedent,
      )),
    ),

    provide_section: $ => seq(
      'provide',
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.provide_binding),
        $._dedent,
      )),
    ),

    provide_binding: $ => seq(
      field('name', $.identifier),
      optional(seq('=', field('value', $._expression))),
      $._newline,
    ),

    slot_section: $ => seq('slot', $._newline),

    members_include: $ => seq(
      'members',
      field('source', $.string),
      $._newline,
    ),

    params_section: $ => seq(
      'params',
      $._newline,
      $._indent,
      repeat1($.param_declaration),
      $._dedent,
    ),

    param_declaration: $ => seq(
      field('name', $._field_name),
      ':',
      field('kind', $.identifier),
      '=',
      field('default', $.string),
      repeat($.param_attribute),
      $._newline,
    ),

    param_attribute: $ => seq(
      field('name', choice('range', 'step', 'control', 'options', 'label', 'help', 'group', 'priority')),
      '=',
      field('value', choice($.string, $.number)),
    ),

    parts_section: $ => seq(
      'parts',
      $._newline,
      $._indent,
      repeat1($.part_declaration),
      $._dedent,
    ),

    part_declaration: $ => seq(
      field('name', $._field_name),
      ':',
      repeat1($.identifier),
      $._newline,
    ),

    state_declaration: $ => seq(
      'state',
      field('name', $.identifier),
      optional(seq(':', field('type', $._type))),
      '=',
      field('value', $._expression),
      optional($.persist_clause),
      $._newline,
    ),

    persist_clause: $ => seq('persist', optional('window')),

    derive_declaration: $ => seq(
      'derive',
      field('name', $.identifier),
      '=',
      field('value', $._expression),
      $._newline,
    ),

    resource_declaration: $ => seq(
      'resource',
      field('name', $.identifier),
      '=',
      field('source', $.identifier),
      field('arguments', $.argument_list),
      optional($.resource_each_clause),
      optional($.resource_with_clause),
      optional($.resource_when_clause),
      'as',
      'shape',
      field('type', $._type),
      optional($.resource_else_clause),
      optional(choice('transient', 'keep')),
      $._newline,
    ),

    resource_each_clause: $ => seq(
      'for',
      field('item', $.identifier),
      'in',
      field('list', $._expression),
      optional(seq('key', '=', field('key', $._expression))),
    ),

    resource_with_clause: $ => seq(
      'with',
      commaSep1Strict($._expression),
    ),

    resource_when_clause: $ => seq(
      'when',
      field('condition', $._expression),
    ),

    resource_else_clause: $ => seq(
      'else',
      field('source', $.identifier),
      field('arguments', $.argument_list),
    ),

    mutation_declaration: $ => seq(
      'mutation',
      field('name', $.identifier),
      'as',
      'shape',
      field('type', $._type),
      repeat($.mutation_clause),
      $._newline,
      optional(seq(
        $._indent,
        repeat1(seq($.mutation_clause, $._newline)),
        $._dedent,
      )),
    ),

    mutation_clause: $ => choice(
      'queue',
      'parallel',
      seq('refreshes', commaSep1Strict($.identifier)),
      seq('then', field('action', $.identifier)),
    ),

    action_declaration: $ => seq(
      'action',
      field('name', $.identifier),
      optional(field('parameters', $.action_parameter_list)),
      $._newline,
      optional(field('body', $.statement_block)),
    ),

    action_parameter_list: $ => seq(
      '(',
      commaSep($.action_parameter),
      ')',
    ),

    action_parameter: $ => seq(
      field('name', $.identifier),
      optional(seq(':', field('type', $._type))),
    ),

    task_declaration: $ => seq(
      'task',
      field('name', $.identifier),
      field('gate', $.gate_clause),
      $._newline,
      $._indent,
      $.task_entry,
      $._dedent,
    ),

    task_entry: $ => seq(
      field('kind', choice('every', 'after', 'change')),
      field('arguments', $.argument_list),
      $._newline,
    ),

    sequence_declaration: $ => seq(
      'sequence',
      field('name', $.identifier),
      field('gate', $.gate_clause),
      $._newline,
      $._indent,
      $.sequence_play,
      $._dedent,
    ),

    sequence_play: $ => seq(
      'play',
      field('arguments', $.argument_list),
      $._newline,
    ),

    gate_clause: $ => choice(
      'mount',
      seq('when', field('condition', $._expression), optional(seq('key', '=', field('key', $._expression)))),
      seq('key', '=', field('key', $._expression)),
    ),

    tool_declaration: $ => seq(
      'tool',
      field('name', $.identifier),
      field('effect', choice('reads', 'writes', 'destroys')),
      repeat(choice('additive', 'idempotent', 'closed')),
      field('description', $.string),
      '=',
      field('action', $.identifier),
      repeat($.tool_clause),
      $._newline,
      optional(seq(
        $._indent,
        repeat1(seq($.tool_clause, $._newline)),
        $._dedent,
      )),
    ),

    tool_clause: $ => choice(
      seq('returns', field('value', $._expression)),
      seq('fails', 'when', field('condition', $._expression)),
      seq('available', 'when', field('condition', $._expression)),
    ),

    // Action statements

    _statement: $ => choice(
      $.if_statement,
      $.match_statement,
      $.let_statement,
      $.send_statement,
      $.refresh_statement,
      $.assignment_statement,
      $.command_statement,
    ),

    if_statement: $ => prec.right(seq(
      'if',
      field('condition', $._expression),
      $._newline,
      field('consequence', $.statement_block),
      optional(field('alternative', choice($.else_if_statement, $.else_statement))),
    )),

    else_if_statement: $ => seq(
      'else',
      $.if_statement,
    ),

    else_statement: $ => seq(
      'else',
      $._newline,
      field('body', $.statement_block),
    ),

    statement_block: $ => seq(
      $._indent,
      repeat1($._statement),
      $._dedent,
    ),

    match_statement: $ => seq(
      'match',
      field('subject', $._expression),
      $._newline,
      $._indent,
      repeat1(choice($.match_case_statement, $.match_else_statement)),
      $._dedent,
    ),

    match_case_statement: $ => seq(
      'case',
      field('pattern', $.match_pattern),
      $._newline,
      optional(field('body', $.statement_block)),
    ),

    match_else_statement: $ => seq(
      'else',
      $._newline,
      field('body', $.statement_block),
    ),

    match_pattern: $ => choice(
      seq('some', '(', field('binding', $.identifier), ')'),
      'none',
      $.case_literal,
    ),

    case_literal: $ => choice(
      $.string,
      $.hex_color,
      $.signed_number,
      $.boolean,
    ),

    let_statement: $ => prec(1, seq(
      'let',
      field('name', $.identifier),
      '=',
      field('value', $._expression),
      $._newline,
    )),

    send_statement: $ => prec(1, seq(
      'send',
      field('target', $.identifier),
      '=',
      field('source', $.identifier),
      field('arguments', $.argument_list),
      $._newline,
    )),

    refresh_statement: $ => prec(1, seq(
      'refresh',
      field('target', $.identifier),
      $._newline,
    )),

    assignment_statement: $ => seq(
      field('target', choice(
        $.identifier,
        alias('let', $.identifier),
        alias('send', $.identifier),
        alias('refresh', $.identifier),
      )),
      '=',
      field('value', $._expression),
      $._newline,
    ),

    command_statement: $ => seq(
      field('name', choice(
        $.identifier,
        alias('let', $.identifier),
        alias('send', $.identifier),
        alias('refresh', $.identifier),
      )),
      field('arguments', $.argument_list),
      $._newline,
    ),

    // View nodes

    view_section: $ => seq(
      'view',
      $._newline,
      optional(field('body', $.view_block)),
    ),

    _view_node: $ => choice(
      $.children_node,
      $.view_if,
      $.view_for,
      $.view_match,
      $.component_instance,
      $.element,
    ),

    children_node: $ => seq('children', $._newline),

    view_if: $ => prec.right(seq(
      'if',
      field('condition', $._expression),
      $._newline,
      field('consequence', $.view_block),
      optional(field('alternative', choice($.view_else_if, $.view_else))),
    )),

    view_else_if: $ => seq(
      'else',
      $.view_if,
    ),

    view_else: $ => seq(
      'else',
      $._newline,
      field('body', $.view_block),
    ),

    view_block: $ => seq(
      $._indent,
      repeat1($._view_node),
      $._dedent,
    ),

    view_for: $ => seq(
      'for',
      field('item', $.identifier),
      optional(seq(',', field('index', $.identifier))),
      'in',
      field('list', $._expression),
      'key',
      '=',
      field('key', $._expression),
      $._newline,
      optional(field('body', $.view_block)),
    ),

    view_match: $ => seq(
      'match',
      field('subject', $._expression),
      $._newline,
      $._indent,
      repeat1(choice($.view_match_case, $.view_match_else)),
      $._dedent,
    ),

    view_match_case: $ => seq(
      'case',
      field('pattern', $.match_pattern),
      $._newline,
      optional(field('body', $.view_block)),
    ),

    view_match_else: $ => seq(
      'else',
      $._newline,
      field('body', $.view_block),
    ),

    component_instance: $ => seq(
      field('name', alias($._uppercase_identifier, $.type_identifier)),
      field('arguments', $.named_argument_list),
      $._newline,
      optional(field('children', $.view_block)),
    ),

    named_argument_list: $ => seq(
      '(',
      commaSep($.named_argument),
      ')',
    ),

    element: $ => seq(
      field('tag', $.identifier),
      repeat(choice(
        $.attribute,
        $.boolean_attribute,
        $._expression,
      )),
      $._newline,
      // Support deeper-indented continuation attributes followed by children at a shallower indent,
      // as well as attributes/parts/states/media/children at the same indent level.
      optional(choice(
        $.element_body,
        prec.dynamic(1, seq($.element_attributes_block, $.element_body)),
      )),
    ),

    element_attributes_block: $ => seq(
      $._indent,
      repeat1($.continued_attributes_line),
      $._dedent,
    ),

    element_body: $ => seq(
      $._indent,
      repeat1(choice(
        $.continued_attributes_line,
        $.part_block,
        $.state_block,
        $.media_block,
        $._view_node,
      )),
      $._dedent,
    ),

    continued_attributes_line: $ => seq(
      repeat1(choice($.attribute, $.boolean_attribute)),
      $._newline,
    ),

    attribute: $ => prec.right(seq(
      field('name', $._attribute_name),
      '=',
      field('value', $._expression),
    )),

    boolean_attribute: _ => 'autofocus',

    _attribute_name: $ => choice(
      $.platform_attribute_name,
      $.vendor_attribute_name,
      $.data_attribute_name,
      $._field_name,
      alias('autofocus', $.identifier),
    ),

    platform_attribute_name: $ => seq(
      field('platform', $.identifier),
      '.',
      field('name', $._field_name),
    ),

    // Part, state, and media blocks

    part_block: $ => seq(
      ':',
      ':',
      field('name', alias($._field_name, $.part_name)),
      $._newline,
      $._indent,
      repeat1($.continued_attributes_line),
      $._dedent,
    ),

    state_block: $ => seq(
      ':',
      field('name', alias($._field_name, $.state_name)),
      $._newline,
      $._indent,
      repeat1($.continued_attributes_line),
      $._dedent,
    ),

    media_block: $ => seq(
      '@media',
      field('query', $.media_query),
      $._newline,
      $._indent,
      repeat1($.style_line),
      $._dedent,
    ),

    media_query: $ => seq(
      $.media_clause,
      repeat(seq('and', $.media_clause)),
    ),

    media_clause: $ => seq(
      '(',
      choice(
        seq(choice('min-width', 'max-width'), ':', $.media_length),
        seq('width', choice(':', '<', '<=', '>', '>=', '='), $.media_length),
        seq(
          $.media_length,
          choice('<', '<=', '>', '>='),
          'width',
          optional(seq(choice('<', '<=', '>', '>='), $.media_length)),
        ),
      ),
      ')',
    ),

    media_length: $ => choice(
      seq($.number, token.immediate('px')),
      $.number,
    ),

    // Types

    _type: $ => choice(
      $.list_type,
      $.option_type,
      $.enum_type,
      $.primitive_type,
      alias($.identifier, $.type_identifier),
    ),

    list_type: $ => prec.left(1, seq(field('element', $._type), '[', ']')),

    option_type: $ => seq(
      'option',
      '<',
      field('type', $._type),
      '>',
    ),

    enum_type: $ => seq(
      'enum',
      '<',
      commaSep1Strict($.string),
      '>',
    ),

    primitive_type: _ => choice('number', 'string', 'bool', 'unit', 'action'),

    // Expressions

    _expression: $ => choice(
      $.ternary_expression,
      $.binary_expression,
      $.unary_expression,
      $.method_call_expression,
      $.member_expression,
      $._primary_expression,
    ),

    ternary_expression: $ => prec.right(PREC.TERNARY, seq(
      field('condition', $._expression),
      '?',
      field('consequence', $._expression),
      ':',
      field('alternative', $._expression),
    )),

    binary_expression: $ => {
      /** @type {[number, RuleOrLiteral][]} */
      const table = [
        [PREC.OR, choice('||', 'or')],
        [PREC.AND, choice('&&', 'and')],
        [PREC.EQUALITY, choice('==', '!=')],
        [PREC.COMPARE, choice('<', '<=', '>', '>=')],
        [PREC.ADD, choice('+', '-')],
        [PREC.MUL, choice('*', '/', '%')],
      ];
      return choice(...table.map(([precedence, operator]) =>
        prec.left(precedence, seq(
          field('left', $._expression),
          field('operator', operator),
          field('right', $._expression),
        )),
      ));
    },

    unary_expression: $ => prec.right(PREC.UNARY, seq(
      field('operator', choice('-', '!', 'not')),
      field('operand', $._expression),
    )),

    member_expression: $ => prec.left(PREC.POSTFIX, seq(
      field('object', $._expression),
      '.',
      field('property', alias($._field_name, $.property_identifier)),
    )),

    method_call_expression: $ => prec.left(PREC.CALL, seq(
      field('object', $._expression),
      '.',
      field('method', alias($._field_name, $.property_identifier)),
      field('arguments', $.argument_list),
    )),

    _primary_expression: $ => choice(
      $.number,
      $.string,
      $.hex_color,
      $.template_string,
      $.boolean,
      $.none,
      $.some_expression,
      $.match_expression,
      $.list_literal,
      $.call_expression,
      $.parenthesized_expression,
      $.identifier,
    ),

    some_expression: $ => seq(
      'some',
      '(',
      field('value', $._expression),
      ')',
    ),

    match_expression: $ => seq(
      'match',
      field('subject', $._expression),
      '{',
      commaSep1($.match_arm),
      '}',
    ),

    match_arm: $ => choice(
      seq('case', field('pattern', $.match_pattern), '=>', field('value', $._expression)),
      seq('else', '=>', field('value', $._expression)),
    ),

    list_literal: $ => seq(
      '[',
      commaSep($._expression),
      ']',
    ),

    call_expression: $ => prec(PREC.CALL, seq(
      field('function', $.identifier),
      field('arguments', $.argument_list),
    )),

    argument_list: $ => seq(
      '(',
      commaSep($._argument),
      ')',
    ),

    _argument: $ => choice(
      $.named_argument,
      $.arrow_function,
      $._expression,
    ),

    named_argument: $ => seq(
      field('name', choice($.dotted_name, $._field_name)),
      '=',
      field('value', $._expression),
    ),

    dotted_name: $ => seq(
      $.identifier,
      repeat1(seq('.', $._field_name)),
    ),

    arrow_function: $ => seq(
      field('parameters', choice($.identifier, $.arrow_parameters)),
      '=>',
      field('body', $._expression),
    ),

    arrow_parameters: $ => seq(
      '(',
      commaSep($.identifier),
      ')',
    ),

    parenthesized_expression: $ => seq(
      '(',
      $._expression,
      ')',
    ),

    // Tests & properties

    test_declaration: $ => seq(
      'test',
      field('name', $.string),
      optional(seq(
        'on',
        commaSep1Strict(field('host', $.identifier)),
      )),
      $._newline,
      optional(seq(
        $._indent,
        repeat1($._test_step),
        $._dedent,
      )),
    ),

    property_declaration: $ => choice(
      seq(
        choice(
          'always',
          seq('after', 'clock'),
          seq('after', field('action', $.string)),
        ),
        field('name', $.string),
        $._newline,
        optional(seq(
          $._indent,
          repeat1($.property_line),
          $._dedent,
        )),
      ),
      seq(
        'never',
        'refuses',
        field('name', $.string),
        $._newline,
      ),
    ),

    property_line: $ => seq(
      choice($.property_expect, $.property_frame),
      $._newline,
    ),

    property_expect: $ => seq(
      'expect',
      'state',
      field('target', $.identifier),
      choice(
        seq('==', choice(
          seq('not', 'old'),
          seq('old', optional(seq(choice('+', '-'), $.signed_number))),
          $.property_value,
        )),
        seq('in', repeat(choice($.property_value, 'some'))),
        seq(choice('>=', '<='), $.signed_number),
        'whole',
        seq('stays', $.property_value),
      ),
    ),

    property_frame: $ => choice(
      seq('only', 'writes', repeat($.identifier)),
      seq('writes', 'none'),
      seq('command', field('name', $.identifier), repeat($.property_value)),
    ),

    property_value: $ => choice(
      $.signed_number,
      $.string,
      $.hex_color,
      $.boolean,
      $.none,
      seq('[', ']'),
    ),

    _launch_step: $ => choice(
      $.size_step,
      $.at_step,
      $.epoch_step,
      $.time_zone_step,
      $.locale_step,
      $.seed_step,
      $.signed_in_step,
      $.secret_step,
      $.stored_step,
      $.fresh_step,
      $.before_data_step,
      $.fail_step,
      $.answer_fetch_step,
      $.answer_source_step,
      $.answer_stream_step,
      $.hold_release_step,
      $.prefer_step,
    ),

    _test_step: $ => choice(
      $.tap_step,
      $.type_step,
      $.scroll_step,
      $.pick_step,
      $.presence_step,
      $.authorize_step,
      $.rotate_step,
      $.fold_step,
      $.background_step,
      $.clock_step,
      $.size_step,
      $.epoch_step,
      $.time_zone_step,
      $.locale_step,
      $.at_step,
      $.signed_in_step,
      $.secret_step,
      $.stored_step,
      $.seed_step,
      $.fresh_step,
      $.before_data_step,
      $.pass_step,
      $.fail_step,
      $.drop_stream_step,
      $.hold_release_step,
      $.answer_source_step,
      $.answer_stream_step,
      $.answer_fetch_step,
      $.prefer_step,
      $.request_step,
      $.simple_control_step,
      $.session_step,
      $.perf_block,
      $.screenshot_step,
      $.expect_step,
    ),

    tap_step: $ => seq(
      'tap',
      choice(
        // tap midi "port" (clock bpm ppqn | hex_byte+)
        seq(
          'midi',
          $.string,
          choice(
            seq('clock', $.signed_number, $.signed_number),
            repeat1($.midi_byte),
          ),
        ),
        // tap listed <name> <str> [kind <id|str>] [<id|str>]
        seq(
          'listed',
          $.identifier,
          $.string,
          optional(seq('kind', choice($.identifier, $.string))),
          optional(choice($.identifier, $.string)),
        ),
        // tap <target> drag ...
        seq($.string, 'drag', $.drag_spec),
        // tap <target> [form] [modifiers <str>]
        seq(
          $.string,
          optional(choice(
            'hover',
            seq('dblclick', optional('touch')),
            'contextmenu',
            seq('pinch', $.signed_number, optional(seq('at', $.signed_number, $.signed_number))),
            seq('swipe', choice('left', 'right', 'up', 'down'), optional(seq('at', $.signed_number, $.signed_number))),
            seq('wheel', $.signed_number, $.signed_number),
            seq('into', $.string),
            seq('mediasession', $.string, optional($.signed_number)),
            seq('drop', repeat1(seq(choice('file', 'text', 'url'), $.string))),
            seq('history', $.signed_number),
            seq('modifiers', $.string),
            // ticket answer (`tap "@browser" dismissed` / `tap "@date" "val"`)
            $.identifier,
            $.string,
          )),
        ),
      ),
      $._newline,
    ),

    drag_spec: $ => seq(
      choice(
        seq('to', $.string, optional(seq('at', $.signed_number, $.signed_number))),
        seq($.signed_number, $.signed_number),
      ),
      repeat($.drag_option),
      repeat($.drag_leg),
    ),

    drag_option: $ => choice(
      seq('from', $.signed_number, $.signed_number),
      'mouse',
      seq('into', 'keyboard'),
      seq('modifiers', $.string),
      seq('press', $.signed_number),
      seq('over', $.signed_number),
      seq('hold', $.signed_number),
      seq('during', repeat1($.string)),
    ),

    drag_leg: $ => seq(
      'then',
      $.signed_number,
      $.signed_number,
      repeat(choice(
        seq('over', $.signed_number),
        seq('hold', $.signed_number),
        seq('during', repeat1($.string)),
        seq('into', 'keyboard'),
      )),
    ),

    type_step: $ => seq(
      'type',
      $.string,
      choice(
        seq('key', $.string, optional(choice('down', 'up', seq('for', $.signed_number)))),
        'copy',
        'cut',
        seq('paste', $.string),
        seq($.string, optional('append')),
      ),
      $._newline,
    ),

    scroll_step: $ => seq('scroll', $.string, $._newline),

    pick_step: $ => seq('pick', $.string, choice('cancel', repeat1($.string)), $._newline),

    presence_step: $ => seq('presence', choice('allow', 'cancel', 'fail', 'lockout', 'invalidated'), $._newline),

    authorize_step: $ => seq('authorize', optional('cancel'), $._newline),

    rotate_step: $ => seq('rotate', choice('portrait', 'portraitUpsideDown', 'landscapeLeft', 'landscapeRight'), $._newline),

    fold_step: $ => seq('fold', $.signed_number, $._newline),

    background_step: $ => seq('background', $.signed_number, $._newline),

    clock_step: $ => seq(
      'clock',
      choice(
        'settle',
        'data',
        seq('held', repeat($.identifier), optional(seq($.number, token.immediate(choice('ms', 's'))))),
        seq('until', 'state', $.state_path, '==', $.until_value, 'within', $.signed_number),
        seq('+', $.number, optional('real')),
        $.number,
      ),
      $._newline,
    ),

    until_value: $ => choice(
      seq('[', optional(commaSep1Strict($.until_scalar)), ']'),
      $.until_scalar,
    ),

    until_scalar: $ => choice(
      $.string,
      $.hex_color,
      $.signed_number,
      $.boolean,
      'null',
    ),

    size_step: $ => seq(choice('size', 'resize'), $.viewport, $._newline),

    epoch_step: $ => seq('epoch', choice($.number, $.string, 'now'), $._newline),

    time_zone_step: $ => seq('time-zone', $.string, $._newline),

    locale_step: $ => seq('locale', $.string, $._newline),

    at_step: $ => seq('at', $.string, $._newline),

    signed_in_step: $ => seq('signed-in', $.string, $.json_value, $._newline),

    secret_step: $ => seq('secret', $.string, $.string, $._newline),

    stored_step: $ => seq('stored', $.identifier, $.json_value, $._newline),

    seed_step: $ => seq('seed', $.signed_number, $._newline),

    fresh_step: $ => seq('fresh', optional($.string), $._newline),

    before_data_step: $ => seq('before', 'data', $._newline),

    pass_step: $ => seq(
      'pass',
      choice(
        seq('fetch', $.string),
        seq('stream', $.string),
        seq('source', choice($.identifier, $.string)),
      ),
      $._newline,
    ),

    fail_step: $ => seq(
      'fail',
      choice(
        seq('fetch', $.string, optional(seq('times', $.signed_number))),
        seq('source', choice($.identifier, $.string), optional($.string), optional(seq('times', $.signed_number))),
      ),
      $._newline,
    ),

    drop_stream_step: $ => seq('drop', 'stream', $.string, $._newline),

    hold_release_step: $ => seq(
      choice('hold', 'release'),
      'fetch',
      $.string,
      optional(seq('method', $.identifier)),
      $._newline,
    ),

    answer_source_step: $ => seq(
      'answer',
      'source',
      $.identifier,
      'with',
      $.json_value,
      $._newline,
    ),

    answer_stream_step: $ => seq(
      'answer',
      'stream',
      $.string,
      optional(seq('method', $.identifier)),
      'with',
      $.signed_number,
      repeat(seq('header', $.string, $.string)),
      optional($.json_value),
      optional(seq('after', $.signed_number, optional('ms'))),
      $._newline,
      optional(seq(
        $._indent,
        repeat1($.stream_row),
        $._dedent,
      )),
    ),

    stream_row: $ => seq(
      choice(
        seq('event', $.json_value, repeat(seq(choice('name', 'id'), $.string))),
        seq('bytes', optional('base64'), $.string),
        'end',
        seq('fail', $.string),
      ),
      optional(seq('after', $.signed_number, optional('ms'))),
      $._newline,
    ),

    answer_fetch_step: $ => seq(
      'answer',
      'fetch',
      $.string,
      optional(seq('method', $.identifier)),
      'with',
      $.signed_number,
      repeat(seq('header', $.string, $.string)),
      optional($.json_value),
      optional(seq('after', $.signed_number, optional('ms'))),
      $._newline,
    ),

    prefer_step: $ => seq(
      'prefer',
      choice(
        repeat1($.prefer_midi_item),
        seq('extension', $.extension_key, '=', choice('clear', $.json_value)),
        seq('platform', choice($.identifier, $.string)),
        seq($.identifier, repeat(seq('.', $.identifier)), choice($.identifier, $.string)),
      ),
      $._newline,
    ),

    prefer_midi_item: $ => seq(
      'midi',
      '.',
      choice(
        seq('state', choice('prompt', 'granted', 'denied', 'unavailable')),
        seq('inputs', $.string),
        seq('outputs', $.string),
      ),
    ),

    request_step: $ => seq(
      'request',
      choice('GET', 'POST', 'PUT', 'PATCH', 'DELETE'),
      $.string,
      optional($.json_value),
      optional(seq('as', choice($.identifier, $.string))),
      optional(seq('expect', $.number)),
      $._newline,
    ),

    simple_control_step: $ => seq(choice('reload', 'close', 'back'), $._newline),

    session_step: $ => seq('session', choice($.identifier, $.string), $._newline),

    perf_block: $ => seq(
      'perf',
      $._newline,
      $._indent,
      repeat1($._test_step),
      $._dedent,
    ),

    screenshot_step: $ => seq('screenshot', $.string, $._newline),

    expect_step: $ => seq(
      'expect',
      choice(
        seq('refusal', $.string),
        seq('tree', choice('has', 'missing'), $.string),
        seq(choice('disabled', 'enabled'), $.string),
        seq('focused', $.string),
        seq('layout', $.expect_layout),
        seq('sample', $.expect_sample),
        seq('screenshot', $.string, 'matches', $.string),
        seq('text', $.string, '==', $.string),
        seq('wakelock', choice('held', 'released')),
        seq('sound', $.expect_sound),
        seq('midi', $.expect_midi),
        seq('mediasession', $.expect_media_session),
        seq('drag', $.expect_drag),
        seq('perf', choice(seq('query', $.identifier), seq(choice('built', 'evaluated'), $.string)), choice('==', '<='), $.number),
        seq('no', 'failures'),
        seq('state', $.state_path, $.state_comparison),
        seq('sent', $.expect_sent_target, optional('times'), $.state_comparison),
      ),
      $._newline,
    ),

    expect_layout: $ => seq(
      $.string,
      $.layout_dim,
      choice('==', '<=', '>='),
      choice(
        seq('layout', $.string, $.layout_dim),
        $.signed_number,
      ),
      optional(seq('within', $.signed_number)),
    ),

    layout_dim: _ => choice(
      'width', 'height', 'x', 'y', 'left', 'right', 'top', 'bottom', 'centerX', 'centerY', 'baseline',
    ),

    expect_sample: $ => seq(
      $.string,
      'at',
      $.signed_number,
      $.signed_number,
      '==',
      $.string,
      optional(seq('within', $.signed_number)),
    ),

    expect_sound: $ => seq(
      choice('has', 'missing'),
      $.string,
      repeat(choice(
        seq(choice('at', 'gain', 'ends', 'playbackRate'), $.number),
        seq('pan', $.signed_number),
        seq('by', choice('end', 'group', 'cut', 'stop', 'cancelled', 'edit', 'clock')),
      )),
    ),

    expect_midi: $ => seq(
      choice('sent', 'missing'),
      $.string,
      repeat1($.midi_byte),
      optional(seq('at', $.signed_number)),
    ),

    expect_media_session: $ => choice(
      seq(choice('has', 'missing'), $.string),
      seq(
        choice('owner', 'title', 'artist', 'album', 'artwork', 'playbackState'),
        '==',
        choice('none', $.string),
      ),
    ),

    expect_drag: $ => seq(
      $.string,
      choice(
        'none',
        seq('missing', $.string),
        seq('has', $.string, optional(seq('==', $.string)), optional(seq('name', $.string))),
      ),
    ),

    state_path: $ => seq(
      choice($.identifier, alias('state', $.identifier)),
      repeat(seq('.', choice($.index, $._field_name))),
    ),

    expect_sent_target: $ => seq(
      choice($.string, $.identifier),
      repeat(seq('.', choice($.index, $._field_name))),
    ),

    state_comparison: $ => choice(
      seq(choice('==', '!='), choice(seq('state', $.state_path), $.state_literal)),
      seq(choice('>=', '<='), choice(seq('state', $.state_path), $.signed_number)),
      seq('in', choice(seq('state', $.state_path), repeat1($.state_literal))),
    ),

    state_literal: $ => choice(
      $.signed_number,
      $.string,
      $.hex_color,
      $.template_string,
      $.boolean,
      $.none,
      seq('some', '(', $.state_literal, ')'),
      seq('[', commaSep($.state_literal), ']'),
      seq(
        choice($.identifier, alias('state', $.identifier)),
        '(',
        commaSep(seq($._field_name, '=', $.state_literal)),
        ')',
      ),
    ),

    json_value: $ => choice(
      $.json_object,
      $.json_array,
      $.string,
      $.signed_number,
      $.boolean,
      'null',
    ),

    json_object: $ => seq(
      '{',
      optional(commaSep1Strict(seq($.string, ':', $.json_value))),
      '}',
    ),

    json_array: $ => seq(
      '[',
      optional(commaSep1Strict($.json_value)),
      ']',
    ),

    // Lexical rules

    comment: _ => token(seq('//', /[^\r\n]*/)),

    signed_number: $ => seq(optional('-'), $.number),

    number: _ => token(/\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/),

    index: _ => token(/[0-9]+/),

    viewport: _ => token(/[0-9]+x[0-9]+/),

    midi_byte: _ => token(/[0-9A-Fa-f]{2}/),

    extension_key: _ => token(/[A-Za-z0-9_-]+\.[A-Za-z0-9_]+(?:#@?[A-Za-z0-9_./-]+)?/),

    boolean: _ => choice('true', 'false'),

    none: _ => 'none',

    hex_color: _ => token(/#(?:[0-9A-Fa-f]{8}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{3})/),

    string: $ => seq(
      '"',
      repeat(choice(
        $.escape_sequence,
        $.string_content,
      )),
      '"',
    ),

    string_content: _ => token.immediate(prec(1, /[^"\\\n]+/)),

    escape_sequence: _ => token.immediate(seq(
      '\\',
      choice(
        /[nt"\\`$]/,
        /u\{[0-9A-Fa-f]{1,6}\}/,
        /u[0-9A-Fa-f]{4}/,
        /[^\r\n]/,
      ),
    )),

    template_string: $ => seq(
      '`',
      repeat(choice(
        $.escape_sequence,
        $.template_substitution,
        alias($._template_chars, $.string_content),
      )),
      '`',
    ),

    template_substitution: $ => seq(
      '${',
      $._expression,
      '}',
    ),

    dashed_identifier: _ => token(/--[A-Za-z0-9_][A-Za-z0-9_-]*/),

    _uppercase_identifier: _ => token(prec(1, /[A-Z](?:[A-Za-z0-9_]|-[A-Za-z])*/)),

    identifier: _ => /[A-Za-z_](?:[A-Za-z0-9_]|-[A-Za-z])*/,

    _field_name: $ => choice(
      $.identifier,
      ...RESERVED_WORDS,
    ),
  },
});
