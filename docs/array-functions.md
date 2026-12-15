---
id: array-functions
title: Array Functions
---

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## `$count()`
__Signature:__ `$count(array)`

See definition under [Aggregation functions](aggregation-functions#count).

## `$append()`
__Signature:__ `$append(array1, array2)`

Returns an array containing the values in `array1` followed by the values in `array2`.  If either parameter is a single value rather than an array, then it is treated as an array containing that value.

If either parameter is [undefined](simple#undefined) (e.g. a path that matches nothing), then the other parameter is returned as it is, without being put into an array.

__Examples__
- `$append([1,2,3], [4,5,6])` => `[1,2,3,4,5,6]`
- `$append([1,2,3], 4)` => `[1,2,3,4]`
- `$append("Hello", "World")` => `["Hello", "World"]`
- `$append("Hello", Other.Nothing)` => `"Hello"`


## `$sort()`
__Signature:__ `$sort(array [, function])`

Returns an array containing all the values in the `array` parameter, but sorted into order.  If no `function` parameter is supplied, then the `array` parameter must contain only numbers or only strings, and they will be sorted in order of increasing number, or increasing unicode codepoint respectively.

If a comparator `function` is supplied, then it must be a function that takes two parameters:

`function(left, right)`

This function gets invoked by the sorting algorithm to compare two values `left` and `right`.  If the value of `left` should be placed after the value of `right` in the desired sort order, then the function must return Boolean `true` to indicate a swap.  Otherwise it must return `false`.

The sorting algorithm is *stable*, which means that values within the original array which are the same according to the comparator function will remain in the original order in the sorted array.

If `array` is a single value rather than an array, then it is treated as an array containing that value.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if no `function` is supplied and `array` contains a value that is neither a number nor a string, or contains both numbers and strings ([D3070](errors#d3070)).  An empty array, or an array of one value, is returned as it is: the comparator isn't called, and without a `function` the value can be of any type, so `$sort([{"a": 1}])` is `[{"a": 1}]`.

__Examples__
- `$sort([1,3,22,11])` => `[1,3,11,22]`
- `$sort(["b","a","C"])` => `["C","a","b"]`
- `$sort(Account.Order.Product.Price)` => `[21.67, 34.45, 34.45, 107.99]`

```
$sort(Account.Order.Product, function($l, $r) {
  $l.Description.Weight > $r.Description.Weight
})
```

This sorts the products in order of increasing weight.

## `$reverse()`
__Signature:__ `$reverse(array)`

Returns an array containing all the values from the `array` parameter, but in reverse order.

If `array` is a single value rather than an array, then it is treated as an array containing that value.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__
- `$reverse(["Hello", "World"])` => `["World", "Hello"]`
- `[1..5] ~> $reverse()` => `[5, 4, 3, 2, 1]`

## `$shuffle()`
__Signature:__ `$shuffle(array)`

Returns an array containing all the values from the `array` parameter, but shuffled into random order.

If `array` is a single value rather than an array, then it is treated as an array containing that value.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__
- `$shuffle([1..9])` => `[6, 8, 2, 3, 9, 5, 1, 4, 7]`

## `$distinct()`
__Signature:__ `$distinct(array)`

Returns an array containing all the values from the `array` parameter, but with any duplicates removed.  Values are tested for deep equality as if by using the [equality operator](comparison-operators#-equals), so arrays and objects with the same contents are duplicates.  The values that are kept are in the order of their first occurrence.

If `array` is a single value rather than an array, then that value is returned unchanged.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.

The result takes the form of `array`.  If `array` is an array, from the input or an [array constructor](construction#array-constructors), then the result is an array.  If `array` is the values that a path selected, then the result is a [result sequence](simple#result-sequences), so a single value is returned on its own, not in an array:

- `$distinct(["office", "office"])` => `["office"]`
- `$distinct(Phone[type="office"].type)` => `"office"`

__Examples__
- `$distinct([1,2,3,3,4,3,5])` => `[1, 2, 3, 4, 5]`
- `$distinct(Account.Order.Product.Description.Colour)` => `[ "Purple", "Orange", "Black" ]`
- `$distinct([{"a": 1}, {"a": 1}, {"a": 2}])` => `[{"a": 1}, {"a": 2}]`

## `$zip()`
__Signature:__ `$zip(array1, ...)`

Returns a convolved (zipped) array containing grouped arrays of values from the `array1` ... `arrayN` arguments from index 0, 1, 2, etc.

This function accepts a variable number of arguments.  The length of the returned array is equal to the length of the shortest array in the arguments.  An argument that is a single value rather than an array is treated as an array containing that value.  An argument that is undefined (e.g. a path that matches nothing) is treated as an empty array, so the result is an empty array.

__Examples__
- `$zip([1,2,3], [4,5,6])` => `[[1,4] ,[2,5], [3,6]]`
- `$zip([1,2,3],[4,5],[7,8,9])` => `[[1,4,7], [2,5,8]]`
- `$zip([1,2,3])` => `[[1], [2], [3]]`
- `$zip(1, 2, 3)` => `[[1, 2, 3]]`
- `$zip([1,2,3], Other.Nothing)` => `[]`
