---
id: object-functions
title: Object functions
sidebar_label: Object Functions
---

## `$keys()`
__Signature:__ `$keys(object)`

Returns an array containing the keys in the object.  If the argument is an array of objects, then the array returned contains a de-duplicated list of all the keys in all of the objects.  An item of the array that is itself an array is searched in the same way, so the objects in nested arrays are included at any depth, and items that aren't objects are ignored.  The order of the keys is not defined, because the key/value pairs of a JSON object are unordered.  The results form a [result sequence](simple#result-sequences): a single result is returned on its own, not in an array, and if there are no results, then this function returns [undefined](simple#undefined).  To always get an array when there are results, add `[]` after the function call, as in `$keys(object)[]`.

If `object` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `object`.  If `object` is undefined (e.g. a path that matches nothing), then this function returns undefined.  It also returns undefined if `object` is an empty object, if it is not an object or an array (e.g. a string or a function), or if it is an array in which no object has a key.

__Examples__
- `$keys(Address)` => `["Street", "City", "Postcode"]`
- `$keys([{"a": 1, "b": 2}, {"b": 3, "c": 4}])` => `["a", "b", "c"]`
- `$keys({"a": 1})` => `"a"`
- `$keys([[{"a": 1}], {"b": 2}, "c"])` => `["a", "b"]`

## `$lookup()`
__Signature:__ `$lookup(object, key)`

Returns the value associated with `key` in `object`. If the first argument is an array of objects, then all of the objects in the array are searched, and the values associated with all occurrences of `key` are returned.  An item of the array that is itself an array is searched in the same way, so the objects in nested arrays are searched at any depth, and items that aren't objects are ignored.  The results form a [result sequence](simple#result-sequences): a single result is returned on its own, not in an array, and if there are no results, then this function returns undefined.  To always get an array when there are results, add `[]` after the function call, as in `$lookup(object, key)[]`.

If `object` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `object`.  If `object` is undefined (e.g. a path that matches nothing), then this function returns undefined.  It also returns undefined if `object` doesn't have the key `key` (or none of the objects in the array has it), or is not an object or an array.  A key whose value is `null` gives `null`.

__Examples__
- `$lookup(Address, "City")` => `"Winchester"`
- `$lookup(Phone, "number")` => `["0203 544 1234", "01962 001234", "01962 001235", "077 7700 1234"]`
- `$lookup({"a": 1, "b": 2}, "c")` => `undefined`
- `$lookup([[{"a": 1}], {"a": 2}, "x"], "a")` => `[1, 2]`

## `$spread()`
__Signature:__ `$spread(object)`

Splits an `object` containing key/value pairs into objects, each of which has a single key/value pair from the input `object`.  If the parameter is an array of objects, then the result contains an object for every key/value pair in every object in the supplied array.  An item of the array that is itself an array is spread in the same way, so the objects in nested arrays are included at any depth.  The results form a [result sequence](simple#result-sequences): a single result is returned on its own, not in an array, and if there are no results, then this function returns undefined.  To always get an array when there are results, add `[]` after the function call, as in `$spread(object)[]`.  The order of the objects made from the key/value pairs of one object is not defined, because the key/value pairs of a JSON object are unordered.

If `object` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `object`.  If `object` is undefined (e.g. a path that matches nothing), then this function returns undefined.  A value that is not an object, such as a string or a function, is returned unchanged, and values in the array, or in nested arrays, that are not objects are included in the result unchanged.

__Examples__
- `$spread({"a": 1, "b": 2})` => `[{"a": 1}, {"b": 2}]`
- `$spread([{"a": 1}, {"b": 2, "c": 3}])` => `[{"a": 1}, {"b": 2}, {"c": 3}]`
- `$spread([{"a": 1}])` => `{"a": 1}`
- `$spread([{"a": 1}])[]` => `[{"a": 1}]`
- `$spread("Hello World")` => `"Hello World"`
- `$spread([[{"a": 1}], {"b": 2}, "c"])` => `[{"a": 1}, {"b": 2}, "c"]`

## `$merge()`
__Signature:__ `$merge(array<object>)`

Merges an array of objects into a single object containing all the key/value pairs from each of the objects in the input array.  If any of the input objects contain the same key, then the returned object will contain the value of the last one in the array.

If the argument is a single object rather than an array, then that object is returned.  If the argument is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if the input array contains an item that is not an object ([T0412](errors#t0412)).

__Examples__
- `$merge([{"a": 1}, {"b": 2}])` => `{"a": 1, "b": 2}`
- `$merge([{"a": 1}, {"b": 2, "a": 3}])` => `{"a": 3, "b": 2}`

## `$sift()`
__Signature:__ `$sift(object, function)`

See definition under [Higher-order functions](higher-order-functions#sift).

## `$each()`
__Signature:__ `$each(object, function)`

Returns the values returned by the `function` when applied to each key/value pair in the `object`.  The results form a [result sequence](simple#result-sequences): a single result is returned on its own, not in an array, and if there are no results, then this function returns undefined.  To always get an array when there are results, add `[]` after the function call, as in `$each(object, function)[]`.  The order of the values in the result is not defined, because the key/value pairs of a JSON object are unordered.

The function that is supplied as the second parameter must have the following signature:

`function(value [, key [, object]])`

Each value in the input object is passed in as the first parameter in the supplied function.  The key (property name) of that value in the input object is passed in as the second parameter, if specified.  The whole input object is passed in as the third parameter, if specified.

If `object` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `object`.  If `object` is undefined (e.g. a path that matches nothing), then this function returns undefined.  If the `function` returns undefined for a key/value pair, then the result has no value for that pair.

__Examples__

`$each(Address, function($v, $k) {$k & ": " & $v})`

=>

    [
      "Street: Hursley Park",
      "City: Winchester",
      "Postcode: SO21 2JN"
    ]

- `$each({"a": 1, "b": 5, "c": 3}, function($v, $k) { $v > 2 ? $k })` => `["b", "c"]`
- `$each({"a": 1, "b": 3}, function($v, $k, $o) { $v / $sum($o.*) })` => `[0.25, 0.75]`

## `$error()`
__Signature:__ `$error([message])`

Deliberately throws an error ([D3137](errors#d3137)) with an optional `message`.  If `message` is not specified, or is undefined (e.g. a path that matches nothing), then the error's message is `$error() function evaluated`.

It is an error if `message` is not a string, such as `null` or a number ([T0410](errors#t0410)), and this error is thrown instead of D3137.

__Examples__
- `$error("Something went wrong")` => error [D3137](errors#d3137), with the message `Something went wrong`
- `$error()` => error [D3137](errors#d3137), with the message `$error() function evaluated`

## `$assert()`
__Signature:__ `$assert(condition [, message])`

If `condition` is `true`, then this function returns undefined.  If `condition` is `false`, then it throws an error ([D3141](errors#d3141)) with `message` as the message of the error.  If `message` is not specified, or is undefined (e.g. a path that matches nothing), then the error's message is `$assert() statement failed`.

It is an error if `condition` is not a Boolean ([T0410](errors#t0410)).  Other values, such as `null` or a number, are not cast to one.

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

If `value` is undefined (e.g. a path that matches nothing), then this function returns undefined, not the string `"undefined"`.

__Examples__
- `$type("hello")` => `"string"`
- `$type(123)` => `"number"`
- `$type(null)` => `"null"`
- `$type([])` => `"array"`
- `$type(Address)` => `"object"`
- `$type($type)` => `"function"`


