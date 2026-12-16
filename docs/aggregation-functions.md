---
id: aggregation-functions
title: Aggregation functions
sidebar_label: Aggregation Functions
---

## `$count()`
__Signature:__ `$count(array)`

Returns the number of items in the `array` parameter.  Unlike the other aggregation functions, it counts items of any type, not only numbers.

If `array` is a single value rather than an array, then it is treated as an array containing that value, so this function returns `1`.  If `array` is [undefined](simple#undefined) (e.g. a path that matches nothing), then this function returns `0`.

It is an error if this function is invoked with no argument, or with more than one ([T0410](errors#t0410)).

__Examples__
- `$count([1,2,3,1])` => `4`
- `$count(["a", 1, null, {}])` => `4`
- `$count("hello")` => `1`
- `$count([])` => `0`
- `$count(Other.Nothing)` => `0`

## `$sum()`
__Signature:__ `$sum(array)`

Returns the arithmetic sum of an array of numbers.

If `array` is a single number rather than an array, then it is treated as an array containing that number.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined, and if it is an empty array, then this function returns `0`.  It is an error if this function is invoked with no argument, because it doesn't use the context value ([T0410](errors#t0410)).

It is an error if `array` contains an item that isn't a number ([T0412](errors#t0412)), or if the sum is too large for a number ([D1001](errors#d1001)).

__Examples__

- `$sum([5,1,3,7,4])` => `20`

## `$max()`
__Signature:__ `$max(array)`

Returns the maximum number in an array of numbers.

If `array` is a single number rather than an array, then it is treated as an array containing that number.  If `array` is undefined (e.g. a path that matches nothing) or empty, then this function returns undefined.  It is an error if this function is invoked with no argument, because it doesn't use the context value ([T0410](errors#t0410)).

It is an error if `array` contains an item that isn't a number ([T0412](errors#t0412)).

__Examples__

- `$max([5,1,3,7,4])` => `7`

## `$min()`
__Signature:__ `$min(array)`

Returns the minimum number in an array of numbers.

If `array` is a single number rather than an array, then it is treated as an array containing that number.  If `array` is undefined (e.g. a path that matches nothing) or empty, then this function returns undefined.  It is an error if this function is invoked with no argument, because it doesn't use the context value ([T0410](errors#t0410)).

It is an error if `array` contains an item that isn't a number ([T0412](errors#t0412)).

__Examples__

- `$min([5,1,3,7,4])` => `1`

## `$average()`
__Signature:__ `$average(array)`

Returns the mean value of an array of numbers.

If `array` is a single number rather than an array, then it is treated as an array containing that number.  If `array` is undefined (e.g. a path that matches nothing) or empty, then this function returns undefined.  It is an error if this function is invoked with no argument, because it doesn't use the context value ([T0410](errors#t0410)).

It is an error if `array` contains an item that isn't a number ([T0412](errors#t0412)).

__Examples__

- `$average([5,1,3,7,4])` => `4`


