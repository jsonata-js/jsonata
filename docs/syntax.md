---
id: syntax
title: Syntax
sidebar_label: Syntax
---

An expression is made of names, variables, literals, operators and punctuation. This page describes how each of them is written, and where whitespace and comments can go. The operators are described in the Operators section, starting with [Path operators](path-operators), and [Operator precedence](operator-precedence) describes how they combine.

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## Whitespace

Spaces, tabs, line feeds, carriage returns and vertical tabs can go between any two parts of an expression, and they don't change its meaning, so a long expression can be split over several lines and indented. Whitespace is needed only where two parts would otherwise run together, such as a field name and the `and` operator: `a and b`, not `aandb`.

Other space characters, such as a no-break space or a form feed, are not whitespace. They are part of a field name.

__Examples__

<div class="jsonata-ex">
  <div>Account.Order.Product[
  Price > 30
].SKU</div>
  <div>["0406654608", "040657863", "0406654603"]</div>
</div>

## Comments

A comment starts with `/*` and ends with the next `*/`. It can go wherever whitespace can, and it is ignored.

- Comments don't nest: the first `*/` ends the comment.
- It is an error if a comment has no closing `*/` ([S0106](errors#s0106)).
- There are no line comments. `//` starts a [regular expression](#regular-expressions), so `Price // the price` is an error ([S0302](errors#s0302)).

__Examples__

<div class="jsonata-ex">
  <div>/* the products of the orders over 100 */
Account.Order[
  $sum(Product.(Price * Quantity)) > 100  /* the order's total */
].Product.`Product Name`</div>
  <div>["Bowler Hat", "Cloak"]</div>
</div>

## Field names

A name in an expression refers to a field of the context value (see [Navigating JSON objects](simple#navigating-json-objects)). A name ends at whitespace or at any of the characters `. [ ] { } ( ) , @ # ; : ? + - * / % | = < > ^ & ! ~`. It can contain any other characters, such as letters, digits, `_` and `$`.

A field name that contains whitespace or one of those characters, or that starts with a digit, must be enclosed in backticks, as in `` `Product Name` `` or `` Other.`Over 18 ?` ``. Without them, `first-name` means `first - name`, and `1st` is a syntax error. A name in backticks can contain any character except a backtick. It is an error if the closing backtick is missing ([S0105](errors#s0105)).

Some words have a meaning of their own:

- `true`, `false` and `null` are [values](#true-false-and-null). A field with one of these names must be in backticks, as in `` Other.`null` ``; without them, it is an error in a path ([S0213](errors#s0213)).
- `and`, `or` and `in` are operators between two values. Elsewhere they are field names, as in `Account.in`, but backticks make the meaning clear: `` Account.`in` ``.
- `function`, or `λ`, followed by a parameter list starts a [function definition](programming#defining-a-function). Elsewhere it is a field name.

In a path, a [string literal](#strings) is also a field name, so `"Address"."City"` is the same as `Address.City`.

__Examples__

- `` Account.Order[0].Product[0].`Product Name` `` => `"Bowler Hat"`
- `"Address"."City"` => `"Winchester"`
- `` Other.`Over 18 ?` `` => `true`

## Variables

A name that starts with `$` is a variable, such as `$total`. Its name follows the same rules as a field name, except that it can't be enclosed in backticks, so `$first-name` means `$first - name`.

- `$` on its own is the context value, and `$$` is the input.
- The names of the built-in functions, such as `$sum` and `$string`, start with `$` because they are variables too. A function is a kind of value, like a number or a string, and `$sum` is a variable whose value is the function that adds numbers, so `$sum(...)` invokes that function (see [Functions](programming)).
- A variable that isn't bound is undefined, not an error.

[Variables and scope](variables) describes how values are bound to variables, and where each binding can be used.

## Literals

### Strings

A string literal is enclosed in double quotes `"` or single quotes `'`, and it ends at the next quote of the same kind, so each kind can contain the other: `"Wayne's World"`, `'say "hi"'`. A backslash starts one of the [JSON escape sequences](https://tools.ietf.org/html/rfc7159#section-7):

- `\"`, `\\` and `\/` for the characters themselves;
- `\b`, `\f`, `\n`, `\r` and `\t` for backspace, form feed, line feed, carriage return and tab;
- `\u` followed by 4 hexadecimal digits for a UTF-16 code unit, as in `\u00e9` for `é`. A character outside the Basic Multilingual Plane is written as a surrogate pair, as in `\uD83D\uDE00`.

`\'` is not one of them, so a single quote in a single-quoted string must be written `\u0027`. It is an error if a string literal isn't closed with the quote it started with ([S0101](errors#s0101)), if it contains a backslash that doesn't start an escape sequence ([S0103](errors#s0103)), or if `\u` isn't followed by 4 hexadecimal digits ([S0104](errors#s0104)).

[String expressions](expressions#string-expressions) describes how strings are combined, and [template strings](other-operators#-template-string) put the values of expressions into text.

__Examples__

- `'hello'` => `"hello"`
- `"Wayne's World"` => `"Wayne's World"`
- `'say "hi"'` => `"say \"hi\""`
- `"\u03BB-calculus rocks"` => `"λ-calculus rocks"`

### Numbers

A number literal has the syntax of a JSON number: digits, with an optional fraction and an optional exponent, as in `42`, `3.14` or `6.022e23`. A minus sign in front of a number is the negation operator, so `-42` is also a number.

- A number can't start with `.` or `+`, end with `.`, or have leading zeros, so `.5`, `+1`, `5.` and `007` are errors. There are no hexadecimal literals.
- It is an error if a number is too large to be represented as a JSON number ([S0102](errors#s0102)), as in `10e1000`.

__Examples__

- `6.022e23` => `6.022e+23`
- `-1.5` => `-1.5`
- `1E-3` => `0.001`

### true, false and null

`true` and `false` are the Boolean values, and `null` is the JSON null. `null` is a value, which is different from [undefined](simple#undefined): `[null]` is an array that contains `null`, but `[Other.Nothing]` is an empty array.

### Arrays and objects

Arrays and objects are written as in JSON, and each of their items and values can be any expression. See [Array constructors](construction#array-constructors) and [Object constructors](construction#object-constructors).

### Regular expressions

A regular expression is written between slashes, followed by the optional flags `i` (ignore case) and `m` (multiline), as in `/^[a-z]+$/i`. A `/` starts a regular expression where a value is expected, and is the division operator after a value. See [Regular expressions](regex).

It is an error if a regular expression is empty ([S0301](errors#s0301)), or has no closing `/` ([S0302](errors#s0302)).
