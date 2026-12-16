---
id: string-functions
title: String functions
sidebar_label: String Functions
---

## `$string()`
__Signature:__ `$string(arg [, prettify])`

Casts the `arg` parameter to a string using the following casting rules:

   - Strings are unchanged
   - Functions are converted to an empty string, including functions inside an array or object
   - Numeric infinity and NaN cannot be represented as a JSON number, so it is an error to cast them ([D3001](errors#d3001)), or an array or object that contains an infinity ([D1001](errors#d1001))
   - All other values are converted to a JSON string using the [JSON.stringify](https://developer.mozilla.org/en/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) function.  A number that isn't an integer, including one inside an array or object, is first rounded to 15 significant digits.

If `prettify` is `true`, then "prettified" JSON is produced, with one line per field or array item, and each line indented by two spaces for each level of nesting.

If `arg` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `arg`.  If `arg` is [undefined](simple#undefined) (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `prettify` is not a Boolean ([T0410](errors#t0410)).

__Examples__

- `$string(5)` => `"5"`
- `$string(22/7)` => `"3.14285714285714"`
- `$string([1, "two", null])` => `"[1,\"two\",null]"`
- `$string([1, 2], true)` => `"[\n  1,\n  2\n]"`
- `[1..5].$string()` => `["1", "2", "3", "4", "5"]`

## `$length()`
__Signature:__ `$length(str)`

Returns the number of characters in the string `str`.  Characters are Unicode code points, so a character outside the Basic Multilingual Plane, such as an emoji, counts as one.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string ([T0410](errors#t0410)), or if it is not specified and the context value is not a string ([T0411](errors#t0411)).

__Examples__

- `$length("Hello World")` => `11`
- `$length("😂😁😀")` => `3`

## `$substring()`
__Signature:__ `$substring(str, start[, length])`

Returns a string containing the characters in the first parameter `str` starting at position `start` (zero-offset).  Positions and lengths count characters as [`$length()`](#length) does, so a character outside the Basic Multilingual Plane counts as one.

If `length` is specified, then the substring contains at most `length` characters.  If `length` is zero or negative, the result is the empty string.

If `start` is negative then it indicates the number of characters from the end of `str`; if that is before the beginning of `str`, then the substring starts at the beginning of `str`.  See [substr](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/substr) for full definition.

If `str` is not specified (i.e. this function is invoked with only `start`, or `start` and `length`), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string ([T0410](errors#t0410)).

__Examples__

- `$substring("Hello World", 3)` => `"lo World"`
- `$substring("Hello World", 3, 5)` => `"lo Wo"`
- `$substring("Hello World", -4)` => `"orld"`
- `$substring("Hello World", -4, 2)` => `"or"`
- `$substring("Hello World", -100, 3)` => `"Hel"`
- `$substring("😂😁😀", 1, 1)` => `"😁"`

## `$substringBefore()`
__Signature:__ `$substringBefore(str, chars)`

Returns the substring before the first occurrence of the character sequence `chars` in `str`.  If `str` does not contain `chars`, then this function returns `str`.

If `str` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `str`.  If `str` or `chars` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` or `chars` is not a string ([T0410](errors#t0410)).

__Examples__

- `$substringBefore("Hello World", " ")` => `"Hello"`

## `$substringAfter()`
__Signature:__ `$substringAfter(str, chars)`

Returns the substring after the first occurrence of the character sequence `chars` in `str`.  If `str` does not contain `chars`, then this function returns `str`.

If `str` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `str`.  If `str` or `chars` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` or `chars` is not a string ([T0410](errors#t0410)).

__Examples__

- `$substringAfter("Hello World", " ")` => `"World"`


## `$uppercase()`
__Signature:__ `$uppercase(str)`

Returns a string with all the characters of `str` converted to uppercase.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string ([T0410](errors#t0410)).

__Examples__

- `$uppercase("Hello World")` => `"HELLO WORLD"`


## `$lowercase()`
__Signature:__ `$lowercase(str)`

Returns a string with all the characters of `str` converted to lowercase.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string ([T0410](errors#t0410)).

__Examples__

- `$lowercase("Hello World")` => `"hello world"`

## `$trim()`
__Signature:__ `$trim(str)`

Normalizes and trims all whitespace characters in `str` by applying the following steps:

- All tabs, carriage returns, and line feeds are replaced with spaces.
- Contiguous sequences of spaces are reduced to a single space.
- Trailing and leading spaces are removed.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string ([T0410](errors#t0410)).

__Examples__

- `$trim("   Hello    \n World  ")` => `"Hello World"`


## `$pad()`
__Signature:__ `$pad(str, width [, char])`

Returns a copy of the string `str` with extra padding, if necessary, so that its total number of characters is at least the absolute value of the `width` parameter.  If `width` is a positive number, then the string is padded to the right; if negative, it is padded to the left.  If `width` is not an integer, its fractional part is ignored.  Characters are counted as [`$length()`](#length) counts them.

The optional `char` argument specifies the padding character(s) to use.  If not specified, or if it is the empty string, it defaults to the space character.  If `char` has more than one character, it is repeated as many times as needed, and the last repetition is cut short if necessary.

If `str` is not specified (i.e. this function is invoked with only `width`, or `width` and `char`), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if more than 10 million (1e7) padding characters would be needed ([D2016](errors#d2016)).

__Examples__

- `$pad("foo", 5)` => `"foo  "`
- `$pad("foo", -5)` => `"  foo"`
- `$pad("foo", -5, "#")` => `"##foo"`
- `$pad("foo", 8, "-+")` => `"foo-+-+-"`
- `$formatBase(35, 2) ~> $pad(-8, '0')` => `"00100011"`


## `$contains()`
__Signature:__ `$contains(str, pattern)`

Returns `true` if `str` is matched by `pattern`, otherwise it returns `false`.

The `pattern` parameter can either be a string or a [regular expression](regex) (regex).  If it is a string, the function returns `true` if the characters within `pattern` are contained contiguously within `str`.  If it is a regex, the function returns `true` if the regex matches the contents of `str`.  A [custom matcher](regex#writing-a-custom-matcher) function can be used in place of a regex; it is an error if it doesn't return a match object ([T1010](errors#t1010)).

If `str` is not specified (i.e. this function is invoked with one argument), then the context value is used as the value of `str`.  If `str` or `pattern` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string, or if `pattern` is neither a string nor a regex ([T0410](errors#t0410)).

__Examples__

- `$contains("abracadabra", "bra")` => `true`
- `$contains("abracadabra", /a.*a/)` => `true`
- `$contains("abracadabra", /ar.*a/)` => `false`
- `$contains("Hello World", /wo/)` => `false`
- `$contains("Hello World", /wo/i)` => `true`
- `Phone[$contains(number, /^077/)]` => `{ "type": "mobile", "number": "077 7700 1234" }`

## `$split()`
__Signature:__ `$split(str, separator [, limit])`

Splits the `str` parameter into an array of substrings.

The `separator` parameter can either be a string or a [regular expression](regex) (regex).  If it is a string, it specifies the characters within `str` about which it should be split.  If it is the empty string, `str` will be split into an array of single characters.  If it is a regex, it splits the string around any sequence of characters that match the regex.  A [custom matcher](regex#writing-a-custom-matcher) function can be used in place of a regex; it is an error if it doesn't return a match object ([T1010](errors#t1010)).

The optional `limit` parameter is a number that specifies the maximum number of substrings to include in the resultant array.  Any additional substrings are discarded.  If `limit` is not specified, then `str` is fully split with no limit to the size of the resultant array.  If `limit` is 0, the result is an empty array, and if it is not an integer, its fractional part is ignored.  It is an error if `limit` is negative ([D3020](errors#d3020)).

If `str` is not specified (i.e. this function is invoked with only `separator`, or `separator` and `limit`), then the context value is used as the value of `str`.  If `str` or `separator` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string, if `separator` is neither a string nor a regex, or if `limit` is not a number ([T0410](errors#t0410)).

__Examples__

- `$split("so many words", " ")` => `[ "so", "many", "words" ]`
- `$split("so many words", " ", 2)` => `[ "so", "many" ]`
- `$split("Hello", "")` => `[ "H", "e", "l", "l", "o" ]`
- `$split("too much, punctuation. hard; to read", /[ ,.;]+/)` => `["too", "much", "punctuation", "hard", "to", "read"]`

## `$join()`
__Signature:__ `$join(array[, separator])`

Joins an array of component strings into a single concatenated string with each component string separated by the optional `separator` parameter.  If `separator` is not specified (or is undefined), then it is assumed to be the empty string, i.e. no separator between the component strings.

If `array` is a single string rather than an array, then it is treated as an array containing that string.  If `array` is undefined (e.g. a path that matches nothing), then this function returns undefined.  If `array` is an empty array, the result is the empty string.

It is an error if `array` contains an item that isn't a string, or if `array` is neither a string nor an array ([T0412](errors#t0412)).  It is an error if `separator` is not a string ([T0410](errors#t0410)).

__Examples__

- `$join(['a','b','c'])` => `"abc"`
- `$split("too much, punctuation. hard; to read", /[ ,.;]+/, 3) ~> $join(', ')` => `"too, much, punctuation"`

## `$match()`
__Signature:__ `$match(str, pattern [, limit])`

Applies the `str` string to the `pattern` [regular expression](regex) and returns an object for each occurrence of a match within `str`, containing information about that match.  The results form a [result sequence](simple#result-sequences): a single result is returned on its own, not in an array, and if there are no results, then this function returns undefined.  To always get an array when there are results, add `[]` after the function call, as in `$match(str, pattern)[]`.

Each object contains the following fields:

- `match` - the substring that was matched by the regex.
- `index` - the offset (starting at zero) within `str` of this match.
- `groups` - if the regex contains capturing groups (parentheses), this contains an array of strings representing each captured group.

A [custom matcher](regex#writing-a-custom-matcher) function can be used in place of a regex; it is an error if it doesn't return a match object ([T1010](errors#t1010)).

The optional `limit` parameter is a number that specifies the maximum number of matches to return.  If it is not an integer, its fractional part is ignored.  It is an error if `limit` is negative ([D3040](errors#d3040)).

If `str` is not specified (i.e. this function is invoked with only `pattern`, or `pattern` and `limit`), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string ([T0410](errors#t0410)).

__Examples__

`$match("ababbabbcc",/a(b+)/)` =>
```
[
  {
    "match": "ab",
    "index": 0,
    "groups": ["b"]
  },
  {
    "match": "abb",
    "index": 2,
    "groups": ["bb"]
  },
  {
    "match": "abb",
    "index": 5,
    "groups": ["bb" ]
  }
]
```

A single match is returned on its own:

- `$match("abc", /b/)` => `{"match": "b", "index": 1, "groups": []}`

## `$replace()`
__Signature:__ `$replace(str, pattern, replacement [, limit])`

Finds occurrences of `pattern` within `str` and replaces them with `replacement`.

The `pattern` parameter can either be a string or a [regular expression](regex) (regex).  If it is a string, it specifies the substring(s) within `str` which should be replaced.  It is an error if it is the empty string ([D3010](errors#d3010)).  If it is a regex, it is used to find the substrings to replace, and it is an error if any match after the first one, up to the `limit`, is the empty string ([D1004](errors#d1004)).  A [custom matcher](regex#writing-a-custom-matcher) function can be used in place of a regex; it is an error if it doesn't return a match object ([T1010](errors#t1010)).

The `replacement` parameter can either be a string or a function.  If it is a string, it specifies the sequence of characters that replace the substring(s) that are matched by `pattern`.  If `pattern` is a regex, then the `replacement` string can refer to the characters that were matched by the regex as well as any of the captured groups using a `$` followed by a number `N`:

- If `N = 0`, then it is replaced by the substring matched by the regex as a whole.  Any digits after the `0` are copied unchanged.
- If `N > 0`, then it is replaced by the substring captured by the Nth parenthesised group in the regex, or by the empty string if that group did not take part in the match.  `N` is the longest run of the digits after the `$` that isn't greater than the number of groups, and the digits after it are copied unchanged.  For example, if the regex has 13 groups, then `$18` is replaced by the substring captured by group 1, followed by `8`.
- If the first digit after the `$` is greater than the number of captured groups, then the `$` and that digit are replaced by the empty string.
- A literal `$` character must be written as `$$` in the `replacement` string.  A `$` that is not followed by a digit or another `$` is copied unchanged.

If the `replacement` parameter is a function, then it is invoked for each match of the `pattern`, whether it is a string or a regex.  The `replacement` function must take a single parameter, the match object described for [`$match()`](#match), with the fields `match`, `index` and `groups` (which is empty if `pattern` is a string), and must return a string.  It is an error if it returns a value that isn't a string ([D3012](errors#d3012)).

The optional `limit` parameter is a number that specifies the maximum number of replacements to make before stopping.  The remainder of the input beyond this limit will be copied to the output unchanged.  If `limit` is 0, `str` is returned unchanged, and if it is not an integer, its fractional part is ignored.  It is an error if `limit` is negative ([D3011](errors#d3011)).

If `str` is not specified (i.e. this function is invoked with only `pattern` and `replacement`, or with `pattern`, `replacement` and `limit`), then the context value is used as the value of `str`.  If `str`, `pattern` or `replacement` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` is not a string, or if `limit` is not a number ([T0410](errors#t0410)).

__Examples__

  <div class="jsonata-ex">
    <div>$replace("John Smith and John Jones", "John", "Mr")</div>
    <div>"Mr Smith and Mr Jones"</div>
  </div>

  <div class="jsonata-ex">
    <div>$replace("John Smith and John Jones", "John", "Mr", 1)</div>
    <div>"Mr Smith and John Jones"</div>
  </div>

  <div class="jsonata-ex">
    <div>$replace("abracadabra", /a.*?a/, "*")</div>
    <div>"*c*bra"</div>
  </div>

  <div class="jsonata-ex">
    <div>$replace("John Smith", /(\w+)\s(\w+)/, "$2, $1")</div>
    <div>"Smith, John"</div>
  </div>

  <div class="jsonata-ex">
    <div>$replace("265USD", /([0-9]+)USD/, "$$$1")</div>
    <div>"$265"</div>
  </div>

  <div class="jsonata-ex">
    <div>$replace("abcd", /(ab)|(a)/, "[1=$1][2=$2]")</div>
    <div>"[1=ab][2=]cd"</div>
  </div>

  <div class="jsonata-ex">
    <div>(
  $convert := function($m) {
    ($number($m.groups[0]) - 32) * 5/9 & "C"
  };
  $replace("temperature = 68F today", /(\d+)F/, $convert)
)</div>
    <div>"temperature = 20C today"</div>
  </div>

  <div class="jsonata-ex">
    <div>$replace("2026-12-04", /\d/, function($m) { $m.index &lt; 4 ? $m.match : "#" })</div>
    <div>"2026-##-##"</div>
  </div>

  <div class="jsonata-ex">
    <div>$replace("abcb", "b", function($m) { "[" & $m.index & "]" })</div>
    <div>"a[1]c[3]"</div>
  </div>


## `$eval()`
__Signature:__ `$eval(expr [, context])`

Parses and evaluates the string `expr`, which contains literal JSON or a JSONata expression, using the current context as the context for evaluation.  The expression can use the variables that are in scope where `$eval()` is called, but a variable that it binds isn't visible outside it.

Optionally override the context by specifying the second parameter, `context`.  If `context` is an array, then the expression is evaluated once, with the whole array as its context.

If `expr` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `expr` is not a valid expression ([D3120](errors#d3120)), or if evaluating it raises an error ([D3121](errors#d3121)).

__Examples__


<div class="jsonata-ex">
  <div>$eval("[1,2,3]")</div>
  <div>[1, 2, 3]</div>
</div>

<div class="jsonata-ex">
  <div>$eval('[1,$string(2),3]')</div>
  <div>[1,"2",3]</div>
</div>

<div class="jsonata-ex">
  <div>$eval("a + b", {"a": 1, "b": 2})</div>
  <div>3</div>
</div>

## `$base64encode()`
__Signature:__ `$base64encode(str)`

Converts the string `str` to the base 64 encoding of its UTF-8 bytes.  An ASCII character is one byte, and any other character is two, three or four bytes.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__

- `$base64encode("myuser:mypass")` => `"bXl1c2VyOm15cGFzcw=="`
- `$base64encode("Grüße")` => `"R3LDvMOfZQ=="`


## `$base64decode()`
__Signature:__ `$base64decode(str)`

Decodes the base 64 string `str` to bytes, and returns the string that those bytes encode in UTF-8.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

__Examples__

- `$base64decode("bXl1c2VyOm15cGFzcw==")` => `"myuser:mypass"`
- `$base64decode("44OB44O844K6")` => `"チーズ"`

## `$encodeUrlComponent()`
__Signature:__ `$encodeUrlComponent(str)`

Encodes a Uniform Resource Locator (URL) component by replacing each instance of certain characters by one, two, three, or four escape sequences representing the UTF-8 encoding of the character.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` contains an unpaired surrogate, such as `"\uD800"`, which has no UTF-8 encoding ([D3140](errors#d3140)).

__Examples__

- `$encodeUrlComponent("?x=test")` => `"%3Fx%3Dtest"`

## `$encodeUrl()`
__Signature:__ `$encodeUrl(str)`

Encodes a Uniform Resource Locator (URL) by replacing each instance of certain characters by one, two, three, or four escape sequences representing the UTF-8 encoding of the character.  Unlike [`$encodeUrlComponent()`](#encodeurlcomponent), it does not escape the characters that give a URL its structure, such as `:`, `/`, `?` and `=`.

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` contains an unpaired surrogate, such as `"\uD800"`, which has no UTF-8 encoding ([D3140](errors#d3140)).

__Examples__

- `$encodeUrl("https://mozilla.org/?x=шеллы")` => `"https://mozilla.org/?x=%D1%88%D0%B5%D0%BB%D0%BB%D1%8B"`

## `$decodeUrlComponent()`
__Signature:__ `$decodeUrlComponent(str)`

Decodes a Uniform Resource Locator (URL) component previously created by [`$encodeUrlComponent()`](#encodeurlcomponent).

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` contains a malformed escape sequence, such as `%E0%A4%A` ([D3140](errors#d3140)).

__Examples__

- `$decodeUrlComponent("%3Fx%3Dtest")` => `"?x=test"`

## `$decodeUrl()`
__Signature:__ `$decodeUrl(str)`

Decodes a Uniform Resource Locator (URL) previously created by [`$encodeUrl()`](#encodeurl).

If `str` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `str`.  If `str` is undefined (e.g. a path that matches nothing), then this function returns undefined.

It is an error if `str` contains a malformed escape sequence, such as `%E0%A4%A` ([D3140](errors#d3140)).

__Examples__

- `$decodeUrl("https://mozilla.org/?x=%D1%88%D0%B5%D0%BB%D0%BB%D1%8B")` => `"https://mozilla.org/?x=шеллы"`
