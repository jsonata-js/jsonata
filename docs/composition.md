---
id: composition
title: Query composition
sidebar_label: Query Composition
---

In JSONata, everything is an _expression_. An expression comprises _values_, _functions_ and _operators_ and, when _evaluated_, produces a resulting value.  Functions and operators are applied to values which themselves can be the results of evaluating sub-expressions. In that way, the language is fully _composable_ to any level of complexity.

Any expression can be an operand of an operator, an argument of a function, an item or a value of a [constructor](construction), or a step of a [path](path-operators#-map). Parentheses control how the parts of an expression are grouped and evaluated.

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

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

Other expressions can be steps in the same way, without parentheses, such as a function call or an [object constructor](construction#object-constructors):

- ``Account.Order.Product.$uppercase(`Product Name`)`` => `["BOWLER HAT", "TRILBY HAT", "BOWLER HAT", "CLOAK"]`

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
