; Scopes
[
  (source_file)
  (component_declaration)
  (members_declaration)
  (function_declaration)
  (action_declaration)
  (statement_block)
  (view_for)
  (view_match_case)
  (match_case_statement)
  (match_arm)
  (arrow_function)
] @local.scope

; Definitions
(component_declaration
  name: (identifier) @local.definition)
(shape_declaration
  name: (identifier) @local.definition)
(enum_declaration
  name: (identifier) @local.definition)
(style_declaration
  name: (identifier) @local.definition)
(decoration_declaration
  name: (identifier) @local.definition)
(atom_declaration
  name: (identifier) @local.definition)
(keyframes_declaration
  name: (identifier) @local.definition)
(timeline_declaration
  name: (identifier) @local.definition)
(function_declaration
  name: (identifier) @local.definition)
(source_declaration
  name: (identifier) @local.definition)
(use_specifier
  name: (identifier) @local.definition)
(use_specifier
  alias: (identifier) @local.definition)
(state_declaration
  name: (identifier) @local.definition)
(derive_declaration
  name: (identifier) @local.definition)
(resource_declaration
  name: (identifier) @local.definition)
(mutation_declaration
  name: (identifier) @local.definition)
(action_declaration
  name: (identifier) @local.definition)
(task_declaration
  name: (identifier) @local.definition)
(sequence_declaration
  name: (identifier) @local.definition)
(let_statement
  name: (identifier) @local.definition)
(typed_parameter
  name: (identifier) @local.definition)
(action_parameter
  name: (identifier) @local.definition)
(arrow_parameters
  (identifier) @local.definition)
(arrow_function
  parameters: (identifier) @local.definition)
(view_for
  item: (identifier) @local.definition)
(view_for
  index: (identifier) @local.definition)
(resource_each_clause
  item: (identifier) @local.definition)
(match_pattern
  binding: (identifier) @local.definition)

; References
(identifier) @local.reference
