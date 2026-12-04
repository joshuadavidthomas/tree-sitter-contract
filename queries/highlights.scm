; Comments
(comment) @comment

; Literals
(string) @string
(template_string) @string
(escape_sequence) @string.escape
(hex_color) @string.special
(number) @number
(index) @number
(viewport) @number
(midi_byte) @number
(boolean) @boolean
(none) @constant.builtin
"null" @constant.builtin

; Template interpolation
(template_substitution
  "${" @punctuation.special
  "}" @punctuation.special)

; Top-level declaration keywords
[
  "component"
  "members"
  "shape"
  "enum"
  "style"
  "decoration"
  "atom"
  "keyframes"
  "timeline"
  "color-profile"
  "theme"
  "source"
  "font"
  "sound"
  "routes"
  "test"
  "always"
  "after"
  "never"
  "refuses"
] @keyword

"fn" @keyword.function

[
  "use"
  "from"
] @keyword.import

; Component section & member keywords
[
  "props"
  "inject"
  "provide"
  "slot"
  "params"
  "parts"
  "view"
  "state"
  "derive"
  "resource"
  "mutation"
  "action"
  "task"
  "sequence"
  "tool"
  "persist"
  "window"
  "mount"
  "queue"
  "parallel"
  "refreshes"
  "then"
  "transient"
  "keep"
  "with"
  "as"
  "let"
  "send"
  "refresh"
  "children"
  "tab"
  "reads"
  "writes"
  "destroys"
  "additive"
  "idempotent"
  "closed"
  "returns"
  "fails"
  "available"
  "on"
  "italic"
  "play"
] @keyword

; Control flow keywords
[
  "if"
  "else"
  "match"
  "case"
] @keyword.conditional

(resource_when_clause "when" @keyword.conditional)
(gate_clause "when" @keyword.conditional)
(tool_clause "when" @keyword.conditional)

[
  "for"
  "in"
  "key"
] @keyword.repeat

; Logical operators
[
  "and"
  "or"
  "not"
] @keyword.operator

; Symbolic operators
[
  "=="
  "!="
  "<="
  ">="
  "&&"
  "||"
  "=>"
  "="
  "+"
  "-"
  "*"
  "/"
  "%"
  "<"
  ">"
  "!"
  "?"
  ":"
] @operator

; Punctuation
[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ","
  "."
] @punctuation.delimiter

"@media" @keyword.directive

; Test step keywords
(tap_step "tap" @keyword)
(type_step "type" @keyword)
(scroll_step "scroll" @keyword)
(pick_step "pick" @keyword)
(presence_step "presence" @keyword)
(authorize_step "authorize" @keyword)
(rotate_step "rotate" @keyword)
(fold_step "fold" @keyword)
(background_step "background" @keyword)
(clock_step "clock" @keyword)
(size_step ["size" "resize"] @keyword)
(epoch_step "epoch" @keyword)
(time_zone_step "time-zone" @keyword)
(locale_step "locale" @keyword)
(at_step "at" @keyword)
(signed_in_step "signed-in" @keyword)
(secret_step "secret" @keyword)
(stored_step "stored" @keyword)
(seed_step "seed" @keyword)
(fresh_step "fresh" @keyword)
(before_data_step ["before" "data"] @keyword)
(pass_step "pass" @keyword)
(fail_step "fail" @keyword)
(drop_stream_step ["drop" "stream"] @keyword)
(hold_release_step ["hold" "release"] @keyword)
(answer_source_step ["answer" "source"] @keyword)
(answer_stream_step ["answer" "stream"] @keyword)
(answer_fetch_step ["answer" "fetch"] @keyword)
(prefer_step "prefer" @keyword)
(request_step "request" @keyword)
(simple_control_step ["reload" "close" "back"] @keyword)
(session_step "session" @keyword)
(perf_block "perf" @keyword)
(screenshot_step "screenshot" @keyword)
(expect_step "expect" @keyword)
(property_expect "expect" @keyword)
(property_frame ["only" "writes" "command"] @keyword)

; Types
(primitive_type) @type.builtin
(type_identifier) @type
(option_type "option" @type.builtin)
(enum_type "enum" @type.builtin)

; Declaration names
(component_declaration
  name: (identifier) @type)
(members_declaration
  name: (identifier) @type)
(shape_declaration
  name: (identifier) @type)
(enum_declaration
  name: (identifier) @type)
