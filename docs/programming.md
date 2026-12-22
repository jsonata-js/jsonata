---
id: programming
title: Functions
sidebar_label: Functions
---

A function is a value, like a string or a number: it can be bound to a variable, passed to a function as an argument, and returned by a function. The built-in functions are the values of variables such as [`$uppercase`](string-functions#uppercase) and [`$sum`](aggregation-functions#sum), and the Function Library, starting with [String functions](string-functions), describes them. This page describes how functions are invoked and defined, and how they can be combined.

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## Invoking a function

A function is invoked by following it, usually a variable whose value is a function, with its arguments in parentheses, separated by commas. A function call can be a step of a path, and it is then invoked once for each context value of the step.

It is an error to invoke a value that isn't a function ([T1006](errors#t1006)). If it is the name of a built-in function without its `$`, as in `uppercase("x")`, the error is [T1005](errors#t1005).

__Examples__

- `$uppercase("Hello")` => `"HELLO"`
- `$substring("hello world", 0, 5)` => `"hello"`
- `$sum([1,2,3])` => `6`
- `Account.Order.Product.$string(Price)` => `["34.45", "21.67", "34.45", "107.99"]`

## Defining a function

`function($l, $w, $h){ $l * $w * $h }`

A function is defined by `function`, a list of parameters in parentheses, and a body in braces. `λ` can be written in place of `function`. The parameters are variables, and the body is an expression. When the function is invoked, its arguments are bound to its parameters, in order, and the value of the body is the result.

- A parameter that has no argument is undefined, and arguments after the last parameter are ignored.
- An optional [signature](#function-signatures), between the parameters and the body, checks the arguments before the body is evaluated.
- The body is evaluated with the context value and the variables of the place where the function is defined (see [Functions are closures](#functions-are-closures)).

The value of the definition is the function. It can be invoked at once, passed to another function, or bound to a variable and invoked by name anywhere in the variable's [scope](variables#scope).

__Examples__

- `function($l, $w, $h){ $l * $w * $h }(10, 10, 5)` => `500`
- `λ($x){ $x * 2 }(21)` => `42`

<div class="jsonata-ex">
  <div>(
  $volume := function($l, $w, $h){ $l * $w * $h };
  $volume(10, 10, 5)
)</div>
  <div>500</div>
</div>

## Function signatures

Functions can be defined with an optional signature which specifies the parameter types of the function.  If supplied,
the evaluation engine will validate the arguments passed to the function before it is invoked.  A dynamic error is
thrown if the argument list does not match the signature ([T0410](errors#t0410)).  The signature is written between the parameter
list and the body, as in `function($x, $y)<nn:n>{ $x + $y }`.

A function signature is a string of the form `<params:return>`. `params` is a list of type symbols, each one representing an input argument's type. `return` is a single type symbol representing the return value type.  The return type is optional, and it isn't checked.

Type symbols work as follows:

Simple types:

- `b` - Boolean
- `n` - number
- `s` - string
- `l` - `null`

Complex types:

- `a` - array; a value of any other type is passed as an array containing that value
- `o` - object
- `f` - function

Union types:

- `(sao)` - string, array or object
- `(o)` - same as `o`
- `u` - equivalent to `(bnsl)` i.e. Boolean, number, string or `null`
- `j` - any JSON type. Equivalent to `(bnsloa)` i.e. Boolean, number, string, `null`, object or array, but not function
- `x` - any type. Equivalent to `(bnsloaf)`
- `(uo)` - Boolean, number, string, `null` or object; a choice can include `u`, `j` and `x`

Parametrised types:

- `a<s>` - array of strings
- `a<o>` - array of objects
- `a<u>` - array of Booleans, numbers, strings or `null`s

The type in the angle brackets can be any type symbol except a choice, including `u`, `j` and `x`, and every item in the array must have that type ([T0412](errors#t0412)).  A single value of that type is passed as an array containing it.

Some examples of signatures of built-in JSONata functions:

- `$count` has signature `<a:n>`; it accepts an array and returns a number.
- `$append` has signature `<xx:a>`; it accepts two values of any type and returns an array.
- `$sum` has signature `<a<n>:n>`; it accepts an array of numbers and returns a number.
- `$reduce` has signature `<afj?:j>`; it accepts an array, a reducer function `f` and an optional initial value of any JSON type `j`, and returns a JSON value.

Each type symbol may also have *options* applied.

- `+` - one or more arguments of this type
  - E.g. `$zip` has signature `<a+>`; it accepts one array, or two arrays, or three arrays, or...
- `?` - optional argument
  - E.g. `$join` has signature `<a<s>s?:s>`; it accepts an array of strings and an optional joiner string which defaults to the empty string. It returns a string.
- `-` - if this argument is missing, use the context value ("focus").  It is an error if the context value isn't of this type ([T0411](errors#t0411)).
  - E.g. `$length` has signature `<s-:n>`; it can be called as `$length(OrderID)` (one argument) but equivalently as `OrderID.$length()`.


## Recursive functions

A function bound to a variable can invoke itself through that variable, because it sees the bindings made after its definition in the same block (see [Scope](variables#scope)). This allows recursive functions to be defined. For example:

<div class="jsonata-ex">
  <div>(
  $factorial:= function($x){ $x <= 1 ? 1 : $x * $factorial($x-1) };
  $factorial(4)
)</div>
  <div>24</div>
</div>

## Tail call optimization (Tail recursion)

Each invocation of a recursive function that isn't a tail call adds to the depth of the evaluation, so a function that recurses very many times can exhaust the memory of the process, or exceed the [`stack` guardrail](guardrails#stack-overflow) ([D1011](errors#d1011)). This implementation of factorial multiplies after the recursive invocation returns, so each invocation waits for the next:

```
(
  $factorial := function($x) {
    $x <= 1 ? 1 : $x * $factorial($x-1)
  };
  $factorial(170)
)
```

This implementation does the multiplication _before_ the function invokes itself, and carries the intermediate result in the second parameter `$acc` (accumulator):

```
(
  $factorial := function($x){(
    $iter := function($x, $acc) {
      $x <= 1 ? $acc : $iter($x - 1, $x * $acc)
    };
    $iter($x, 1)
  )};
  $factorial(170)
)
```

The invocation of `$iter` is the _last_ thing that `$iter` does. This is known as a _tail call_, and it replaces the invocation that made it rather than adding to the depth, so a function written in this way, which is [tail recursive](https://en.wikipedia.org/wiki/Tail_call), can recurse any number of times. An invocation is a tail call when nothing is left to do after it: when it is the body of the function, or the last expression of a [block](expressions#blocks), a branch of a [condition](conditional-logic) or the right-hand side of `?:` or `??` that is itself in one of those places.

## Higher order functions

A function, being a value, can be passed as an argument to another function, or returned from a function. Functions that process other functions are known as higher order functions. In this example:

```
(
  $twice := function($f) { function($x){ $f($f($x)) } };
  $add3 := function($y){ $y + 3 };
  $add6 := $twice($add3);
  $add6(7)
)
```
- The function stored in variable `$twice` is a higher order function.  It takes a parameter `$f` which is a function, and returns a function which takes a parameter `$x` which, when invoked, applies the function `$f` twice to `$x`.
- `$add3` stores a function that adds 3 to its argument.  Neither `$twice` nor `$add3` has been invoked yet.
- `$twice` is invoked by passing the function `$add3` as its argument.  This returns a function that applies `$add3` twice to _its_ argument.  This returned function is not invoked yet, but rather assigned to the variable `$add6`.
- Finally the function in `$add6` is invoked with the argument 7, resulting in 3 being added to it twice.  It returns 13.

## Functions are closures

A function keeps the context value and the variable bindings of the place where it is defined, and its body is evaluated with them wherever the function is invoked. It also sees the bindings made later in the same block, which is how a function can invoke itself (see [Scope](variables#scope)). This is known as _lexical scoping_, and a function together with the bindings that it keeps is a _closure_.

In this example, the function is defined where the context value is the `Account`, and invoked where it is each `Product` of an order, but `$` in its body is still the `Account`:

<div class="jsonata-ex">
  <div>Account.(
  $AccName := function() { $.`Account Name` };
  Order[OrderID = "order104"].Product{
    "Account": $AccName(),
    "SKU-" & $string(ProductID): `Product Name`
  }
)</div>
  <div>{
  "Account": "Firefly",
  "SKU-858383": "Bowler Hat",
  "SKU-345664": "Cloak"
}</div>
</div>

## Partial function application

Functions can be [partially applied](https://en.wikipedia.org/wiki/Partial_application) by invoking the function with one or more (but not all)
arguments replaced by a question mark `?` placeholder.  The result of this is another function whose arity (number of parameters) is reduced
by the number of arguments supplied to the original function.  This returned function can be treated like any other newly defined function,
e.g. bound to a variable, passed to a higher-order function, etc.

__Examples__

- Create a function to return the first five characters of a string by partially applying the `$substring` function
  <div class="jsonata-ex">
    <div>(
  $first5 := $substring(?, 0, 5);
  $first5("Hello, World")
)</div>
    <div>"Hello"</div>
  </div>

- A partially applied function can be further partially applied
  <div class="jsonata-ex">
    <div>(
  $firstN := $substring(?, 0, ?);
  $first5 := $firstN(?, 5);
  $first5("Hello, World")
)</div>
    <div>"Hello"</div>
  </div>


## Function chaining

Function chaining, with the [`~>`](other-operators#-chain) operator, can be used in two ways:

1. To avoid lots of nesting when multiple functions are applied to a value

2. As a higher-order construct for defining new functions by combining existing functions

### Invocation chaining

`value ~> $funcA ~> $funcB`\
is equivalent to\
`$funcB($funcA(value))`

If a function on the right has arguments, the value is passed as its first argument, so `value ~> $funcA(b)` is equivalent to `$funcA(value, b)`.

__Examples__

- `Customer.Email ~> $substringAfter("@") ~> $substringBefore(".") ~> $uppercase()`

### Function composition

[Function composition](https://en.wikipedia.org/wiki/Function_composition) is the application of one function to another function
to produce a third function.

`$funcC := $funcA ~> $funcB`\
is equivalent to\
`$funcC := function($arg) { $funcB($funcA($arg)) }`

__Examples__

- Create a new function by chaining two existing functions
  <div class="jsonata-ex">
    <div>(
   $normalize := $uppercase ~> $trim;
   $normalize("   Some   Words   ")
)</div>
    <div>"SOME WORDS"</div>
  </div>

## Functions as first class values

Function composition can be combined with partial function application to produce a very compact syntax for defining new
functions.

__Examples__

- Create a new function by chaining two partially applied functions
  <div class="jsonata-ex">
    <div>(
  $first5Capitalized := $substring(?, 0, 5) ~> $uppercase(?);
  $first5Capitalized(Address.City)
)</div>
    <div>"WINCH"</div>
  </div>
