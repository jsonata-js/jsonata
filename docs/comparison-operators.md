---
id: comparison-operators
title: Comparison Operators
sidebar_label: Comparison Operators
---

## `=` (Equals)

The equality operator returns Boolean `true` if both operands are the same (type and value).  Otherwise it returns `false`.  Values of different types are never equal, so `"3" = 3` is `false`.  Arrays and objects are checked for deep equality: arrays must have the same values in the same order, and objects must have the same key/value pairs, in any order.

If either operand is [undefined](simple#undefined) (e.g. a path that matches nothing), the result is `false`, even if both operands are undefined.

__Examples__

- `1+1 = 2` => `true`
- `"Hello" = "World"` => `false`
- `"3" = 3` => `false`
- `[1, 2] = [1, 2]` => `true`
- `{"a": 1, "b": 2} = {"b": 2, "a": 1}` => `true`
- `Other.Misc = null` => `true`
- `Other.Nothing = Other.Nothing` => `false`

## `!=` (Not equals)

The inequality operator returns Boolean `false` if both operands are the same (type and value, with deep equality for arrays and objects, as for [`=`](#-equals)).  Otherwise it returns `true`.

If either operand is undefined (e.g. a path that matches nothing), the result is `false`, as it is for `=`.

__Examples__

- `1+1 != 3` => `true`
- `"Hello" != "World"` => `true`
- `[1, 2] != [2, 1]` => `true`
- `Other.Nothing != 1` => `false`

## `>` (Greater than)

The 'greater than' operator returns Boolean `true` if the LHS is greater than the RHS.  Otherwise it returns `false`.

The operands must both be numbers or both be strings.  Strings are compared one character at a time, by the Unicode code points of the characters, so an upper case letter comes before a lower case one, and a string comes before a longer string that starts with it.  It is an error if one is a number and the other is a string ([T2009](errors#t2009)), or if either is defined and is neither a number nor a string ([T2010](errors#t2010)), even when the other is undefined.  Otherwise, if either operand is undefined (e.g. a path that matches nothing), the result is undefined rather than `false`.

__Examples__

- `22 / 7 > 3` => `true`
- `5 > 5` => `false`
- `"abc" > "ab"` => `true`
- `"B" > "a"` => `false`
- `Other.Nothing > 1` => `undefined`

## `<` (Less than)

The 'less than' operator returns Boolean `true` if the LHS is less than the RHS.  Otherwise it returns `false`.  The operands follow the same rules as for [`>`](#-greater-than).

__Examples__

- `22 / 7 < 3` => `false`
- `5 < 5` => `false`
- `"hello" < "world"` => `true`


## `>=` (Greater than or equals)

The 'greater than or equals' operator returns Boolean `true` if the LHS is greater than or equal to the RHS.  Otherwise it returns `false`.  The operands follow the same rules as for [`>`](#-greater-than).

__Examples__

- `22 / 7 >= 3` => `true`
- `5 >= 5` => `true`


## `<=` (Less than or equals)

The 'less than or equals' operator returns Boolean `true` if the LHS is less than or equal to the RHS.  Otherwise it returns `false`.  The operands follow the same rules as for [`>`](#-greater-than).

__Examples__

- `22 / 7 <= 3` => `false`
- `5 <= 5` => `true`

## `in` (Inclusion)

The array inclusion operator returns Boolean `true` if the value of the LHS is included in the array of values on the RHS.  Otherwise it returns `false`.  If the RHS is a single value, then it is treated as a singleton array.  A value is included if it is equal to one of the values, as the [`=`](#-equals) operator compares them, so arrays and objects are compared deeply: `[1, 2] in [[1, 2]]` is `true`.  A value of a different type is never included, so `"1" in [1, 2]` is `false`.

If either operand is undefined (e.g. a path that matches nothing), the result is `false`.

__Examples__

- `"world" in ["hello", "world"]` => `true`
- `"hello" in "hello"` => `true`
- `3 in [1, 2]` => `false`
- `{"a": 1} in [{"a": 1}, {"b": 2}]` => `true`
- `"office" in Phone.type` => `true`
- `Other.Nothing in [1, 2]` => `false`
- `library.books["Aho" in authors].title`
