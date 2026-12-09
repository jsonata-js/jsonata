---
id: boolean-operators
title: Boolean Operators
sidebar_label: Boolean Operators
---

## `and` (Boolean AND)

The 'and' operator returns Boolean `true` if both operands evaluate to `true`.  If either operand is not a Boolean, then it is first cast to a Boolean using the rules of the [`$boolean()`](boolean-functions#boolean) function.  An [undefined](simple#undefined) operand (e.g. a path that matches nothing) is treated as `false`.  The result is always a Boolean.

If the LHS is `false` (or is cast to `false`), the RHS is not evaluated, so an error that it would raise is not raised.

__Examples__

- `true and false` => `false`
- `Age > 18 and Other.Nothing` => `false`
- `false and $error("not evaluated")` => `false`
- `library.books["Aho" in authors and price < 50].title`

## `or` (Boolean OR)

The 'or' operator returns Boolean `true` if either operand evaluates to `true`.  If either operand is not a Boolean, then it is first cast to a Boolean using the rules of the [`$boolean()`](boolean-functions#boolean) function.  An undefined operand (e.g. a path that matches nothing) is treated as `false`.  The result is always a Boolean.

If the LHS is `true` (or is cast to `true`), the RHS is not evaluated, so an error that it would raise is not raised.

__Examples__

- `false or "x"` => `true`
- `Other.Nothing or true` => `true`
- `true or $error("not evaluated")` => `true`
- `library.books[price < 10 or section="diy"].title`

__Please note that Boolean 'NOT' is a [function](boolean-functions#not), not an operator.__

The words `and`, `or` and `in` can also be used as field names, so `and = 1 and or = 2` compares the fields named `and` and `or`.