(style_declaration
  name: (identifier) @type)
(decoration_declaration
  name: (identifier) @type)
(atom_declaration
  name: (identifier) @type)
(keyframes_declaration
  name: (identifier) @type)
(timeline_declaration
  name: (identifier) @type)
(color_profile_declaration
  name: (dashed_identifier) @type)
(use_specifier
  name: (identifier) @type)
(use_specifier
  alias: (identifier) @type)

(function_declaration
  name: (identifier) @function)
(source_declaration
  name: (identifier) @function)
(action_declaration
  name: (identifier) @function)
(task_declaration
  name: (identifier) @function)
(sequence_declaration
  name: (identifier) @function)
(tool_declaration
  name: (identifier) @function)

(routes_declaration
  name: (identifier) @variable)
(route_entry
  name: (identifier) @label)

(state_declaration
  name: (identifier) @variable)
(derive_declaration
  name: (identifier) @variable)
(resource_declaration
  name: (identifier) @variable)
(mutation_declaration
  name: (identifier) @variable)
(let_statement
  name: (identifier) @variable)

; Parameters
(typed_parameter
  name: (identifier) @variable.parameter)
(action_parameter
  name: (identifier) @variable.parameter)
(arrow_parameters
  (identifier) @variable.parameter)
(arrow_function
  parameters: (identifier) @variable.parameter)

; Fields & properties
(field_declaration
  name: _ @property)
(param_declaration
  name: _ @property
  kind: (identifier) @type)
(param_attribute
  name: _ @attribute)
(part_declaration
  name: _ @property)
(theme_entry
  name: _ @property)
(member_expression
  property: (property_identifier) @property)
(named_argument
  name: _ @variable.parameter)

; Pseudo-elements and pseudo-states
(part_block
  name: (part_name) @attribute)
(state_block
  name: (state_name) @attribute)
(keyframe_selector) @constant

; View components & tags
(component_instance
  name: (type_identifier) @type)

(element
  tag: (identifier) @tag)

; Built-in view tags
(element
  tag: (identifier) @tag.builtin
  (#any-of? @tag.builtin
    "view" "box" "column" "row" "spacer" "dialog" "hr" "main" "header" "nav"
    "section" "footer" "article" "aside" "p" "ul" "ol" "li" "blockquote"
    "strong" "em" "table" "caption" "thead" "tbody" "tfoot" "tr" "th" "td"
    "dl" "dt" "dd" "list" "scroll" "text" "button" "link" "textarea" "input"
    "canvas" "iframe" "video" "audio" "image" "svg" "symbol" "marker" "mask"
    "pattern" "foreignObject" "filter" "feBlend" "feColorMatrix"
    "feComponentTransfer" "feComposite" "feConvolveMatrix"
    "feDiffuseLighting" "feDisplacementMap" "feDropShadow" "feFlood"
    "feFuncR" "feFuncG" "feFuncB" "feFuncA" "feGaussianBlur" "feMerge"
    "feMergeNode" "feMorphology" "feOffset" "feSpecularLighting" "feTile"
    "feTurbulence" "feDistantLight" "fePointLight" "feSpotLight" "tspan"
    "defs" "linearGradient" "radialGradient" "stop" "use" "clipPath" "g"
    "path" "polyline" "polygon" "circle" "ellipse" "line" "rect" "select"
    "option" "progress" "time" "head" "h1" "h2" "h3" "h4" "h5" "h6"))

; Attributes
(attribute
  name: _ @attribute)
(boolean_attribute) @attribute
(vendor_attribute_name) @attribute
(data_attribute_name) @attribute
(platform_attribute_name
  platform: (identifier) @keyword
  name: _ @attribute)

