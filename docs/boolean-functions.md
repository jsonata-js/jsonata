---
id: boolean-functions
title: Boolean functions
sidebar_label: Boolean Functions
---

## `$boolean()`
__Signature:__ `$boolean(arg)`

Casts the argument to a Boolean using the following rules:
  
| Argument type | Result |
| ------------- | ------ |
| Boolean | unchanged |
| string: empty | `false`|
| string: non-empty | `true` |
| number: 0 | `false`|
| number: non-zero | `true` |
| null | `false`|
| array: empty | `false` |
| array: contains a member that casts to `true` |  `true` |
| array: all members cast to `false` |  `false` |
| object: empty | `false` |
| object: non-empty | `true` |
| function | `false` |

If `arg` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `arg`.  If `arg` is [undefined](simple#undefined) (e.g. a path that matches nothing), then this function returns undefined, not `false`.

It is an error if this function is invoked with more than one argument ([T0410](errors#t0410)).

__Examples__
- `$boolean("Hello World")` => `true`
- `$boolean("")` => `false`
- `$boolean(-0.5)` => `true`
- `$boolean([0, 0])` => `false`
- `$boolean([1, 2, 3])` => `true`
- `$boolean({})` => `false`

## `$not()`
__Signature:__ `$not(arg)`

Returns Boolean NOT on the argument.  `arg` is first cast to a Boolean using the rules of [`$boolean()`](#boolean).

If `arg` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `arg`.  If `arg` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__
- `$not(true)` => `false`
- `$not(null)` => `true`
- `$not("")` => `true`

## `$exists()`
__Signature:__ `$exists(arg)`

Returns Boolean `true` if the `arg` expression evaluates to a value, or `false` if it is undefined (e.g. a path that matches nothing).  Every value exists, including `null`, `false`, `0`, the empty string, an empty array or object, and a function.

Unlike [`$boolean()`](#boolean), this function doesn't use the context value.  It is an error if this function is invoked with no arguments, or with more than one ([T0410](errors#t0410)).

__Examples__
- `$exists(Address.City)` => `true`
- `$exists(Address.Country)` => `false`
- `$exists(null)` => `true`
- `$exists("")` => `true`
