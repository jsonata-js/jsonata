---
id: higher-order-functions
title: Higher order functions
sidebar_label: Higher Order Functions
---

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## `$map()`
__Signature:__ `$map(array, function)`

If `array` has two or more values, then this function returns an array containing the results of applying the `function` parameter to each value in the `array` parameter.

```
$map([1,2,3], function($v) { $v * 2 })
```

evaluates to

```
[ 2, 4, 6 ]
```

If `array` has one value, then this function returns the single result of applying the `function` parameter to that value, rather than an array.

```
$map([2], function($v) { $v * 2 })
```

evaluates to

```
4
```

If `array` is an empty array, then this function returns [undefined](simple#undefined).

A value for which `function` returns undefined has no result, so it is the number of results, rather than the number of values in `array`, that decides whether `$map` returns an array, a single value or undefined, as for a [result sequence](simple#result-sequences).  To return an array even when there is only one result, add `[]` after the function call.

The function that is supplied as the second parameter must have the following signature:

`function(value [, index [, array]])`

Each value in the input array is passed in as the first parameter in the supplied function.  The index (position) of that value in the input array is passed in as the second parameter, if specified.  The whole input array is passed in as the third parameter, if specified.

If `array` is a single value rather than an array, then it is treated as an array containing that value.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__
- `$map([1..5], $string)` => `["1", "2", "3", "4", "5"]`
- `$map(Phone, function($v, $i) { $v.type = "office" ? $i })` => `[1, 2]`
- `$map([2], function($v) { $v * 2 })[]` => `[4]`

With a [user-defined](programming#defining-a-function) (lambda) function:
```
$map(Email.address, function($v, $i, $a) {
   'Item ' & ($i+1) & ' of ' & $count($a) & ': ' & $v
})
```

evaluates to:

```
[
  "Item 1 of 4: fred.smith@my-work.com",
  "Item 2 of 4: fsmith@my-work.com",
  "Item 3 of 4: freddy@my-social.com",
  "Item 4 of 4: frederic.smith@very-serious.com"
]
```

## `$filter()`
__Signature:__ `$filter(array, function)`

Returns an array containing only the values in the `array` parameter that satisfy the `function` predicate (i.e. `function` returns Boolean `true` when passed the value).

As for a [result sequence](simple#result-sequences), if only one value satisfies the predicate, then that value is returned on its own rather than in an array, and if no value satisfies it, then this function returns undefined.  To return an array even when only one value satisfies the predicate, add `[]` after the function call.

The function that is supplied as the second parameter must have the following signature:

`function(value [, index [, array]])`

Each value in the input array is passed in as the first parameter in the supplied function.  The index (position) of that value in the input array is passed in as the second parameter, if specified.  The whole input array is passed in as the third parameter, if specified.

If `array` is a single value rather than an array, then it is treated as an array containing that value.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__
- `$filter([0, 1, 2], $boolean)` => `[1, 2]`
- `$filter(Phone, function($v) { $v.type = "mobile" })` => `{ "type": "mobile", "number": "077 7700 1234" }`
- `$filter(Phone, function($v) { $v.type = "mobile" })[]` => `[{ "type": "mobile", "number": "077 7700 1234" }]`

The following expression returns all the products whose price is higher than average:
```
$filter(Account.Order.Product, function($v, $i, $a) {
  $v.Price > $average($a.Price)
})
```

## `$single()`
__Signature:__ `$single(array [, function])`

Returns the one and only one value in the `array` parameter that satisfies the `function` predicate (i.e. `function` returns Boolean `true` when passed the value).  If `function` is not specified, then every value matches, so `$single` returns the value of an `array` that has only one value.

The function that is supplied as the second parameter must have the following signature:

`function(value [, index [, array]])`

Each value in the input array is passed in as the first parameter in the supplied function.  The index (position) of that value in the input array is passed in as the second parameter, if specified.  The whole input array is passed in as the third parameter, if specified.

If `array` is a single value rather than an array, then it is treated as an array containing that value.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if more than one value matches ([D3138](errors#d3138)), or if no value matches ([D3139](errors#d3139)), which is always the case for an empty array.

__Examples__
- `$single(["zero", "one", "two"], function($v, $i) { $i = 1 })` => `"one"`
- `$single(Phone, function($v) { $v.type = "mobile" })` => `{ "type": "mobile", "number": "077 7700 1234" }`
- `$single([0])` => `0`

The following expression returns the product in the order whose SKU is `"0406654608"`:
```
$single(Account.Order.Product, function($v, $i, $a) {
  $v.SKU = "0406654608"
})
```

## `$reduce()`
__Signature:__ `$reduce(array, function [, init])`

Returns an aggregated value derived from applying the `function` parameter successively to each value in `array` in combination with the result of the previous application of the function.

The `function` behaves like an infix operator between each value within the `array`.  The signature of this supplied function must be of the form:

`myfunc($accumulator, $value[, $index[, $array]])`

The result of the previous application (the accumulated value) is passed in as the first parameter, and the next value in the `array` as the second.  The index (position) of that value in the `array` is passed in as the third parameter, if specified.  The whole `array` is passed in as the fourth parameter, if specified.

If the optional `init` parameter is supplied, then that value is used as the initial value in the aggregation (fold) process.  If not supplied, the initial value is the first value in the `array` parameter, so the first application of the function is to the second value, whose index is 1.  If `init` is not supplied and `array` has only one value, then that value is returned without applying the function.

If `array` is a single value rather than an array, then it is treated as an array containing that value.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `function` accepts fewer than two arguments ([D3050](errors#d3050)).

__Examples__

```
(
  $product := function($i, $j){$i * $j};
  $reduce([1..5], $product)
)
```

This multiplies all the values together in the array `[1..5]` to return `120`.

- `$reduce([1..5], function($acc, $v) { $acc + $v }, 10)` => `25`
- `$reduce(["a", "b", "c"], function($acc, $v, $i) { $acc & $i & $v })` => `"a1b2c"`
- `$reduce(["a", "b", "c"], function($acc, $v, $i) { $acc & $i & $v }, "")` => `"0a1b2c"`

## `$sift()`
__Signature:__ `$sift(object, function)`

Returns an object that contains only the key/value pairs from the `object` parameter that satisfy the predicate `function` passed in as the second parameter.

The function that is supplied as the second parameter must have the following signature:

`function(value [, key [, object]])`

Each value in the input object is passed in as the first parameter in the supplied function.  The key (property name) of that value in the input object is passed in as the second parameter, if specified.  The whole input object is passed in as the third parameter, if specified.

If `object` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `object`.  If `object` is undefined (e.g. a path that matches nothing), then this function returns undefined.  If no key/value pairs satisfy the predicate, then this function returns undefined, rather than an empty object.

It is an error if `object` is not an object, or if `function` is not given ([T0410](errors#t0410)).

__Examples__
- `$sift({"a": 1, "b": 0}, $boolean)` => `{"a": 1}`
- `$sift({"a": 0, "b": false}, $boolean)` => `undefined`

```
Account.Order.Product.$sift(function($v, $k) {$k ~> /^Product/})
```

This sifts each of the `Product` objects such that they only contain the fields whose keys start with the string "Product" (using a regex). This example returns:

```
[
  {
    "Product Name": "Bowler Hat",
    "ProductID": 858383
  },
  {
    "Product Name": "Trilby hat",
    "ProductID": 858236
  },
  {
    "Product Name": "Bowler Hat",
    "ProductID": 858383
  },
  {
    "ProductID": 345664,
    "Product Name": "Cloak"
  }
]
```
