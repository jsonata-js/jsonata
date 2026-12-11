---
id: expressions
title: Expressions
sidebar_label: Expressions
---

In JSONata, everything is an _expression_. An expression comprises _values_, _functions_ and _operators_ and, when _evaluated_, produces a resulting value.  Functions and operators are applied to values which themselves can be the results of evaluating sub-expressions. In that way, the language is fully _composable_ to any level of complexity.

This page starts with the simplest expressions, and the operators and functions that combine and change values, and then describes how expressions are composed into larger ones. The Operators section and the Function Library describe each operator and function in full.

The examples use the sample document in [Navigating JSON Objects](simple#navigating-json-objects), and those that refer to `Account` use the [Invoice sample](simple#invoice-sample).

## Kinds of expression

The simplest expressions are:

- a [path](simple), which selects values from the input, such as `Address.City`;
- a [literal](syntax#literals), which is a value written in the expression, such as `'Winchester'` or `42`;
- a [variable](variables), such as `$total`.

Larger expressions are built from them with:

- operators, such as `+` and `&`, which the next sections describe;
- [function calls](#functions), such as `$uppercase(Surname)`;
- [array and object constructors](construction), which build new arrays and objects;
- [conditions](conditional-logic), which choose between two expressions;
- [blocks](#blocks), which evaluate several expressions in turn.

## String expressions

A path that selects a string gives that string, and a string literal is written in double or single quotes (see [Strings](syntax#strings)).

The [concatenation operator](other-operators#-concatenation) `&` joins two strings. Unlike the arithmetic operators, it casts its operands to strings if necessary, using the rules of the [`$string()`](string-functions#string) function. [Template strings](other-operators#-template-string), such as `«{FirstName} {Surname}»`, do the same job with less punctuation.

__Examples__

- `FirstName & ' ' & Surname` => `"Fred Smith"`
- `Address.(Street & ', ' & City)` => `"Hursley Park, Winchester"`, with [parentheses](#a-step-in-parentheses) so that both fields are those of `Address`
- `5&0&true` => `"50true"`
- `$uppercase(Surname)` => `"SMITH"`
- `$join(Phone[type='office'].number, ', ')` => `"01962 001234, 01962 001235"`

The [String functions](string-functions) change the case of strings, extract parts of them, search, replace and split them, and more.

## Numeric expressions

A path that selects a number gives that number, and a number literal is written as in JSON (see [Numbers](syntax#numbers)). Numbers are combined with the [numeric operators](numeric-operators):

- `+` addition
- `-` subtraction
- `*` multiplication
- `/` division
- `%` remainder (modulo)

Each operand must be a single number. If an operand is undefined, so is the result; if it isn't a number, or is several numbers, it is an error ([T2001](errors#t2001) or [T2002](errors#t2002)). To do arithmetic on each of several values, put it in a [step of the path](#a-step-in-parentheses); to combine several numbers into one, use an aggregation function such as `$sum()`.

__Examples__

- `Age + 1` => `29`
- `Age % 10` => `8`
- `$round(Age / 3, 2)` => `9.33`
- `Account.Order.Product.(Price * Quantity)` => `[68.9, 21.67, 137.8, 107.99]`
- `$sum(Account.Order.Product.(Price * Quantity))` => `336.36`
- `$max(Account.Order.Product.Price)` => `107.99`

The [Numeric functions](numeric-functions) round, format and parse numbers, and the [Aggregation functions](aggregation-functions) combine several numbers into one.

## Comparison expressions

The [comparison operators](comparison-operators) compare two values, and are often used in [predicates](predicate#predicates):

- `=` equals
- `!=` not equals
- `<` less than
- `<=` less than or equal
- `>` greater than
- `>=` greater than or equal
- `in` value is contained in an array

They give `true` or `false`, except that `<`, `<=`, `>` and `>=` give [undefined](simple#undefined) if either operand is undefined, such as a path that matches nothing; `=`, `!=` and `in` give `false` then.

__Examples__

- `Age > 18` => `true`
- `Address.City = 'Winchester'` => `true`
- `Surname < 'Jones'` => `false`
- `'01962 001234' in Phone.number` => `true`

## Boolean expressions

The [Boolean operators](boolean-operators) `and` and `or` combine conditions. An operand that isn't a Boolean is cast to one using the rules of the [`$boolean()`](boolean-functions#boolean) function. There is no `not` operator: use the [`$not()`](boolean-functions#not) function.

__Examples__

- `Age > 18 and Address.City = 'Winchester'` => `true`
- `Age < 18 or Address.City = 'Winchester'` => `true`
- `$not(Age > 65)` => `true`

[Conditional logic](conditional-logic) describes how to choose between two values by a condition.

## Functions

A built-in function is invoked with its arguments in parentheses, as in `$uppercase(Surname)`. A function call can also be a step of a path, and it is then invoked once for each context value of the step. The [chain operator](other-operators#-chain) `~>` passes a value to a function as its first argument, so that a series of functions reads from left to right.

__Examples__

- `Phone.$uppercase(type)` => `["HOME", "OFFICE", "OFFICE", "MOBILE"]`
- `Surname ~> $uppercase()` => `"SMITH"`
- `Phone.number ~> $count()` => `4`

The Function Library describes the functions by the type of value that they work on:

- [String functions](string-functions)
- [Numeric functions](numeric-functions)
- [Aggregation functions](aggregation-functions)
- [Boolean functions](boolean-functions)
- [Array functions](array-functions)
- [Object functions](object-functions)
- [Date/time functions](date-time-functions)
- [Higher-order functions](higher-order-functions), which take functions as arguments

[Functions](programming) describes how to invoke functions in more detail, and how to define functions of your own.

## Composing expressions

Any expression can be an operand of an operator, an argument of a function, an item or a value of a [constructor](construction), or a step of a [path](path-operators#-map), so expressions can be combined to any depth:

- `"Total: " & $formatNumber($sum(Account.Order.Product.(Price * Quantity)), '#,##0.00')` => `"Total: 336.36"`

Parentheses control how the parts of an expression are grouped and evaluated.

## Parenthesized expressions and blocks

Parentheses have three uses: to group an expression, to make an expression a step of a path, and to hold a block of several expressions. Each pair of parentheses is also a [scope](variables#scope): a variable bound inside it can't be used after it.

### Grouping

An expression in parentheses is evaluated first, as one value, so parentheses override the [operator precedence](operator-precedence) rules.

- `(5 + 3) * 4` => `32`
- `5 + 3 * 4` => `17`

A path in parentheses is one expression too, so an index, a predicate or a step that follows it applies to the whole result of the path, rather than to the values of its last step.

- `Account.Order.Product[0].SKU` => `["0406654608", "040657863"]`, the first product of each order
- `(Account.Order.Product)[0].SKU` => `"0406654608"`, the first of all the products

### A step in parentheses

An expression in parentheses can be a step of a path. Like any step, it is evaluated once for each context value of the step, with that value as its context, so the field names and `$` inside it refer to that value. The results of all the evaluations are the results of the step (see [Map](path-operators#-map)). This is how the values of several fields of each context value are used together.

- `Account.Order.Product.(Price * Quantity)` => `[68.9, 21.67, 137.8, 107.99]`
- `$sum(Account.Order.Product.(Price * Quantity))` => `336.36`

Without the parentheses, `Account.Order.Product.Price * Quantity` multiplies the result of the path `Account.Order.Product.Price`, the four prices, by the `Quantity` field of the input, which is an error ([T2001](errors#t2001)), because the left side isn't a single number.

Other expressions can be steps in the same way, without parentheses, such as a [function call](#functions) or an [object constructor](construction#object-constructors).

### Blocks

`(expr1; expr2; expr3)`

A block is two or more expressions in parentheses, separated by semicolons. They are evaluated in order, and the value of the block is the value of the last one. The values of the others are discarded, so they are used to bind variables: a variable bound in a block can be used in the later expressions of the block, and in the blocks and functions inside it, until the block ends (see [Scope](variables#scope)).

- Semicolons separate expressions only inside parentheses, so a block needs parentheses even when it is the whole expression: `$x := 1; $x` is a syntax error ([S0201](errors#s0201)).
- Empty parentheses, `()`, give undefined.

__Examples__

<div class="jsonata-ex">
  <div>(
  $order := Account.Order[1];
  $total := $sum($order.Product.(Price * Quantity));
  $order.OrderID & ": " & $total
)</div>
  <div>"order104: 245.79"</div>
</div>

A block in a step of a path is evaluated once for each context value, and binds its variables afresh each time:

<div class="jsonata-ex">
  <div>Account.Order.(
  $total := $sum(Product.(Price * Quantity));
  OrderID & ": " & $total
)</div>
  <div>["order103: 90.57", "order104: 245.79"]</div>
</div>
