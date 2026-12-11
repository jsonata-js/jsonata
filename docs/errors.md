---
id: errors
title: Errors
sidebar_label: Errors
---

When an expression can't be compiled or evaluated, it raises an error. Each error has a code, which identifies it, and a message, which describes it. The codes are part of the language: the [conformance test suite](contributing#jsonata-conformance-test-suite) checks them, so they are the same in every implementation that passes it, although the messages, and the way that an error is reported to the application, can differ. [Embedding and Extending JSONata](embedding-extending) describes the error objects of the JavaScript library.

A few of the errors come from features of the JavaScript library, such as its [guardrails](guardrails), and are marked _JavaScript library_.

The first letter of the code gives the kind of error:

- __S__: [static errors](#static-errors)
- __T__: [type errors](#type-errors)
- __D__: [dynamic errors](#dynamic-errors)

In the messages below, placeholders such as `{{token}}` and `{{value}}` are replaced by the details of the error.

## Static errors

These are found when the expression is compiled, before it is evaluated.

### S0101

`String literal must be terminated by a matching quote`

For example, `"no closing quote`.

### S0102

`Number out of range: {{token}}`

A number literal is too large to be represented as a JSON number. For example, `10e1000`.

### S0103

`Unsupported escape sequence: \{{token}}`

A string literal contains a backslash that isn't one of the JSON escape sequences. For example, `"\y"`.

### S0104

`The escape sequence \u must be followed by 4 hex digits`

For example, `"\u12"`.

### S0105

`` Quoted property name must be terminated with a backquote (`) ``

For example, `` `no closing backquote ``.

### S0106

`Comment has no closing tag`

For example, `/* no closing tag`.

### S0107

`Template string must be terminated with {{value}}`

For example, `«Hello {FirstName}`.

### S0108

`A } in template string text must be escaped as \}`

See [Template string](other-operators#-template-string). For example, `«a}b»`.

### S0201

`Syntax error: {{token}}`

The parser reached the end of a complete expression but more of the expression follows. For example, `1 2`.

### S0202

`Expected {{value}}, got {{token}}`

The parser expected one token, such as a closing bracket, but found another. For example, `[1, 2)`.

### S0203

`Expected {{value}} before end of expression`

For example, `[1, 2`.

### S0204

`Unknown operator: {{token}}`

For example, `1 ! 2`.

### S0205

`Unexpected token: {{token}}`

The tokenizer produced a token that the parser doesn't recognise. This indicates a bug in JSONata.

### S0206

`Unknown expression type: {{token}}`

The parser produced an expression that it can't process. This indicates a bug in JSONata.

### S0207

`Unexpected end of expression`

For example, `1 =`.

### S0208

`Parameter {{value}} of function definition must be a variable name (start with $)`

For example, `function(x) { x }`.

### S0209

`A predicate cannot follow a grouping expression in a step`

A group-by must be the last part of a step, so it can't be followed by a predicate. To filter the grouped object, put the step in parentheses, e.g. `([1, 2, 3]{"n": $})[0]`. For example, `[1, 2, 3]{"n": $}[0]`.

### S0210

`Each step can only have one grouping expression`

For example, `Phone{type: number}{number: type}`.

### S0211

`The symbol {{token}} cannot be used as a unary operator`

For example, `= 1`.

### S0212

`The left side of := must be a variable name (start with $)`

For example, `x := 1`.

### S0213

`The literal value {{value}} cannot be used as a step within a path expression`

For example, `Address.5`.

### S0214

`The right side of {{token}} must be a variable name (start with $)`

See [`@` (Context variable binding)](path-operators#-context-variable-binding) and [`#` (Positional variable binding)](path-operators#-positional-variable-binding). For example, `Phone@p`.

### S0215

`A context variable binding must precede any predicates on a step`

For example, `Phone[0]@$p`.

### S0216

`A context variable binding must precede the 'order-by' clause on a step`

For example, `Phone^(type)@$p`.

### S0217

`The object representing the 'parent' cannot be derived from this expression`

The [parent operator](path-operators#-parent) `%` can only be used in a path that has navigated down through the parent it refers to. For example, `%`.

### S0219

`The symbol {{token}} cannot follow a grouping expression in a step`

A group-by must be the last part of a step, so it can't be followed by a [positional variable binding](path-operators#-positional-variable-binding) `#`, a [context variable binding](path-operators#-context-variable-binding) `@` or an [order-by](path-operators#---order-by) `^(...)`. To bind or sort the grouped object, put the step in parentheses, e.g. `([1, 2, 3]{"n": $})#$i`. For example, `[1, 2, 3]{"n": $}#$i`.

### S0301

`Empty regular expressions are not allowed`

For example, `$match("abc", //)`.

### S0302

`No terminating / in regular expression`

For example, `$match("abc", /b)`.

### S0401

`Type parameters can only be applied to functions and arrays`

See [Function signatures](programming#function-signatures). For example, `λ($x)<n<n>>{ $x }`.

### S0402

`Choice groups containing parameterized types are not supported`

For example, `λ($x)<(sa<n>)>{ $x }`.

### S0500

`Attempted to evaluate an expression containing syntax error(s)`

_JavaScript library._ An expression that was compiled with the `recover` option, and has syntax errors, was evaluated. For example, `1 +` compiled with `jsonata("1 +", {recover: true})`.

## Type errors

These are found during evaluation, when a value has a type that an operator or function doesn't accept.

### T0410

`Argument {{index}} of function {{token}} does not match function signature`

An argument has a type that the function's [signature](programming#function-signatures) doesn't allow. For example, `$uppercase(1)`.

### T0411

`Context value is not a compatible type with argument {{index}} of function {{token}}`

The function was called without the argument, so it took the context value instead, and the context value has a type that the argument doesn't allow. It is also raised when an argument has the wrong type, if the arguments would fit the function's signature with the context value in front of them: `5` can't be the separator of `$split("a", 5)`, but `"a"` and `5` can be the separator and the limit, so the call takes the context value as the string. For example, `[5].$uppercase()`.

### T0412

`Argument {{index}} of function {{token}} must be an array of {{type}}`

For example, `$join([1, 2], ",")`.

### T1003

`Key in object structure must evaluate to a string; got: {{value}}`

For example, `{1: "one"}`.

### T1005

`Attempted to invoke a non-function. Did you mean ${{token}}?`

A function name was written without its leading `$`. For example, `uppercase("x")`.

### T1006

`Attempted to invoke a non-function`

For example, `2()`.

### T1007

`Attempted to partially apply a non-function. Did you mean ${{token}}?`

For example, `substring(?, 0, 2)`.

### T1008

`Attempted to partially apply a non-function`

For example, `3(?)`.

### T1010

`The matcher function argument passed to function {{token}} does not return the correct object structure`

A function passed to `$split()`, `$match()`, `$contains()` or `$replace()` in place of a regular expression must return a match object, as a [regular expression](regex) does. For example, `$split("a b", $uppercase)`.

### T2001

`The left side of the {{token}} operator must evaluate to a number`

For example, `"5" - 1`.

### T2002

`The right side of the {{token}} operator must evaluate to a number`

For example, `1 + null`.

### T2003

`The left side of the range operator (..) must evaluate to an integer`

For example, `[1.5..3]`.

### T2004

`The right side of the range operator (..) must evaluate to an integer`

For example, `[1..10.5]`.

### T2006

`The right side of the function application operator ~> must be a function`

For example, `1 ~> 2`.

### T2007

`Type mismatch when comparing values {{value}} and {{value2}} in order-by clause`

Within an order-by, every value of a sort expression must be a number, or every value must be a string. For example, `[{"a": 1}, {"a": "x"}]^(a)`.

### T2008

`The expressions within an order-by clause must evaluate to numeric or string values`

For example, `[{"a": true}, {"a": false}]^(a)`.

### T2009

`The values {{value}} and {{value2}} either side of operator {{token}} must be of the same data type`

For example, `"32" < 42`.

### T2010

`The expressions either side of operator {{token}} must evaluate to numeric or string values`

For example, `3 >= true`.

### T2011

`The insert/update clause of the transform expression must evaluate to an object: {{value}}`

See [Transform](other-operators#-------transform). For example, `{"a": 1} ~> |$|5|`.

### T2012

`The delete clause of the transform expression must evaluate to a string or array of strings: {{value}}`

For example, `{"a": 1} ~> |$|{}, 5|`.

### T2013

`The transform expression clones the input object using the $clone() function.  This has been overridden in the current scope by a non-function.`

_JavaScript library._ A transform copies its input with a built-in function named `clone`. The host has replaced it, with `expression.assign()` or the evaluation bindings, by a value that isn't a function. For example, `{"a": 1} ~> |$|{"b": 2}|` after `expression.assign("clone", 5)`.

## Dynamic errors

These are found during evaluation, for other reasons.

### D1001

`Number out of range: {{value}}`

A calculation gave a number too large for JSON to represent, such as the result of an arithmetic operator or a function. It is also an error if an operand is an infinite number passed in from JavaScript. For example, `1e308 * 10`.

### D1002

`Cannot negate a non-numeric value: {{value}}`

For example, `-"5"`.

### D1003

`Cannot divide by zero: the right side of the {{token}} operator is 0`

The right side of `/` or `%` is zero, so the result isn't a number that JSON can represent. For example, `1 / 0`, `0 / 0` or `1 % 0`.

### D1004

`Regular expression matches zero length string`

For example, `$replace("abc", /x*/, "-")`.

### D1009

`Multiple key definitions evaluate to same key: {{value}}`

Two of the key/value pairs in an object constructor produced the same key.  In a group-by, the items that give the same key for one pair are grouped, but two different pairs can't give the same key, as in `Phone{type: number, "home": 1}`. For example, `{"a": 1, "a": 2}`.

### D1010

`Attempted to access the Javascript object prototype`

_JavaScript library._ A transform's location matched an object that the copy inherits from, such as `Object.prototype` returned by a host function, rather than an object in the copy. For example, `{} ~> |$getPrototype()|{"b": 2}|`, where the host function `$getPrototype()` returns `Object.prototype`.

### D1011

`Stack overflow. Check for non-terminating recursive function.  Consider rewriting as tail-recursive`

_JavaScript library._ The expression exceeded the `stack` limit. See [Configuring Guardrails](guardrails). For example, `($f := function($n) { $n = 0 ? 0 : 1 + $f($n - 1) }; $f(1000))` with the `stack` option set to 100.

### D1012

`Evaluation timeout after {{value}} milliseconds. Check for infinite loop`

_JavaScript library._ The expression ran for longer than the `timeout` limit. See [Configuring Guardrails](guardrails). For example, `($f := function($n) { $n = 0 ? 0 : $f($n - 1) }; $f(1e7))` with the `timeout` option set to 50.

### D1013

`Object property names starting with _jsonata_ are reserved for internal use: {{value}}`

_JavaScript library._ An object constructor tried to set one of the keys that the JavaScript library uses to mark functions: `_jsonata_lambda` and `_jsonata_function`. For example, `{"_jsonata_lambda": true}`.

### D1014

`The location in a transform expression can only match objects in the copy that is being transformed`

A transform's location matched an object that isn't part of the copy being transformed, such as the value of a variable, or a value that isn't an object, such as a string, when the update sets a property on it. For example, `($o := {"b": {}}; {"a": $o} ~> |$o.b|{"c": 1}|)`.

### D2005

`The left side of := must be a variable name (start with $)`

No longer raised. An expression that isn't a variable on the left of `:=` raises [S0212](#s0212) instead.

### D2014

`The size of the sequence allocated by the range operator (..) must not exceed 1e7.  Attempted to allocate {{value}}.`

See [`..` (Range)](numeric-operators#-range). For example, `[1..2e7]`.

### D2015

`The maximum sequence length of {{value}} was exceeded.`

_JavaScript library._ The expression created a sequence longer than the `sequence` limit. See [Configuring Guardrails](guardrails). For example, `[1..100]` with the `sequence` option set to 10.

### D2016

`The size of the string requested by the $pad function must not exceed 1e7.  Attempted to allocate {{value}}.`

For example, `$pad("x", 2e7)`.

### D3001

`Attempting to invoke string function on Infinity or NaN`

Infinity and NaN can't be cast to a string, because JSON can't represent them. Arithmetic doesn't make them ([D1001](#d1001), [D1003](#d1003)), so they come from JavaScript, in the input or the bindings. For example, `$string($x)`, where `$x` is `Infinity` in the bindings.

### D3010

`Second argument of replace function cannot be an empty string`

For example, `$replace("hello", "", "bye")`.

### D3011

`Fourth argument of replace function must evaluate to a positive number`

For example, `$replace("hello", "l", "L", -1)`.

### D3012

`Attempted to replace a matched string with a non-string value`

For example, `$replace("hello", /l/, function($m) { 4 })`.

### D3020

`Third argument of split function must evaluate to a positive number`

For example, `$split("a,b", ",", -1)`.

### D3030

`Unable to cast value to a number: {{value}}`

For example, `$number("five")`.

### D3040

`Third argument of match function must evaluate to a positive number`

For example, `$match("abc", /b/, -1)`.

### D3050

`The second argument of reduce function must be a function with at least two arguments`

For example, `$reduce([1, 2], function($x) { $x })`.

### D3060

`The sqrt function cannot be applied to a negative number: {{value}}`

For example, `$sqrt(-2)`.

### D3061

`The power function has resulted in a value that cannot be represented as a JSON number: base={{value}}, exponent={{exp}}`

For example, `$power(-2, 0.5)`.

### D3070

`The single argument form of the sort function can only be applied to an array of strings or an array of numbers.  Use the second argument to specify a comparison function`

For example, `$sort([{"a": 1}, {"a": 2}])`.

### D3080

`The picture string must only contain a maximum of two sub-pictures`

The picture strings of `$formatNumber()` follow the XPath [format-number](https://www.w3.org/TR/xpath-functions-31/#syntax-of-picture-string) rules, which errors D3080 to D3093 enforce. For example, `$formatNumber(20, "#;#;#")`.

### D3081

`The sub-picture must not contain more than one instance of the 'decimal-separator' character`

For example, `$formatNumber(20, "#.0.0")`.

### D3082

`The sub-picture must not contain more than one instance of the 'percent' character`

For example, `$formatNumber(20, "#0%%")`.

### D3083

`The sub-picture must not contain more than one instance of the 'per-mille' character`

For example, `$formatNumber(20, "#0‰‰")`.

### D3084

`The sub-picture must not contain both a 'percent' and a 'per-mille' character`

For example, `$formatNumber(20, "#0%‰")`.

### D3085

`The mantissa part of a sub-picture must contain at least one character that is either an 'optional digit character' or a member of the 'decimal digit family'`

For example, `$formatNumber(20, ".e0")`.

### D3086

`The sub-picture must not contain a passive character that is preceded by an active character and that is followed by another active character`

For example, `$formatNumber(42, "%%")`.

### D3087

`The sub-picture must not contain a 'grouping-separator' character that appears adjacent to a 'decimal-separator' character`

For example, `$formatNumber(20, "0,.e0")`.

### D3088

`The sub-picture must not contain a 'grouping-separator' at the end of the integer part`

For example, `$formatNumber(20, "0,")`.

### D3089

`The sub-picture must not contain two adjacent instances of the 'grouping-separator' character`

For example, `$formatNumber(20, "0,,0")`.

### D3090

`The integer part of the sub-picture must not contain a member of the 'decimal digit family' that is followed by an instance of the 'optional digit character'`

For example, `$formatNumber(20, "0#.e0")`.

### D3091

`The fractional part of the sub-picture must not contain an instance of the 'optional digit character' that is followed by a member of the 'decimal digit family'`

For example, `$formatNumber(20, "#0.#0e0")`.

### D3092

`A sub-picture that contains a 'percent' or 'per-mille' character must not contain a character treated as an 'exponent-separator'`

For example, `$formatNumber(20, "#0.0e0%")`.

### D3093

`The exponent part of the sub-picture must comprise only of one or more characters that are members of the 'decimal digit family'`

For example, `$formatNumber(20, "#0.0e0,0")`.

### D3100

`The radix of the formatBase function must be between 2 and 36.  It was given {{value}}`

For example, `$formatBase(100, 1)`.

### D3110

`The argument of the toMillis function must be an ISO 8601 formatted timestamp. Given {{value}}`

The timestamp isn't in the ISO 8601 format, or its date or time doesn't exist, as in `$toMillis("2018-02-30")`. For example, `$toMillis("yesterday")`.

### D3120

`Syntax error in expression passed to function eval: {{value}}`

For example, `$eval("1 +")`.

### D3121

`Dynamic error evaluating the expression passed to function eval: {{value}}`

For example, `$eval("1 + \"a\"")`.

### D3130

`Formatting or parsing an integer as a sequence starting with {{value}} is not supported by this implementation`

For example, `$formatInteger(5, "#")`.

### D3131

`In a decimal digit pattern, all digits must be from the same decimal group`

The last digit of the picture is a fullwidth zero, from a different decimal group. For example, `$formatInteger(12340, "##0０")`.

### D3132

`Unknown component specifier {{value}} in date/time picture string`

For example, `$fromMillis(0, "[q]")`.

### D3133

`The 'name' modifier can only be applied to months and days in the date/time picture string, not {{value}}`

For example, `$fromMillis(0, "[YN]")`.

### D3134

`The timezone integer format specifier cannot have more than four digits`

For example, `$fromMillis(0, "[Z010101]")`.

### D3135

`No matching closing bracket ']' in date/time picture string`

For example, `$fromMillis(0, "[Y")`.

### D3136

`The date/time picture string is missing specifiers required to parse the timestamp`

For example, `$toMillis("2018-22", "[Y]-[D]")`.

### D3137

`{{message}}`

`$error()` was called. The message is the one passed to it, or `$error() function evaluated` if none was. For example, `$error("Something went wrong")`.

### D3138

`The $single() function expected exactly 1 matching result.  Instead it matched more.`

For example, `$single([1, 2])`.

### D3139

`The $single() function expected exactly 1 matching result.  Instead it matched 0.`

For example, `$single([])`.

### D3140

`Malformed URL passed to ${{functionName}}(): {{value}}`

For example, `$decodeUrl("%")`.

### D3141

`{{message}}`

`$assert()` was called with a false condition. The message is the one passed to it, or `$assert() statement failed` if none was. For example, `$assert(1 = 2, "one is not two")`.

### D3142

`A width modifier in a date/time picture string cannot be greater than 100: {{value}}`

For example, `$fromMillis(0, "[Y,101]")`.

### D3143

`The timezone must be in the format ±HHMM or ±HH:MM, with hours from 00 to 23 and minutes from 00 to 59: {{value}}`

The timezone argument of `$fromMillis()` or `$now()` isn't in the format ±HHMM or ±HH:MM. For example, `$fromMillis(0, "[H01]", "Z")`.
