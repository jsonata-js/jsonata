---
id: other-operators
title: Other Operators
sidebar_label: Other Operators
---

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## `&` (Concatenation)

The string concatenation operator is used to join the string values of the operands into a single resultant string.  If either or both of the operands are not strings, then they are first cast to string using the rules of the [`$string()`](string-functions#string) function.  An [undefined](simple#undefined) operand (e.g. a path that matches nothing) is treated as an empty string, so the result is always a string.

`&` has the same [precedence](operator-precedence) as `+` and `-`, so a calculation in a concatenation needs parentheses: `"Total: " & 1 + 2` is an error.

__Examples__

- `"Hello" & "World"` => `"HelloWorld"`
- `"Age: " & Age` => `"Age: 28"`
- `"Hello" & Other.Nothing` => `"Hello"`
- `[1, 2] & 3` => `"[1,2]3"`
- `"Total: " & (1 + 2)` => `"Total: 3"`

## `«...»` (Template string)

A template string builds a string from literal text and embedded expressions. It is enclosed in guillemets (`«` and `»`) or, equivalently, in double angle brackets (`<<` and `>>`), and each embedded expression is written in curly braces. Any expression can go inside the braces, including function calls, object constructors and other template strings. A sequence of expressions separated by `;` needs its own parentheses, e.g. `«{($x := 1; $x + 1)}»`.

The result is always a string. Each embedded value is cast to string using the same rules as the [`&`](#-concatenation) operator, so an undefined value gives an empty string. Empty braces `{}` add nothing.

Inside `«...»` the characters `<<` and `>>` are ordinary text, and inside `<<...>>` the guillemets are ordinary text. A `<<...>>` template ends at the first `>>`, so text that ends with `>` needs an escape, e.g. `<<<li>{Name}</li\>>>`.

The text supports the same backslash escapes as [string literals](syntax#strings). Use `\{` and `\}` for literal braces, and `\«`, `\»`, `\<` and `\>` for literal delimiters.

It is an error if a template string isn't closed with the delimiter that matches the one it was opened with ([S0107](errors#s0107)), or if its text contains an unescaped `}` ([S0108](errors#s0108)).

On Windows, `«` and `»` can be typed with Alt+0171 and Alt+0187 on the numeric keypad. On a Mac with a US layout, use Option+\ and Option+Shift+\. On Linux, use the compose key followed by `<<` or `>>`. Alternatively, use `<<` and `>>`, which need no special keys.

__Examples__

- `«Hello {FirstName} {Surname}»` is the same as `"Hello " & FirstName & " " & Surname`
- `<<Hello {FirstName} {Surname}>>` is the same as `«Hello {FirstName} {Surname}»`
- `«{1 + 2} apples»` => `"3 apples"`
- `«{missing}»` => `""`
- `«\{literal\}»` => `"{literal}"`
- `<<a \>> b>>` => `"a >> b"`

## `? :` (Conditional)

The conditional ternary operator is used to evaluate one of two alternative expressions based on the result of a predicate (test) condition.  The operator takes the form:

`<test_expr> ? <expr_T> : <expr_F>`

The `<test_expr>` expression is evaluated first, and if it isn't a Boolean, it is cast to a Boolean using the rules of the [`$boolean()`](boolean-functions#boolean) function.  If the result is `true`, the operator returns the result of evaluating the `<expr_T>` expression.  Otherwise it returns the result of evaluating the `<expr_F>` expression.  Only the expression that is chosen is evaluated.

The `: <expr_F>` part is optional.  If it is left out and `<test_expr>` is not `true`, the result is undefined.

Conditionals can be chained, as in `<test1> ? <expr1> : <test2> ? <expr2> : <expr3>`.  See [Operator Precedence](operator-precedence) for how far `<expr_T>` and `<expr_F>` extend.

[Conditional logic](conditional-logic) compares this operator with `?:` and `??`.

__Examples__

- `Price < 50 ? "Cheap" : "Expensive"`
- `Account.Order.Product.(Price < 30 ? "Cheap" : "Expensive")` => `["Expensive", "Cheap", "Expensive", "Expensive"]`
- `Account.Order.Product.(Price < 30 ? "Cheap")` => `"Cheap"`
- `Account.Order.Product.(Price < 30 ? "Cheap" : Price < 100 ? "Moderate" : "Expensive")` => `["Moderate", "Cheap", "Moderate", "Expensive"]`

## `?:` (Default/Elvis)

The default (or "elvis") operator returns the LHS if it has an effective Boolean value of `true`, otherwise it returns the RHS. This is useful for providing fallback values when an expression may evaluate to a value with an effective Boolean value of `false` (such as `null`, `false`, `0`, `''`, or `undefined`).

The effective Boolean value is given by the rules of the [`$boolean()`](boolean-functions#boolean) function, so an empty array or object, an array whose members all cast to `false` (such as `[0]`), and a function also give the RHS.  When the LHS is returned, it is returned as it is, not cast to a Boolean.  [Which to use](conditional-logic#which-to-use) compares it with `??`.

__Syntax__

`<expr1> ?: <expr2>`

__Examples__

- `foo.bar ?: 'default'` => `'default'` (if `foo.bar` has an effective Boolean value of `false`)
- `'hello' ?: 42` => `'hello'`
- `0 ?: 42` => `42`
- `[0] ?: 42` => `42`
- `Other.Misc ?: 'none'` => `'none'`

## `??` (Coalescing)

The coalescing operator returns the LHS if it is defined, otherwise it returns the RHS. This is useful for providing fallback values only when the LHS is undefined (e.g. a path that matches nothing), but not for other values with an effective Boolean value of `false` like `0`, `false`, `''` or `null`.  [Which to use](conditional-logic#which-to-use) compares it with `?:`.

__Syntax__

`<expr1> ?? <expr2>`

__Examples__

- `foo.bar ?? 42` => `42` (if `foo.bar` is undefined)
- `foo.bar ?? 'default'` => `'default'` (if `foo.bar` is undefined)
- `0 ?? 1` => `0`
- `'' ?? 'fallback'` => `''`
- `Other.Misc ?? 'none'` => `null`
- `Other.Nothing ?? 'none'` => `'none'`

## `:=` (Variable binding)

The variable binding operator is used to bind the value of the RHS to the variable name defined on the LHS.  The result is the value that is bound, so a value can be bound to more than one variable at once, as in `$a := $b := 5`.

The variable binding is scoped to the current [block](composition#parenthesized-expressions-and-blocks) and any nested blocks.  A variable can be bound again later in the same block.  A binding in a nested block applies only within that block, and hides any binding of the same name outside it, even if the value bound is undefined.  See [Variables and scope](variables) for the rules.

It is an error if the LHS is not a `$` followed by a valid variable name ([S0212](errors#s0212)).

__Examples__

- `$five := 5` => `5`
- `$square := function($n) { $n * $n }`
- `($five := 5; $five * 2)` => `10`
- `($a := 5; $a := $a + 2; $a)` => `7`
- `($x := "outer"; ($x := "inner"); $x)` => `"outer"`
- `($x := "outer"; ($x := Other.Nothing; $x))` => `undefined`

## `~>` (Chain)

The function chaining operator is used in the situations where multiple nested functions need to be applied to a value, while making it easy to read. The value on the LHS is evaluated, then passed into the function on the RHS as its first argument.

The RHS can be a function call without its first argument, such as `$join(", ")`, in which case any other arguments are passed in the parentheses as usual.  It can also be an expression that evaluates to a function, such as `$uppercase`, in which case the function is invoked with the LHS as its only argument.  The LHS is passed even if it is undefined, so `Other.Nothing ~> $uppercase()` is the same as `$uppercase(Other.Nothing)`.

It is an error if the RHS is not a function call or an expression that evaluates to a function ([T2006](errors#t2006)).

__Examples__

`$uppercase($substringBefore($substringAfter(Customer.Email, "@"), "."))`

and

`$sum(Account.Order.Product.(Price * Quantity))`

can be more clearly written:

`Customer.Email ~> $substringAfter("@") ~> $substringBefore(".") ~> $uppercase()`

and

`Account.Order.Product.(Price * Quantity) ~> $sum()`

Some results:

- `Account.Order.Product.(Price * Quantity) ~> $sum()` => `336.36`
- `Account.Order.OrderID ~> $join(", ")` => `"order103, order104"`
- `FirstName ~> $uppercase` => `"FRED"`
- `42 ~> "hello"` => error [T2006](errors#t2006)

This operator can also be used in a more abstract form to define new functions based on a combination of existing functions.  In this form, there is no value passed in on the LHS of the first function in the chain.  If the LHS evaluates to a function and the RHS is not written as a function call, the result is a new function: `$f ~> $g` is the same as `function($x) { $g($f($x)) }`.

For example, the expression

```
(
  $uppertrim := $trim ~> $uppercase;
  $uppertrim("   Hello    World   ")
)
```

=> `"HELLO WORLD"`

creates a new function `$uppertrim` that performs [`$trim()`](string-functions#trim) followed by [`$uppercase()`](string-functions#uppercase).


## `... ~> | ... | ... |` (Transform)

The object transform operator is used to modify a copy of an object structure using a pattern/action syntax to target specific modifications while keeping the rest of the structure unchanged.

The syntax has the following structure:

`head ~> | location | update [, delete] |`

where

- `head` evaluates to the object (or array) that is to be copied and transformed.  The transform makes a deep copy of it and changes only the copy, so `head` itself is not changed.
- `location` evaluates to the part(s) within the copied object that are to be updated. The `location` expression is evaluated relative to the copy of `head`. The result of evaluating `location` must be an object or array of objects, which must be part of the copy.  If `location` matches nothing, the copy is returned unchanged.  It is an error if `location` evaluates to a function, to a value that isn't an object, such as a string or a number, when `update` sets a property on it, or to an object that isn't part of the copy, such as one that it selects using `$$` or a variable ([D1014](errors#d1014)).  It is also an error if it evaluates to an object that the copy inherits from, such as `Object.prototype` returned by a host function ([D1010](errors#d1010)).
- `update` evaluates to an object that is merged into each object matched by `location`.  It is evaluated relative to each of those objects in turn, so if `location` matched multiple objects, then the update gets evaluated for each one of these.  If it is undefined, nothing is merged.  It is an error if `update` evaluates to a value that is not an object, such as an array ([T2011](errors#t2011)).
- `delete` (optional) evaluates to a string or an array of strings. Each string is the name of a property to be removed from each object matched by `location`.  If it is undefined, nothing is removed.  It is an error if it evaluates to any other value ([T2012](errors#t2012)).

The `~>` operator is the operator for [function chaining](#-chain) and passes the value on the LHS to the function on the RHS as its first argument. The expression on the RHS must evaluate to a function, hence the `|...|...|` syntax generates a function with one argument.  The function returns the changed copy.  If its argument is undefined (e.g. `head` is a path that matches nothing), it returns undefined.

It is an error if the argument of the function is not an object or an array ([T0410](errors#t0410)).  It is also an error if the host has replaced the function that makes the copy with a value that is not a function ([T2013](errors#t2013)); an expression can't cause this error.

Example:

`| Account.Order.Product | {'Price': Price * 1.2} |`

defines a transform that will return a deep copy of the object passed to it, but with each `Product` object modified such that its `Price` property has had its value increased by 20%. The first part of the expression is the path location that specifies all of the objects within the overall object to change, and the second part defines an object that will get merged into the object(s) matched by the first part. The merging semantics are the same as those of the [`$merge()`](object-functions#merge) function.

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

__Examples__

- `{'a': {'b': 1}} ~> |a|{'c': b + 1}|` => `{"a": {"b": 1, "c": 2}}`
- `{'a': {'b': 1}} ~> |a|{'b': 2, 'c': b}|` => `{"a": {"b": 2, "c": 1}}`
- `{'a': {'b': 1, 'c': 2}} ~> |a|{}, 'c'|` => `{"a": {"b": 1}}`
- `{'a': {'b': 1}} ~> |x|{'c': 1}|` => `{"a": {"b": 1}}`
- `[{'b': 1}, {'b': 2}] ~> |$|{'c': b * 10}|` => `[{"b": 1, "c": 10}, {"b": 2, "c": 20}]`
- `Other.Nothing ~> |a|{'c': 1}|` => `undefined`
- `{'a': {'b': 1}} ~> |a|[1]|` => error [T2011](errors#t2011)
- `{'a': {'b': 1}} ~> |a|{}, 5|` => error [T2012](errors#t2012)

