---
id: numeric-operators
title: Numeric Operators
sidebar_label: Numeric Operators
---

The arithmetic operators `+`, `-`, `*`, `/` and `%` work on numbers. A string is not converted to a number, so `"5" + 5` is an error; use [`$number()`](numeric-functions#number) to convert it, or [`&`](other-operators#-concatenation) to join strings. It is also an error ([D1001](errors#d1001)) if an operand is a number that is out of range, such as the result of a calculation that overflowed, e.g. `1 / (10e300 * 10e100)`.

## `+` (Addition)

The addition operator adds the operands to produce the numerical sum.  It is an error if the LHS is defined and is not a number ([T2001](errors#t2001)), or if the RHS is defined and is not a number ([T2002](errors#t2002)).  Otherwise, if either operand is undefined (e.g. a path that matches nothing), the result is undefined.

__Examples__

- `5 + 2` => `7`
- `Other.Nothing + 1` => `undefined`


## `-` (Subtraction/Negation)

The subtraction operator subtracts the RHS value from the LHS value to produce the numerical difference.  It is an error if the LHS is defined and is not a number ([T2001](errors#t2001)), or if the RHS is defined and is not a number ([T2002](errors#t2002)).  Otherwise, if either operand is undefined, the result is undefined.

It can also be used in its unary form to negate a number.  If the operand is undefined, the result is undefined.  It is an error if the operand is defined and is not a number ([D1002](errors#d1002)).

__Examples__

- `5 - 2` => `3`
- `- 42` => `-42`
- `-Other.Nothing` => `undefined`

## `*` (Multiplication)

The multiplication operator multiplies the operands to produce the numerical product.  It is an error if the LHS is defined and is not a number ([T2001](errors#t2001)), or if the RHS is defined and is not a number ([T2002](errors#t2002)).  Otherwise, if either operand is undefined, the result is undefined.

__Example__

`5 * 2` => `10`

## `/` (Division)

The division operator divides the RHS into the LHS to produce the numerical quotient.  It is an error if the LHS is defined and is not a number ([T2001](errors#t2001)), or if the RHS is defined and is not a number ([T2002](errors#t2002)).  Otherwise, if either operand is undefined, the result is undefined.

__Example__

`5 / 2` => `2.5`


## `%` (Modulo)

The modulo operator divides the RHS into the LHS using whole number division to produce a whole number quotient and a remainder.  This operator returns the remainder.  It is an error if the LHS is defined and is not a number ([T2001](errors#t2001)), or if the RHS is defined and is not a number ([T2002](errors#t2002)).  Otherwise, if either operand is undefined, the result is undefined.

__Example__

`5 % 2` => `1`

## `..` (Range)

The sequence generation operator is used to create an array of monotonically increasing integers, starting with the number on the LHS and ending with the number on the RHS.  It is an error if the LHS is defined and is not an integer ([T2003](errors#t2003)), or if the RHS is defined and is not an integer ([T2004](errors#t2004)).  Otherwise, if either operand is undefined, or the LHS is greater than the RHS, the range adds nothing to the array.  The sequence generator can only be used within an array constructor [].

A range can have at most 10,000,000 (1e7) items ([D2014](errors#d2014)).  The [`sequence` guardrail](guardrails#excessive-sequence-length) can set a lower limit ([D2015](errors#d2015)).

__Examples__

- `[1..5]` => `[1, 2, 3, 4, 5]`
- `[1..3, 7..9]` => `[1, 2, 3, 7, 8, 9]`
- `[-2..2]` => `[-2, -1, 0, 1, 2]`
- `[5..2]` => `[]`
- `[1..Other.Nothing]` => `[]`
- `[1..$count(Phone)].("Item " & $)` => `["Item 1","Item 2","Item 3","Item 4"]`
- `[1..5].($*$)` => `[1, 4, 9, 16, 25]`
