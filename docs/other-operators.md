---
id: other-operators
title: Other Operators
sidebar_label: Other Operators
---

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## `&` (Concatenation)

The string concatenation operator is used to join the string values of the operands into a single resultant string.  If either or both of the operands are not strings, then they are first cast to string using the rules of the `$string` function.

__Example__

`"Hello" & "World"` => `"HelloWorld"`

## `«...»` (Template string)

A template string builds a string from literal text and embedded expressions. It is enclosed in guillemets (`«` and `»`) or, equivalently, in double angle brackets (`<<` and `>>`), and each embedded expression is written in curly braces. Any expression can go inside the braces, including function calls, object constructors and other template strings. A sequence of expressions separated by `;` needs its own parentheses, e.g. `«{($x := 1; $x + 1)}»`.

The result is always a string. Each embedded value is cast to string using the same rules as the `&` operator, so a missing value gives an empty string. Empty braces `{}` add nothing.

A template string must be closed with the delimiter that matches the one it was opened with. Inside `«...»` the characters `<<` and `>>` are ordinary text, and inside `<<...>>` the guillemets are ordinary text. A `<<...>>` template ends at the first `>>`, so text that ends with `>` needs an escape, e.g. `<<<li>{Name}</li\>>>`.

The text supports the same backslash escapes as string literals. Use `\{` and `\}` for literal braces, and `\«`, `\»`, `\<` and `\>` for literal delimiters. An unescaped `}` in the text is an error.

__Examples__

- `«Hello {FirstName} {Surname}»` is the same as `"Hello " & FirstName & " " & Surname`
- `<<Hello {FirstName} {Surname}>>` is the same as `«Hello {FirstName} {Surname}»`
- `«{1 + 2} apples»` => `"3 apples"`
- `«{missing}»` => `""`
- `«\{literal\}»` => `"{literal}"`
- `<<a \>> b>>` => `"a >> b"`

On Windows, `«` and `»` can be typed with Alt+0171 and Alt+0187 on the numeric keypad. On a Mac with a US layout, use Option+\ and Option+Shift+\. On Linux, use the compose key followed by `<<` or `>>`. Alternatively, use `<<` and `>>`, which need no special keys.

## `? :` (Conditional)

The conditional ternary operator is used to evaluate one of two alternative expressions based on the result of a predicate (test) condition.  The operator takes the form:

`<test_expr> ? <expr_T> : <expr_F>`

The `<test_expr>` expression is first evaluated.  If it evaluates to Boolean `true`, then the operator returns the result of evaluating the `<expr_T>` expression.  Otherwise it returns the result of evaluating the `<expr_F>` expression. If `<test_expr>` evaluates to a non-Boolean value, then the value is first cast to Boolean using the rules of the `$boolean` function.

__Example__

`Price < 50 ? "Cheap" : "Expensive"`

## `?:` (Default/Elvis)

The default (or "elvis") operator returns the left-hand side if it has an effective Boolean value of `true`, otherwise it returns the right-hand side. This is useful for providing fallback values when an expression may evaluate to a value with an effective Boolean value of `false` (such as `null`, `false`, `0`, `''`, or `undefined`).

__Syntax__

`<expr1> ?: <expr2>`

__Example__

`foo.bar ?: 'default'` => `'default'` (if `foo.bar` is evaluates to Boolean `false`)

## `??` (Coalescing)

The coalescing operator returns the left-hand side if it is defined (not `undefined`), otherwise it returns the right-hand side. This is useful for providing fallback values only when the left-hand side is missing or not present (empty sequence), but not for other values with an effective Boolean value of `false` like `0`, `false`, or `''`.

__Syntax__

`<expr1> ?? <expr2>`

__Example__

`foo.bar ?? 42` => `42` (if `foo.bar` is undefined)

`foo.bar ?? 'default'` => `'default'` (if `foo.bar` is undefined)

`0 ?? 1` => `0`

`'' ?? 'fallback'` => `''`

## `:=` (Variable binding)