; Event handler attributes
(attribute
  name: (identifier) @function.builtin
  (#any-of? @function.builtin
    "press" "change" "input" "cancel" "close" "toggle" "select" "hover"
    "focus" "blur" "focusin" "focusout" "key" "keycapture" "keyup" "submit"
    "load" "message" "contextmenu" "delete" "dblclick" "refresh" "scroll"
    "scrollend" "scrolldragstart" "scrolldragend" "pan" "panrelease" "pinch"
    "pinchrelease" "loadedmetadata" "durationchange" "fullscreenchange"
    "enterpictureinpicture" "leavepictureinpicture"
    "pictureinpictureerror" "timeupdate" "play" "playing" "pause" "ended"
    "waiting" "seeking" "seeked" "ratechange" "volumechange" "error"
    "canplay" "seekbackward" "seekforward" "seekto" "previoustrack"
    "nexttrack" "stop" "navigate" "historyswipe" "currententrychange"
    "navigatesuccess" "navigateerror" "newwindow" "download" "capture"
    "userpromptopened" "heightrelease" "transformgeometry"
    "transformrelease" "reorderdrop" "reordertargetchange" "reachstart"
    "reachend" "beforeunload" "midimessage" "beforeinput" "copy" "cut"
    "drop" "dragenter" "dragover" "dragleave" "dragstart" "dragend"
    "atompress" "paste" "pointerdown" "pointermove" "pointerup"
    "pointercancel" "resize" "intersect" "selectionchange" "wheel" "swipe"))

; Function, method, and command calls
(call_expression
  function: (identifier) @function.call)
(method_call_expression
  method: (property_identifier) @function.method.call)
(command_statement
  name: (identifier) @function.call)
(resource_declaration
  source: (identifier) @function.call)
(resource_else_clause
  source: (identifier) @function.call)
(send_statement
  source: (identifier) @function.call)
(some_expression
  "some" @function.builtin)

; Task timer entries (`every(frame, action)`)
(task_entry
  kind: _ @function.builtin)
(task_entry
  kind: "every"
  arguments: (argument_list
    .
    (identifier) @constant.builtin
    (#eq? @constant.builtin "frame")))

; Built-in host commands
((command_statement
  name: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "blur" "cancelReorder" "captureScreenshot" "close" "copyText"
    "deliveryActivate" "deliveryCheck" "exitFullscreen" "fastSeek" "focus"
    "format" "haptic" "hidePopover" "hideWindow" "load" "navigate" "observe"
    "observeAttributes" "observeError" "observeFeedback" "openDevTools"
    "openURL" "playSound" "playSounds" "requestMIDIAccess"
    "requestPermission" "postMessage" "preventDefault" "relaunch" "reload"
    "removeAllRanges" "requestFullscreen" "requestPictureInPicture"
    "exitPictureInPicture" "saveFile" "scrollBy" "scrollIntoView"
    "selectText" "sendMIDI" "setAspectRatio" "setBounds" "setMode"
    "setRangeText" "setPageZoom" "setRootFontSize" "setLocale" "setScheme"
    "setSelectionRange" "setSounds" "setWindowAlwaysOnTop"
    "setWindowIgnoreMouseEvents" "setWindowOpacity" "share"
    "showDirectoryPicker" "showFile" "showModal" "showOpenFilePicker"
    "showPicker" "showPopover" "showSaveFilePicker"
    "startTrace_EXPERIMENTAL" "startViewTransition" "stopLoading"
    "stopPropagation" "stopSounds" "stopTrace_EXPERIMENTAL" "togglePopover"
    "traverseHistory"))

((call_expression
  function: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "blur" "cancelReorder" "captureScreenshot" "close" "copyText"
    "deliveryActivate" "deliveryCheck" "exitFullscreen" "fastSeek" "focus"
    "format" "haptic" "hidePopover" "hideWindow" "load" "navigate" "observe"
    "observeAttributes" "observeError" "observeFeedback" "openDevTools"
    "openURL" "playSound" "playSounds" "requestMIDIAccess"
    "requestPermission" "postMessage" "preventDefault" "relaunch" "reload"
    "removeAllRanges" "requestFullscreen" "requestPictureInPicture"
    "exitPictureInPicture" "saveFile" "scrollBy" "scrollIntoView"
    "selectText" "sendMIDI" "setAspectRatio" "setBounds" "setMode"
    "setRangeText" "setPageZoom" "setRootFontSize" "setLocale" "setScheme"
    "setSelectionRange" "setSounds" "setWindowAlwaysOnTop"
    "setWindowIgnoreMouseEvents" "setWindowOpacity" "share"
    "showDirectoryPicker" "showFile" "showModal" "showOpenFilePicker"
    "showPicker" "showPopover" "showSaveFilePicker"
    "startTrace_EXPERIMENTAL" "startViewTransition" "stopLoading"
    "stopPropagation" "stopSounds" "stopTrace_EXPERIMENTAL" "togglePopover"
    "traverseHistory"))

; Uppercase identifiers in expression position (constructors / shapes / styles)
((identifier) @type
  (#match? @type "^[A-Z]"))
