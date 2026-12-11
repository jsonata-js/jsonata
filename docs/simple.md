---
id: simple
title: Simple Queries
sidebar_label: Simple Queries
---

To support the extraction of values from a JSON structure, a location path syntax is defined. In common with XPath, this will select all possible values in the document that match the specified location path.  The two structural constructs of JSON are objects and arrays.

## Navigating JSON Objects

A JSON object is an associative array (a.k.a. map or hash). The location path syntax to navigate into an arbitrarily deeply nested structure of JSON objects comprises the field names separated by dot '.' delimiters. The expression returns the JSON value referenced after navigating to the last step in the location path.  If during the navigation of the location path, a field is not found, then the expression is [undefined](#undefined).  No errors are thrown as a result of non-existing data in the input document.

The following sample JSON document is used by examples throughout this documentation, unless another document is shown:

```json
{
  "FirstName": "Fred",
  "Surname": "Smith",
  "Age": 28,
  "Address": {
    "Street": "Hursley Park",
    "City": "Winchester",
    "Postcode": "SO21 2JN"
  },
  "Phone": [
    {
      "type": "home",
      "number": "0203 544 1234"
    },
    {
      "type": "office",
      "number": "01962 001234"
    },
    {
      "type": "office",
      "number": "01962 001235"
    },
    {
      "type": "mobile",
      "number": "077 7700 1234"
    }
  ],
  "Email": [
    {
      "type": "work",
      "address": ["fred.smith@my-work.com", "fsmith@my-work.com"]
    },
    {
      "type": "home",
      "address": ["freddy@my-social.com", "frederic.smith@very-serious.com"]
    }
  ],
  "Other": {
    "Over 18 ?": true,
    "Misc": null,
    "Alternative.Address": {
      "Street": "Brick Lane",
      "City": "London",
      "Postcode": "E1 6RF"
    }
  }
}
```

Examples that start with `Account` use the [Invoice sample](#invoice-sample) at the end of this page instead. Both documents are also available as samples in the [JSONata exerciser](https://try.jsonata.org).

#### Examples

Here are some example expressions and their results when applied to the above JSON document:

- Returns a JSON string ("double quoted")
  <div class="jsonata-ex">
    <div>Surname</div>
    <div>"Smith"</div>
  </div>

- Returns a JSON number
  <div class="jsonata-ex">
    <div>Age</div>
    <div>28</div>
  </div>

- Field references are separated by '.'
  <div class="jsonata-ex">
    <div>Address.City</div>
    <div>"Winchester"</div>
  </div>

- Matches the path and returns the null value
  <div class="jsonata-ex">
    <div>Other.Misc</div>
    <div>null</div>
  </div>

- Path not found.  The result is [undefined](#undefined)
  <div class="jsonata-ex">
    <div>Other.Nothing</div>
    <div></div>
  </div>

- A field name that contains whitespace or an operator character must be enclosed in backticks (see [Field names](syntax#field-names))
  <div class="jsonata-ex">
    <div>Other.`Over 18 ?`</div>
    <div>true</div>
  </div>


### Wildcards

Use [`*`](path-operators#-wildcard) in place of a field name to select the values of all of the fields of an object.  As for any other step, values that are arrays are [flattened](#sequence-flattening) into the result, so `*` selects the items of the `Phone` and `Email` arrays rather than the arrays themselves.

JSON doesn't define an order for the fields of an object, so the order of the values that `*` selects isn't defined either.  This implementation returns them in the order of the fields in the input, but other implementations of JSONata may not.

#### Examples

- Select the values of all the fields of `Address`
  <div class="jsonata-ex">
    <div>Address.*</div>
    <div>[ "Hursley Park", "Winchester", "SO21 2JN" ]</div>
  </div>

- Select the `Postcode` value of any child object
  <div class="jsonata-ex">
    <div>*.Postcode</div>
    <div>"SO21 2JN"</div>
  </div>

- Select the values of any field, and the items of any array, whose `type` is `"home"`
  <div class="jsonata-ex">
    <div>*[type='home']</div>
    <div>[
  { "type": "home", "number": "0203 544 1234" },
  { "type": "home", "address": [ "freddy@my-social.com", "frederic.smith@very-serious.com" ] }
]</div>
  </div>

### Descendants

Use the [descendant wildcard](path-operators#-descendants) `**` instead of `*` to traverse all descendants (a multi-level wildcard).

#### Examples

- Select all `Postcode` values, regardless of how deeply nested they are in the structure
  <div class="jsonata-ex">
    <div>**.Postcode</div>
    <div>[ "SO21 2JN", "E1 6RF" ]</div>
  </div>

## Navigating JSON Arrays

JSON arrays are used when an ordered collection of values is required.  Each value in the array is associated with an index (position) rather than a name, so in order to address individual values in an array, extra syntax is required to specify the index.  This is done using square brackets after the field name of the array.  If the square brackets contain a number, or an expression that evaluates to a number, then the number represents the index of the value to select.  Indexes are zero offset, i.e. the first value in an array `arr` is `arr[0]`.  If the number is not an integer, then it is rounded _down_ to an integer.  If the expression in square brackets is non-numeric, or is an expression that doesn't evaluate to a number, then it is treated as a [predicate](predicate#predicates).

Negative indexes count from the end of the array, for example, `arr[-1]` will select the last value, `arr[-2]` the second to last, etc. If an index is specified that exceeds the size of the array, then nothing is selected.

If no index is specified for an array (i.e. no square brackets after the field reference), then the whole array is selected. If the array contains objects, and the location path selects fields within these objects, then each object within the array will be queried for selection.

#### Examples

- Returns the first item (an object)
  <div class="jsonata-ex">
    <div>Phone[0]</div>
    <div>{ "type": "home", "number": "0203 544 1234" }</div>
  </div>

- Returns the second item
  <div class="jsonata-ex">
    <div>Phone[1]</div>
    <div>{ "type": "office", "number": "01962 001234" }</div>
  </div>

- Returns the last item
  <div class="jsonata-ex">
    <div>Phone[-1]</div>
    <div>{ "type": "mobile", "number": "077 7700 1234" }</div>
  </div>

- Negative indexes count from the end
  <div class="jsonata-ex">
    <div>Phone[-2]</div>
    <div>{ "type": "office", "number": "01962 001235" }</div>
  </div>

- Doesn't exist - the result is [undefined](#undefined)
  <div class="jsonata-ex">
    <div>Phone[8]</div>
    <div></div>
  </div>

- Selects the `number` field in the first item
  <div class="jsonata-ex">
    <div>Phone[0].number</div>
    <div>"0203 544 1234"</div>
  </div>

- No index is given to `Phone` so it selects all of them (the whole array), then it selects all the `number` fields for each of them
  <div class="jsonata-ex">
    <div>Phone.number</div>
    <div>[ "0203 544 1234", "01962 001234", "01962 001235", "077 7700 1234" ]</div>
  </div>

- You might expect it to return just the first number, but it returns the first number of each of the items selected by `Phone`
  <div class="jsonata-ex">
    <div>Phone.number[0]</div>
    <div>[ "0203 544 1234", "01962 001234", "01962 001235", "077 7700 1234" ]</div>
  </div>

- Applies the index to the array returned by `Phone.number`. One use of [parentheses](expressions#grouping).
  <div class="jsonata-ex">
    <div>(Phone.number)[0]</div>
    <div>"0203 544 1234"</div>
  </div>

- Returns a range of items by creating an array of indexes
  <div class="jsonata-ex">
    <div>Phone[[0..1]]</div>
    <div>[
  { "type": "home", "number": "0203 544 1234" },
  { "type": "office", "number": "01962 001234" }
]</div>
  </div>


## Result sequences

A location path can match any number of values. The values it matches form a _result sequence_, and what the expression returns depends on how many values are in it:

- No values: the expression is [undefined](#undefined)
  <div class="jsonata-ex">
    <div>Phone[type='fax'].number</div>
    <div></div>
  </div>

- One value: the expression returns the value on its own, not in an array
  <div class="jsonata-ex">
    <div>Phone[type='mobile'].number</div>
    <div>"077 7700 1234"</div>
  </div>

- More than one value: the expression returns an array of them
  <div class="jsonata-ex">
    <div>Phone[type='office'].number</div>
    <div>[ "01962 001234", "01962 001235" ]</div>
  </div>

### Always returning an array

A program that uses the result of an expression may need it in the same form whatever the number of values that a path matches. To make a path return an array even when it matches a single value, add empty square brackets `[]` to a step of the path:

- `Address[].City` => `["Winchester"]`
- `Phone[0][].number` => `["0203 544 1234"]`
- `Phone[][type='home'].number` => `["0203 544 1234"]`
- `Phone[type='office'].number[]` => `["01962 001234", "01962 001235"]`

The `[]` can be placed on either side of a predicate, and on any step of the path.

The `[]` makes the value an array for the rest of the expression as well as in the result, so a function sees an array: `$type(Address[].City)` is `"array"`.  But it doesn't build a new array, as an [array constructor](construction#array-constructors) does.  If a later step in a path selects the value, for example as the value of a field, then that step gives the single value again, whereas an array built by an array constructor stays an array:

- `Phone{type: number[]}` => `{ "home": [ "0203 544 1234" ], "office": [ "01962 001234", "01962 001235" ], "mobile": [ "077 7700 1234" ] }`
- `Phone{type: number[]}.home` => `"0203 544 1234"`
- `Phone{type: [number]}.home` => `[ "0203 544 1234" ]`

## Sequence flattening

When a step in a path is applied to more than one value, its results are combined into one flat sequence, even where each result is an array. Each `Email` object has an array of two addresses, but the result is a single array of all four:

- Flattens the arrays of addresses into one
  <div class="jsonata-ex">
    <div>Email.address</div>
    <div>[
  "fred.smith@my-work.com",
  "fsmith@my-work.com",
  "freddy@my-social.com",
  "frederic.smith@very-serious.com"
]</div>
  </div>

- An array selected from a single value is returned as it is
  <div class="jsonata-ex">
    <div>Email[type='work'].address</div>
    <div>[ "fred.smith@my-work.com", "fsmith@my-work.com" ]</div>
  </div>

- An [array constructor](construction#array-constructors) in the step keeps the structure, with an array for each `Email` object
  <div class="jsonata-ex">
    <div>Email.[address]</div>
    <div>[
  [ "fred.smith@my-work.com", "fsmith@my-work.com" ],
  [ "freddy@my-social.com", "frederic.smith@very-serious.com" ]
]</div>
  </div>

Flattening removes only one level of nesting: arrays inside the arrays that a step returns are kept. See [Sequences](processing#sequences) for the precise rules.

## Undefined

An expression that has no value is _undefined_.  A path that matches nothing is undefined, and so is a variable that hasn't been assigned a value, and a function or operator that has no result for its arguments, such as [`$uppercase()`](string-functions#uppercase) of an undefined string.  Undefined is the same as an _empty sequence_, a [sequence](processing#sequences) with no values.

Being undefined isn't an error.  The expressions that use an undefined value usually leave it out, as the next section shows, and if the whole expression is undefined, then it has no result.

Undefined is different from `null`, which is a JSON value: `[null]` is an array that contains `null`, but `[Other.Nothing]` is an empty array.

## Empty sequences and singleton sequences

A path that matches nothing gives an _empty sequence_, which is [undefined](#undefined).  The expressions that use it leave it out:

- An object constructor leaves out the key/value pair
  <div class="jsonata-ex">
    <div>{ "mobile": Phone[type='mobile'].number, "fax": Phone[type='fax'].number }</div>
    <div>{ "mobile": "077 7700 1234" }</div>
  </div>

- An array constructor adds nothing to the array
  <div class="jsonata-ex">
    <div>[ Phone[type='mobile'].number, Phone[type='fax'].number ]</div>
    <div>[ "077 7700 1234" ]</div>
  </div>

- String concatenation treats it as an empty string
  <div class="jsonata-ex">
    <div>"Fax: " &amp; Phone[type='fax'].number</div>
    <div>"Fax: "</div>
  </div>

An [arithmetic operator](numeric-operators) with an undefined operand is undefined, e.g. `Age + Other.Nothing`.  The [comparison operators](comparison-operators) `=`, `!=` and `in` with an undefined operand return `false`: both `Other.Nothing = 1` and `Other.Nothing != 1` are `false`.  The other comparison operators, such as `<`, are undefined. Most functions return undefined when an argument is undefined, e.g. `$uppercase(Other.Nothing)`, but some don't: `$count(Other.Nothing)` is `0`. To test whether a value is undefined, use [`$exists()`](boolean-functions#exists); to replace it with a default value, use the [coalescing operator](other-operators#-coalescing) `??`.

A path that matches one value gives a _singleton sequence_, which is treated as the value itself. So a path that matches one value can be used wherever a single value is expected:

- Passes the one mobile number to a function that takes a string
  <div class="jsonata-ex">
    <div>$substringBefore(Phone[type='mobile'].number, " ")</div>
    <div>"077"</div>
  </div>

The same function given the two office numbers raises a [type error](errors#t0410), because its first argument must be one string, not an array: `$substringBefore(Phone[type='office'].number, " ")`.

A single value can also be used where an array is expected, as if it were an array that contains only that value:

- A step applies to a single value as it does to each item of an array, so a path works in the same way whether a field holds one object or an array of objects: `Address.City` and `Phone.number` are written alike.
- An index or a predicate applies to a single value as to an array of one item.
- A function parameter that takes an array accepts a single value (see [Function signatures](programming#function-signatures)).

But an array that contains one value is still an array, whether it is the value of a field in the input or is built by an [array constructor](construction#array-constructors), so it isn't equal to the value, and arithmetic on it is an error ([T2001](errors#t2001)).

__Examples__

- `Address.City[0]` => `"Winchester"`
- `$count(Address.City)` => `1`
- `[1] = 1` => `false`

## Top level arrays, nested arrays and array flattening

Consider the JSON document:

    [
      { "ref": [ 1,2 ] },
      { "ref": [ 3,4 ] }
    ]

At the top level, we have an array rather than an object.  If we want to select the first object in this top level array, we don't have a field name to append the `[0]` to.  We can't use `[0]` on its own because that clashes with the [array constructor](construction#array-constructors) syntax.  However, we can use the _context_ reference `$` to refer to the whole document as follows:

- `$` at the start of an expression refers to the entire input document
  <div class="jsonata-ex">
    <div>$[0]</div>
    <div>{ "ref": [ 1,2 ] }</div>
  </div>

- `.ref` here returns the entire internal array
  <div class="jsonata-ex">
    <div>$[0].ref</div>
    <div>[ 1,2 ]</div>
  </div>

- Returns the first item of the internal array
  <div class="jsonata-ex">
    <div>$[0].ref[0]</div>
    <div>1</div>
  </div>

- Despite the structure of the nested array, the resultant selection is flattened into a single flat array.  The original nested structure of the input arrays is lost. See [Array constructors](construction#array-constructors) for how to maintain the original structure in the results.
  <div class="jsonata-ex">
    <div>$.ref</div>
    <div>[ 1, 2, 3, 4 ]</div>
  </div>

- When the input is an array, the first step of a path is applied to the whole array, so an index on that step selects from all of the values it matched
  <div class="jsonata-ex">
    <div>ref[0]</div>
    <div>1</div>
  </div>

- After `$`, the next step is applied to each item of the array in turn, so the index selects from the values of each item
  <div class="jsonata-ex">
    <div>$.ref[0]</div>
    <div>[ 1, 3 ]</div>
  </div>

## Invoice sample

Examples that start with `Account` use this document:

```json
{
  "Account": {
    "Account Name": "Firefly",
    "Order": [
      {
        "OrderID": "order103",
        "Product": [
          {
            "Product Name": "Bowler Hat",
            "ProductID": 858383,
            "SKU": "0406654608",
            "Description": {
              "Colour": "Purple",
              "Width": 300,
              "Height": 200,
              "Depth": 210,
              "Weight": 0.75
            },
            "Price": 34.45,
            "Quantity": 2
          },
          {
            "Product Name": "Trilby hat",
            "ProductID": 858236,
            "SKU": "0406634348",
            "Description": {
              "Colour": "Orange",
              "Width": 300,
              "Height": 200,
              "Depth": 210,
              "Weight": 0.6
            },
            "Price": 21.67,
            "Quantity": 1
          }
        ]
      },
      {
        "OrderID": "order104",
        "Product": [
          {
            "Product Name": "Bowler Hat",
            "ProductID": 858383,
            "SKU": "040657863",
            "Description": {
              "Colour": "Purple",
              "Width": 300,
              "Height": 200,
              "Depth": 210,
              "Weight": 0.75
            },
            "Price": 34.45,
            "Quantity": 4
          },
          {
            "ProductID": 345664,
            "SKU": "0406654603",
            "Product Name": "Cloak",
            "Description": {
              "Colour": "Black",
              "Width": 30,
              "Height": 20,
              "Depth": 210,
              "Weight": 2
            },
            "Price": 107.99,
            "Quantity": 1
          }
        ]
      }
    ]
  }
}
```
