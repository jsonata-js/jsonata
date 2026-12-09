---
id: construction
title: Building result structures
sidebar_label: Result Structures
---

So far, we have discovered how to extract values from a JSON document, and how to manipulate the data using numeric, string and other operators.  It is useful to be able to specify how this processed data is presented in the output.

## Array constructors

As [previously observed](simple#result-sequences), when a location path matches multiple values in the input document, these values are returned as an array.  The values might be objects or arrays, and as such will have their own structure, but the _matched values_ themselves are at the top level in the resultant array.

It is possible to build extra structure into the resultant array by specifying the construction of arrays (or [objects](#object-constructors)) within the location path expression.  At any point in a location path where a field reference is expected, a pair of square brackets `[]` can be inserted to specify that the results of the expression within those brackets should be contained within a new array in the output.  Commas are used to separate multiple expressions within the array constructor.

Array constructors can also be used within location paths for making multiple selections without the broad brush use of [wildcards](predicate#wildcards).

The expressions in an array constructor are evaluated in the current context, and their results are added to the new array in order:

- a result that is [undefined](simple#undefined) adds nothing, so `[Other.Nothing]` gives an empty array, the same as `[]`;
- a result that is a [sequence](processing#sequences) of values, or an array selected from the input, adds each of its values, so `[Phone.type]` gives a flat array of the four types;
- a result that is an array built by an array constructor is added as a single item, so `[1, [2, 3]]` keeps the inner array.

The [range operator](numeric-operators#-range) can be used inside an array constructor, e.g. `[1..5]`.

When an array constructor is the last step of a path, the context values of that step each produce their own array, and these arrays aren't flattened into the result, as the examples below show.  If there is only one context value, the result is its array; add `[]` to the path to get an array that contains it instead (see [Singleton array and value equivalence](predicate#singleton-array-and-value-equivalence)).

A predicate can follow an array constructor to select from the new array, e.g. `[1, 2, [3, 4]][-1]` gives `[3, 4]`.

__Examples__

- The four email addresses are returned in a flat array.
  <div class="jsonata-ex">
    <div>Email.address</div>
    <div>[
  "fred.smith@my-work.com",
  "fsmith@my-work.com",
  "freddy@my-social.com",
  "frederic.smith@very-serious.com"
]</div>
  </div>

- Each email object generates an array of addresses.
  <div class="jsonata-ex">
    <div>Email.[address]</div>
    <div>[
  [ "fred.smith@my-work.com",  "fsmith@my-work.com" ],
  [ "freddy@my-social.com", "frederic.smith@very-serious.com" ]
]</div>
  </div>

- Selects the `City` value of both `Address` and `Alternative.Address` objects.
  <div class="jsonata-ex">
    <div>[Address, Other.`Alternative.Address`].City</div>
    <div>[ "Winchester", "London" ]</div>
  </div>

## Object constructors

In a similar manner to the way arrays can be constructed, JSON objects can also be constructed in the output.  At any point in a location path where a field reference is expected, a pair of braces `{}` can be inserted, containing key/value pairs separated by commas, with each key and value separated by a colon: `{key1: value1, key2: value2}`.  The keys and values can either be literals or can be expressions. The key must either be a string or an expression that evaluates to a string.

When an object constructor follows an expression that selects multiple values, the object constructor will create a single object that contains the key/value pairs for all of those context values.  If an array of objects is required (one for each context value), then the object constructor should immediately follow the dot '.' operator.  The first form groups the values by key; it is the [reduce operator](path-operators#---reduce).

The key and value expressions are evaluated in the current context.  It is an error if a key evaluates to a value that isn't a string ([T1003](errors#t1003)), e.g. `{1: "one"}`.  A pair whose value evaluates to undefined is left out of the object (see [Empty sequences and singleton sequences](simple#empty-sequences-and-singleton-sequences)), so `{"test": ()}` gives `{}`.  It is an error if two of the key/value pairs give the same key ([D1009](errors#d1009)), e.g. `{"a": 1, "a": 2}`.  JSON objects are unordered, so the order of the keys in the constructed object isn't defined.

__Examples__

- The keys and the values can be expressions.
  <div class="jsonata-ex">
    <div>{FirstName &amp; " " &amp; Surname: Age}</div>
    <div>{ "Fred Smith": 28 }</div>
  </div>

- A pair whose value is undefined is left out.
  <div class="jsonata-ex">
    <div>{"city": Address.City, "fax": Phone[type='fax'].number}</div>
    <div>{ "city": "Winchester" }</div>
  </div>

- Produces an array of objects (one for each phone).
  <div class="jsonata-ex">
    <div>Phone.{type: number}</div>
    <div>[
  { "home": "0203 544 1234" }, 
  { "office": "01962 001234" }, 
  { "office": "01962 001235" }, 
  { "mobile": "077 7700 1234"  } 
]</div>
  </div>

- Combines the key/value pairs into a single object.  See [Grouping](sorting-grouping#grouping) for more details.
  <div class="jsonata-ex">
    <div>Phone{type: number}</div>
    <div>{
  "home": "0203 544 1234",
  "office": [
    "01962 001234",
    "01962 001235"
  ],
  "mobile": "077 7700 1234"
}</div>
  </div>

- Combines the key/value pairs into a single object.  In this case, for consistency, all numbers are grouped into arrays. See [Singleton array and value equivalence](predicate#singleton-array-and-value-equivalence) for more details.
  <div class="jsonata-ex">
    <div>Phone{type: number[]}</div>
    <div>{
  "home": [
    "0203 544 1234"
  ],
  "office": [
    "01962 001234",
    "01962 001235"
  ],
  "mobile": [
    "077 7700 1234"
  ]
}</div>
  </div>


## JSON literals

The array and object constructors use the standard JSON syntax for JSON arrays and JSON objects.  In addition to this, values of the other JSON data types can be entered into an expression using their native JSON syntax:
- strings - `"hello world"`
- numbers - `34.5`
- Booleans - `true` or `false`
- nulls - `null`
- objects - `{"key1": "value1", "key2": "value2"}`
- arrays - `["value1", "value2"]`

__JSONata is a superset of JSON.__ This means that any valid JSON document is also a valid JSONata expression.  This property allows you to use a JSON document as a template for the desired output, and then replace parts of it with expressions to insert data into the output from the input document.

A string literal can be enclosed in single quotes as well as double quotes, and can contain the [JSON escape sequences](https://tools.ietf.org/html/rfc7159#section-7) (see [String expressions](expressions#string-expressions)).  It is an error if a string literal isn't closed with the quote it started with ([S0101](errors#s0101)), if it contains a backslash that doesn't start one of the JSON escape sequences ([S0103](errors#s0103)), or if `\u` isn't followed by 4 hexadecimal digits ([S0104](errors#s0104)).

A number literal has the syntax of a JSON number.  A minus sign in front of it is the negation operator, so `-42` is also a number.  It is an error if a number literal is too large to be represented as a JSON number ([S0102](errors#s0102)), e.g. `10e1000`.

`null` is a value, which is different from undefined: `[null]` is an array that contains `null`, but `[Other.Nothing]` is an empty array.

In a path, a string literal is a field name, so `"Address"."City"` is the same as `Address.City`.  A number can't be a step in a path ([S0213](errors#s0213)).

__Examples__

- `'hello'` => `"hello"`
- `"Wayne's World"` => `"Wayne's World"`
- `"\u03BB-calculus rocks"` => `"λ-calculus rocks"`
- `6.022e23` => `6.022e+23`
- `[1, "two", [true, null]]` => `[1, "two", [true, null]]`
- `"Address"."City"` => `"Winchester"`
