[
  (component_declaration)
  (members_declaration)
  (shape_declaration)
  (enum_declaration)
  (style_declaration)
  (decoration_declaration)
  (atom_declaration)
  (keyframes_declaration)
  (theme_declaration)
  (routes_declaration)
  (route_entry)
  (font_declaration)
  (source_declaration)
  (props_section)
  (inject_section)
  (provide_section)
  (params_section)
  (parts_section)
  (action_declaration)
  (task_declaration)
  (sequence_declaration)
  (view_section)
  (if_statement)
  (else_statement)
  (match_statement)
  (match_case_statement)
  (match_else_statement)
  (view_if)
  (view_else)
  (view_for)
  (view_match)
  (view_match_case)
  (view_match_else)
  (component_instance)
  (element)
  (part_block)
  (state_block)
  (media_block)
  (test_declaration)
  (property_declaration)
  (perf_block)
  (answer_stream_step)
  (list_literal)
  (match_expression)
  (argument_list)
  (named_argument_list)
  (parenthesized_expression)
  (json_object)
  (json_array)
] @indent.begin

[
  (else_if_statement)
  (else_statement)
  (view_else_if)
  (view_else)
] @indent.branch

[
  ")"
  "]"
  "}"
] @indent.branch @indent.end

(comment) @indent.ignore
