---
id: object-functions
title: Object functions
sidebar_label: Object Functions
---

## `$keys()`
__Signature:__ `$keys(object)`

Returns an array containing the keys in the object.  If the argument is an array of objects, then the array returned contains a de-duplicated list of all the keys in all of the objects.

If `object` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `object`.

The order of the keys is not defined, because the key/value pairs of a JSON object are unordered.  If there is only one key, the result is that key on its own, not in an array.  If `object` is an empty object, or is not an object or an array of objects (e.g. a string or a function), then the result is undefined.

__Examples__
- `$keys(Address)` => `["Street", "City", "Postcode"]`
- `$keys([{"a": 1, "b": 2}, {"b": 3, "c": 4}])` => `["a", "b", "c"]`
- `$keys({"a": 1})` => `"a"`

## `$lookup()`
__Signature:__ `$lookup(object, key)`

Returns the value associated with `key` in `object`. If the first argument is an array of objects, then all of the objects in the array are searched, and the values associated with all occurrences of `key` are returned.

If `object` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `object`.

If `object` doesn't have the key `key` (or none of the objects in the array has it), or `object` is not an object or an array of objects, then the result is undefined.  A key whose value is `null` gives `null`.

__Examples__
- `$lookup(Address, "City")` => `"Winchester"`
- `$lookup(Phone, "number")` => `["0203 544 1234", "01962 001234", "01962 001235", "077 7700 1234"]`
- `$lookup({"a": 1, "b": 2}, "c")` => `undefined`

## `$spread()`
__Signature:__ `$spread(object)`

Splits an `object` containing key/value pairs into an array of objects, each of which has a single key/value pair from the input `object`.  If the parameter is an array of objects, then the resultant array contains an object for every key/value pair in every object in the supplied array.

If `object` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `object`.

The order of the objects made from the key/value pairs of one object is not defined, because the key/value pairs of a JSON object are unordered.  A value that is not an object, such as a string or a function, is returned unchanged, and values in the array that are not objects are included in the result unchanged.  If `object` is undefined (e.g. a path that matches nothing), then the result is undefined.

__Examples__
- `$spread({"a": 1, "b": 2})` => `[{"a": 1}, {"b": 2}]`
- `$spread([{"a": 1}, {"b": 2, "c": 3}])` => `[{"a": 1}, {"b": 2}, {"c": 3}]`
- `$spread("Hello World")` => `"Hello World"`

## `$merge()`
__Signature:__ `$merge(array<object>)`

Merges an array of objects into a single object containing all the key/value pairs from each of the objects in the input array.  If any of the input objects contain the same key, then the returned object will contain the value of the last one in the array.  It is an error if the input array contains an item that is not an object ([T0412](errors#t0412)).

If the argument is a single object rather than an array, then that object is returned.  If the argument is undefined (e.g. a path that matches nothing), then the result is undefined.

__Examples__
- `$merge([{"a": 1}, {"b": 2}])` => `{"a": 1, "b": 2}`
- `$merge([{"a": 1}, {"b": 2, "a": 3}])` => `{"a": 3, "b": 2}`

## `$sift()`
__Signature:__ `$sift(object, function)`

See definition under [Higher-order functions](higher-order-functions#sift).

## `$each()`
__Signature:__ `$each(object, function)`

Returns an array containing the values returned by the `function` when applied to each key/value pair in the `object`.

If `object` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `object`.

The `function` parameter will get invoked with two arguments:

`function(value, name)`

where the `value` parameter is the value of each name/value pair in the object and `name` is its name.  The `name` parameter is optional.

The order of the values in the result is not defined, because the key/value pairs of a JSON object are unordered.  If the `function` returns undefined for a key/value pair, then nothing is added to the result for it.  If `object` is undefined (e.g. a path that matches nothing), then the result is undefined.

__Examples__

`$each(Address, function($v, $k) {$k & ": " & $v})`

=>

    [
      "Street: Hursley Park",
      "City: Winchester",
      "Postcode: SO21 2JN"
    ]

- `$each({"a": 1, "b": 5, "c": 3}, function($v, $k) { $v > 2 ? $k })` => `["b", "c"]`

## `$error()`
__Signature:__ `$error([message])`

Deliberately throws an error ([D3137](errors#d3137)) with an optional `message`.  If `message` is not specified, or is undefined (e.g. a path that matches nothing), then the error's message is `$error() function evaluated`.  If `message` is not a string, such as `null` or a number, then a [T0410](errors#t0410) error is thrown instead.

__Examples__
- `$error("Something went wrong")` => error [D3137](errors#d3137), with the message `Something went wrong`
- `$error()` => error [D3137](errors#d3137), with the message `$error() function evaluated`

## `$assert()`
__Signature:__ `$assert(condition [, message])`

If condition is true, the function returns undefined. If the condition is false, an exception is thrown with the message as the message of the exception.

The error thrown is [D3141](errors#d3141).  If `message` is not specified, then the error's message is `$assert() statement failed`.  `condition` must be a Boolean: other values, such as `null` or a number, are not cast to one, and raise a [T0410](errors#t0410) error.

__Examples__
- `($assert(2 > 1, "Out of range"); "OK")` => `"OK"`
- `($assert(2 < 1, "Out of range"); "OK")` => error [D3141](errors#d3141), with the message `Out of range`

## `$type()`
__Signature:__ `$type(value)`

Evaluates the type of `value` and returns one of the following strings:
* `"null"`
* `"number"`
* `"string"`
* `"boolean"`
* `"array"`
* `"object"`
* `"function"`

Returns (non-string) `undefined` when `value` is `undefined` (e.g. a path that matches nothing).

__Examples__
- `$type("hello")` => `"string"`
- `$type(123)` => `"number"`
- `$type(null)` => `"null"`
- `$type([])` => `"array"`
- `$type(Address)` => `"object"`
- `$type($type)` => `"function"`


