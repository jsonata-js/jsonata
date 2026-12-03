---
id: operator-precedence
title: Operator Precedence
sidebar_label: Operator Precedence
---

When an expression contains more than one operator, the operators with the higher precedence are applied first. For example, `1 + 2 * 3` is `7`, because `*` has a higher precedence than `+`. Operators with the same precedence are applied from left to right, so `10 - 4 - 3` is `3`. The exception is `:=`, which is applied from right to left, so `($a := $b := 5; $a + $b)` is `10`.

[Parentheses](composition#parenthesized-expressions-and-blocks) apply the operators inside them first, so `(1 + 2) * 3` is `9`.

The operators, from the highest precedence to the lowest:

| Precedence | Operators |
| ---------- | --------- |
| 1 (highest) | `(...)` function call, `[...]` predicate or index, `@` context variable binding, `#` positional variable binding |
| 2 | `.` map |
| 3 | `{...}` group-by, unary `-` |
| 4 | `*` `/` `%` |
| 5 | `+` `-` `&` |
| 6 | `=` `!=` `<` `<=` `>` `>=` `in` `~>` `^(...)` order-by, `?:` `??` |
| 7 | `and` |
| 8 | `or` |
| 9 | `? :` conditional, `..` range |
| 10 (lowest) | `:=` variable binding |

Some consequences of these rules:

- A predicate applies to the step it follows, but group-by and order-by apply to the whole path before them. So `Account.Order.Product[0]` selects the first product of each order, and `Account.Order.Product^(Price)` sorts all of the products. See [JSONata path processing](processing#jsonata-path-processing).
- `+` and `&` have the same precedence, so `"Total: " & 1 + 2` means `("Total: " & 1) + 2`, which is an error. Write `"Total: " & (1 + 2)` instead.
- The comparison operators, `~>`, `?:` and `??` have the same precedence, so `1 = 2 ?? 3` means `(1 = 2) ?? 3`, which is `false`.
- The part of a `? :`, `?:` or `??` expression after the operator extends as far as it can, so `false ? 1 : 2 + 3` is `5`, and `$x ?? 1 + 1` means `$x ?? (1 + 1)`.