The variable binding operator is used to bind the value of the RHS to the variable name defined on the LHS.  The variable binding is scoped to the current block and any nested blocks.  It is an error if the LHS is not a `$` followed by a valid variable name.

__Examples__

- `$five := 5`
- `$square := function($n) { $n * $n }`

## `~>` (Chain)

The function chaining operator is used in the situations where multiple nested functions need to be applied to a value, while making it easy to read. The value on the LHS is evaluated, then passed into the function on the RHS as its first argument.  If the function has any other arguments, then these are passed to the function in parenthesis as usual.  It is an error if the RHS is not a function, or an expression that evaluates to a function.

__Examples__

`$uppercase($substringBefore($substringAfter(Customer.Email, "@"), "."))`

and

`$sum(Account.Order.Product.(Price * Quantity))`

can be more clearly written:

`Customer.Email ~> $substringAfter("@") ~> $substringBefore(".") ~> $uppercase()`

and

`Account.Order.Product.(Price * Quantity) ~> $sum()`

This operator can also be used in a more abstract form to define new functions based on a combination of existing functions.  In this form, there is no value passed in on the LHS of the first function in the chain.

For example, the expression

```
(
  $uppertrim := $trim ~> $uppercase;
  $uppertrim("   Hello    World   ")
)
```

=> `"HELLO WORLD"`

creates a new function `$uppertrim` that performs `$trim` followed by `$uppercase`.


## `... ~> | ... | ... |` (Transform)

The object transform operator is used to modify a copy of an object structure using a pattern/action syntax to target specific modifications while keeping the rest of the structure unchanged.

The syntax has the following structure:

`head ~> | location | update [, delete] |`

where

- `head` evaluates to the object that is to be copied and transformed
- `location` evaluates to the part(s) within the copied object that are to be updated. The `location` expression is evaluated relative to the result of `head`. The result of evaluating `location` must be an object or array of objects, which must be part of the copy.  It is an error (`D1014`) if `location` evaluates to a function, or to an object that isn't part of the copy, such as one that it selects using `$$`.
- `update` evaluates to an object that is merged into the object matched by each `location`. `update` is evaluated relative to the result of `location` and if `location` matched multiple objects, then the update gets evaluated for each one of these. The result of (each) update is merged into the result of `location`.
- `delete` (optional) evaluates to a string or an array of strings. Each string is the name of the name/value pair in each object matched by `location` that is to be removed from the resultant object.

The `~>` operator is the operator for function chaining and passes the value on the left hand side to the function on the right hand side as its first argument. The expression on the right hand side must evaluate to a function, hence the `|...|...|` syntax generates a function with one argument.

Example:

`| Account.Order.Product | {'Price': Price * 1.2} |`

defines a transform that will return a deep copy the object passed to it, but with the `Product` object modified such that its `Price` property has had its value increased by 20%. The first part of the expression is the path location that specifies all of the objects within the overall object to change, and the second part defines an object that will get merged into the object(s) matched by the first part. The merging semantics is the same as that of the `$merge()` function.

This transform definition syntax creates a JSONata function which you can either assign to a variable and use multiple times, or invoke inline.
Example:

`payload ~> |Account.Order.Product|{'Price': Price * 1.2}|`

or:

`$increasePrice := |Account.Order.Product|{'Price': Price * 1.2}|`

This also has the benefit that multiple transforms can be chained together for more complex transformations.

In common with `$merge()`, multiple changes (inserts or updates) can be made to an object.
Example:

`|Account.Order.Product|{'Price': Price * 1.2, 'Total': Price * Quantity}|`

Note that the Total will be calculated using the original price, not the modified one (JSONata is declarative not imperative).

Properties can also be removed from objects.  This is done using the optional `delete` clause which specifies the name(s) of the properties to delete.
Example:

`$ ~> |Account.Order.Product|{'Total': Price * Quantity}, ['Price', 'Quantity']|`

This copies the input, but for each `Product` it inserts a Total and removes the `Price` and `Quantity` properties.

