---
id: numeric-functions
title: Numeric functions
sidebar_label: Numeric Functions
---

## `$number()`
__Signature:__ `$number(arg)`

Casts the `arg` parameter to a number using the following casting rules:

   - Numbers are unchanged
   - Strings that contain a sequence of characters that represent a legal JSON number are converted to that number.  Leading zeros are allowed, e.g. `"007"` casts to `7`
   - Strings that contain a hexadecimal number starting with `0x`, an octal number starting with `0o`, or a binary number starting with `0b` are converted to that number.  The prefix can also be in upper case, e.g. `0B101`
   - Boolean `true` casts to `1`, Boolean `false` casts to `0`
   - All other values cause an error to be thrown.

If `arg` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `arg`.  If `arg` is [undefined](simple#undefined) (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `arg` is a string that isn't in one of these forms, such as `"0x12xyz"`, or that represents a number too large to be held as a JSON number, such as `"10e500"` ([D3030](errors#d3030)).  It is an error if `arg` is not a number, string or Boolean, e.g. `null`, an array, an object or a function ([T0410](errors#t0410)).

__Examples__  
- `$number("5")` => `5`  
- `$number("0x12")` => `18`  
- `$number("007")` => `7`  
- `$number(true)` => `1`  
- `["1", "2", "3", "4", "5"].$number()` => `[1, 2, 3, 4, 5]`


## `$abs()`
__Signature:__ `$abs(number)`

Returns the absolute value of the `number` parameter, i.e. if the number is negative, it returns the positive value.

If `number` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `number`.  If `number` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__  
- `$abs(5)` => `5`  
- `$abs(-5)` => `5`

## `$floor()`
__Signature:__ `$floor(number)`

Returns the value of `number` rounded down to the nearest integer that is smaller than or equal to `number`.

If `number` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `number`.  If `number` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__  
- `$floor(5)` => `5`  
- `$floor(5.3)` => `5`  
- `$floor(5.8)` => `5`  
- `$floor(-5.3)` => `-6`  


## `$ceil()`
__Signature:__ `$ceil(number)`

Returns the value of `number` rounded up to the nearest integer that is greater than or equal to `number`.

If `number` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `number`.  If `number` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__  
- `$ceil(5)` => `5`  
- `$ceil(5.3)` => `6`  
- `$ceil(5.8)` => `6`  
- `$ceil(-5.3)` => `-5`  


## `$round()`
__Signature:__ `$round(number [, precision])`

Returns the value of the `number` parameter rounded to the number of decimal places specified by the optional `precision` parameter.  

The `precision` parameter specifies the number of decimal places to be present in the rounded number.   If `precision` is not specified then it defaults to the value `0` and the number is rounded to the nearest integer.  If `precision` is negative, then its value specifies which column to round to on the left side of the decimal point.  If `precision` is not an integer, then it is truncated towards zero, so `1.5` rounds to one decimal place.

This function uses the [Round half to even](https://en.wikipedia.org/wiki/Rounding#Round_half_to_even) strategy to decide which way to round numbers that fall exactly between two candidates at the specified precision.  This strategy is commonly used in financial calculations and is the default rounding mode in IEEE 754.

If `number` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `number`.  If `number` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__  
- `$round(123.456)` => `123`  
- `$round(123.456, 2)` => `123.46`  
- `$round(123.456, -1)` => `120`  
- `$round(123.456, -2)` => `100`  
- `$round(11.5)` => `12`  
- `$round(12.5)` => `12`  
- `$round(125, -1)` => `120`
- `$round(123.456, 1.5)` => `123.5`
- `$round(123.456, 400)` => `123.456`

## `$power()`
__Signature:__ `$power(base, exponent)`

Returns the value of `base` raised to the power of `exponent` (<code>base<sup>exponent</sup></code>).

If `base` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `base`.  If `base` or `exponent` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if the values of `base` and `exponent` lead to a value that cannot be represented as a JSON number, such as Infinity or a complex number ([D3061](errors#d3061)).  For example, `$power(100, 1000)` is too large, and `$power(-2, 0.5)` is not a real number.

__Examples__  
- `$power(2, 8)` => `256`  
- `$power(2, 0.5)` => `1.414213562373`  
- `$power(2, -2)` => `0.25`  

## `$sqrt()`
__Signature:__ `$sqrt(number)`

Returns the square root of the value of the `number` parameter.

If `number` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `number`.  If `number` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `number` is negative ([D3060](errors#d3060)).

__Examples__  
- `$sqrt(4)` => `2`
- `$sqrt(2)` => `1.414213562373`  

## `$random()`
__Signature:__ `$random()`

Returns a pseudo random number greater than or equal to zero and less than one (<code>0 &#8804; n < 1</code>).

__Examples__  
- `$random()` => `0.7973541067127`  
- `$random()` => `0.4029142127028`  
- `$random()` => `0.6558078550072`  


## `$formatNumber()`
__Signature:__ `$formatNumber(number, picture [, options])`

Casts the `number` to a string and formats it to a decimal representation as specified by the `picture` string.

The behaviour of this function is consistent with the XPath/XQuery function [fn:format-number](https://www.w3.org/TR/xpath-functions-31/#func-format-number) as defined in the XPath F&O 3.1 specification.  The picture string parameter defines how the number is formatted and has the [same syntax](https://www.w3.org/TR/xpath-functions-31/#syntax-of-picture-string) as fn:format-number.  It is an error if the picture string breaks the rules of that syntax ([D3080](errors#d3080) to [D3093](errors#d3093), one code for each rule).

The number is rounded to the number of decimal places that the picture string allows, using the same round half to even strategy as [`$round()`](#round), e.g. `[0.5, 1.5, 2.5].$formatNumber($, '0')` returns `["0", "2", "2"]`.

The optional third argument `options` is used to override the default locale specific formatting characters such as the decimal separator.  If supplied, this argument must be an object containing name/value pairs specified in the [decimal format](https://www.w3.org/TR/xpath-functions-31/#defining-decimal-format) section of the XPath F&O 3.1 specification.

If `number` is not specified (i.e. this function is invoked with only `picture`, or `picture` and `options`), then the context value is used as the value of `number`.  If `number` or `picture` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__

- `$formatNumber(12345.6, '#,###.00')` => `"12,345.60"`   
- `$formatNumber(1234.5678, "00.000e0")` => `"12.346e2"`   
- `$formatNumber(34.555, "#0.00;(#0.00)")` => `"34.56"`   
- `$formatNumber(-34.555, "#0.00;(#0.00)")` => `"(34.56)"`   
- `$formatNumber(0.14, "01%")` => `"14%"`   
- `$formatNumber(0.14, "###pm", {"per-mille": "pm"})` => `"140pm"`   
- `$formatNumber(1234.5678, "①①.①①①e①", {"zero-digit": "\u245f"})` => `"①②.③④⑥e②"`   


## `$formatBase()`
__Signature:__ `$formatBase(number [, radix])`

Casts the `number` to a string and formats it to an integer represented in the number base specified by the `radix` argument.  If `radix` is not specified, then it defaults to base 10.  It is an error if `radix` is less than 2 or greater than 36 ([D3100](errors#d3100)).

Digits with a value of 10 or more are the lower case letters `a` to `z`.  A negative number is formatted with a leading `-`.  In base 10, a number is formatted in full, without an exponent, however large it is.  If `number` or `radix` is not an integer, it is first rounded to the nearest integer, in the same way as [`$round()`](#round).

If `number` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `number`.  If `number` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__

- `$formatBase(100, 2)` => `"1100100"`
- `$formatBase(2555, 16)` => `"9fb"`
- `$formatBase(-100, 2)` => `"-1100100"`
- `$formatBase(99.5)` => `"100"`
- `$formatBase(1e21)` => `"1000000000000000000000"`


## `$formatInteger()`
__Signature:__ `$formatInteger(number, picture)`

Casts the `number` to a string and formats it to an integer representation as specified by the `picture` string.

The behaviour of this function is consistent with the two-argument version of the XPath/XQuery function [fn:format-integer](https://www.w3.org/TR/xpath-functions-31/#func-format-integer) as defined in the XPath F&O 3.1 specification.  The picture string parameter defines how the number is formatted and has the same syntax as fn:format-integer.

The picture string is one of the following, optionally followed by `;o` for an ordinal number (e.g. `1st` or `first`) or `;c` for a cardinal number (the default):

   - A decimal digit pattern, made of mandatory digits (any decimal digit, usually `0`), optional digits (`#`) and grouping separators, with at least one mandatory digit, e.g. `#,##0`.  The mandatory digits can be from another Unicode decimal digit family, e.g. `١` (Arabic-Indic) or `０` (fullwidth), and the number is then formatted with the digits of that family.  It is an error if the mandatory digits are from more than one family ([D3131](errors#d3131)).
   - `A` or `a` for upper or lower case letters: `A` to `Z`, then `AA`, `AB` and so on.
   - `I` or `i` for upper or lower case Roman numerals.  Zero is formatted as an empty string, and a number greater than 10,000,000 is formatted in decimal digits.
   - `W`, `w` or `Ww` for English words in upper case, lower case or title case.

It is an error if the picture string is not one of these ([D3130](errors#d3130)).  fn:format-integer lets an implementation support other numbering sequences, and requires it to use the format token `1` in place of a sequence it doesn't support; JSONata supports no other sequences, and raises this error instead.

If `number` is not an integer, it is first rounded down to an integer.  A negative number is formatted with a leading `-`.

If `number` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `number`.  If `number` or `picture` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__

- `$formatInteger(2789, 'w')` => `"two thousand, seven hundred and eighty-nine"`
- `$formatInteger(1999, 'I')` => `"MCMXCIX"`
- `$formatInteger(1234567, '#,##0')` => `"1,234,567"`
- `$formatInteger(-3, '0000')` => `"-0003"`
- `$formatInteger(123, '0;o')` => `"123rd"`
- `$formatInteger(12, 'Ww;o')` => `"Twelfth"`
- `$formatInteger(27, 'A')` => `"AA"`

## `$parseInteger()`
__Signature:__ `$parseInteger(string, picture)`

Parses the contents of the `string` parameter to an integer (as a JSON number) using the format specified by the `picture` string.  The picture string parameter has the same format as for [`$formatInteger()`](#formatinteger).  Although the XPath specification does not have an equivalent function for parsing integers, this capability has been added to JSONata.

If `string` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `string`.  If `string` or `picture` is undefined (e.g. a path that matches nothing), then this function returns undefined.

If `string` isn't in the format of the picture, then this function returns undefined.  For a decimal picture, it must be digits, with a leading `-` for a negative number, any grouping separators of the picture, and the ordinal suffix if the picture has one, as in `0;o`.  For `a` or `A` it must be letters, and for `i` or `I` roman numerals, in either case; zero is the empty string, as `$formatInteger()` formats it.  For `w`, `W` or `Ww` it must be the words of a number.

It is an error if the picture string is one that `$formatInteger()` doesn't support ([D3130](errors#d3130)), or if the integer is too large for a number ([D1001](errors#d1001)).

__Examples__

- `$parseInteger("twelve thousand, four hundred and seventy-six", 'w')` => `12476`
- `$parseInteger('12,345,678', '#,##0')` => `12345678`
- `$parseInteger('123rd', '0;o')` => `123`
- `$parseInteger('MCMLXXXIV', 'I')` => `1984`
- `$parseInteger('mcm', 'I')` => `1900`
- `$parseInteger('12x', '0')` => `undefined`
