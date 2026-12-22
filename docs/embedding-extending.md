---
id: embedding-extending
title: Embedding and Extending JSONata
sidebar_label: Embedding and Extending JSONata
---

The pages in this section are about the reference implementation of JSONata, the `jsonata` package for JavaScript. The rest of this documentation describes the language, which every implementation shares.

## API

### jsonata(str[, options])

Parse a string `str` as a JSONata expression and return a compiled JSONata expression object.

`options`, if present, is an object that controls certain aspects of the evaluator.  It can have these properties:

- `timeout`, `stack` and `sequence`: limits that protect the server from expressions that run for too long or use too much memory; see [Configuring Guardrails](guardrails).
- `RegexEngine`: a class that evaluates regular expressions in place of the JavaScript `RegExp` class; see [Rogue regular expressions](guardrails#rogue-regular-expressions).
- `inherited`: if `true`, the expression can look up the properties that objects in its input inherit; see [Properties that JavaScript objects inherit](guardrails#properties-that-javascript-objects-inherit).

```javascript
var expression = jsonata("$sum(example.value)");
```

If the expression is not valid JSONata, `jsonata()` throws an error object (a plain object, not an instance of `Error`) that describes the syntax error.  For example, `jsonata("Account.Order[0}")` throws:

```
{
  code: "S0202",
  stack: "...",
  position: 16,
  token: "}",
  value: "]",
  message: 'Expected "]", got "}"'
}
```

The error object has a `code`, which identifies the error (see [Errors](errors)), and a `message`, which describes it.  Most error objects also have a `position`, the character offset in the expression where the error was found, and a `token`, the part of the expression involved; some also have a `value`.

`expression` has these methods:

### expression.evaluate(input[, bindings[, callback]])

Run the compiled JSONata expression against `input` and return a Promise that resolves to the result, or to `undefined` if the result is [undefined](simple#undefined).

```javascript
var result = await expression.evaluate({example: [{value: 4}, {value: 7}, {value: 13}]});
```

`input` should be a JavaScript value such as would be returned from `JSON.parse()`. If `input` could not have been parsed from a JSON string (is circular, contains functions, ...), `evaluate`'s behaviour is not defined. `result` is a JavaScript value suitable for `JSON.stringify()`ing, but it isn't always a new value: it can include objects and arrays from `input`, rather than copies of them.

`bindings`, if present, is an object whose properties are the names (without the `$`) and values of variables to bind, including functions:

```javascript
await jsonata("$a + $b()").evaluate({}, {a: 4, b: () => 78});
// returns 82
```

`expression.evaluate()` may throw a run-time error (the Promise that it returns is rejected):

```javascript
var expression = jsonata("$notafunction()"); // OK, valid JSONata
await expression.evaluate({}); // Throws
```

The error object contains information about the nature of the run-time error, for example:

```
{
  code: "T1006",
  stack: "...",
  position: 14,
  token: "notafunction",
  message: "Attempted to invoke a non-function"
}
```

See [Errors](errors) for what each `code` means.

If `callback(err, value)` is supplied, `expression.evaluate()` calls it with `null` and the result when the evaluation succeeds.  The callback isn't called when the evaluation fails: `expression.evaluate()` still returns a Promise, and the Promise is rejected with the error, so code that supplies a callback must handle the Promise as well.  In Node.js, a rejected Promise that nothing handles ends the process.  The callback is kept for code written for JSONata 1.x; new code should use the Promise, with `await` as above.

```javascript
jsonata("7 + 12").evaluate({}, {}, (error, result) => {
  console.log("Finished with", result);
}).catch(error => {
  console.error("Failed with", error.message);
});
console.log("Started");

// Prints "Started", then "Finished with 19"
```

### expression.assign(name, value)

Permanently binds a value to a name in the expression, like the `bindings` above. Modifies `expression` in place and returns `undefined`. Useful in a JSONata expression factory.

```javascript
var expression = jsonata("$a + $b()");
expression.assign("a", 4);
expression.assign("b", () => 1);

await expression.evaluate({}); // 5
```

Note that the `bindings` argument in the `expression.evaluate()` call overrides these values:

```javascript
await expression.evaluate({}, {a: 109}); // 110
```

### expression.registerFunction(name, implementation[, signature])

Permanently binds a function to a name in the expression.

```javascript
var expression = jsonata("$greet()");
expression.registerFunction("greet", () => "Hello world");

await expression.evaluate({}); // "Hello world"
```

You can do this using `expression.assign` or `bindings` in `expression.evaluate`, but `expression.registerFunction` allows you to specify a function `signature`. This is a terse string which tells JSONata the expected input argument types and return value type of the function. JSONata raises a run-time error if the actual input argument types do not match ([T0410](errors#t0410)); the return value type is not checked yet.

```javascript
var expression = jsonata("$add(61, 10005)");
expression.registerFunction("add", (a, b) => a + b, "<nn:n>");

await expression.evaluate({}); // 10066
```

`implementation` can return a Promise (for example, it can be an `async` function), which JSONata waits for.

When JSONata calls `implementation`, `this` is an object with these properties:

- `input`: the context value where the function is called (the value of `$` there).
- `environment`: the variables in scope there.  `this.environment.lookup("name")` returns the value of the variable `$name`, and `this.environment.timestamp` is the time at which the evaluation started, as a `Date`.

Write `implementation` as a `function`, not an arrow function, to use `this`:

```javascript
var expression = jsonata("[1, 2, 3].$double()");
expression.registerFunction("double", function() { return this.input * 2; });

await expression.evaluate({}); // [2, 4, 6]
```

### Function signature syntax

A function signature is a string of the form `<params:return>`. `params` is a list of type symbols, each one representing an input argument's type. `return` is a single type symbol representing the return value type.  The signatures of [functions defined in an expression](programming#function-signatures) use the same syntax.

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

An argument can be undefined (e.g. a path that matches nothing) whatever its type symbol, and the function then receives `undefined`.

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
- `-` - if this argument is missing, use the context value ("focus").
  - E.g. `$length` has signature `<s-:n>`; it can be called as `$length(OrderID)` (one argument) but equivalently as `OrderID.$length()`.

### Writing higher-order function extensions

It is possible to write an extension function that takes one or more functions in its list of arguments and/or returns a function as its return value.

A function argument is passed to the extension function as a JavaScript function that returns a Promise, so `await` its result:

```javascript
var expression = jsonata("$twice(function($x) { $x * 2 }, 5)");
expression.registerFunction("twice", async (f, x) => await f(await f(x)), "<fn:n>");

await expression.evaluate({}); // 20
```

A JavaScript function that an extension function returns can be called in the expression, or passed to another function:

```javascript
var expression = jsonata("$map([1, 2, 3], $adder(5))");
expression.registerFunction("adder", (x) => (y) => x + y, "<n:f>");

await expression.evaluate({}); // [6, 7, 8]
```

## Older JavaScript engines

The `jsonata` package also contains `jsonata-es5.js`, and its minified copy `jsonata-es5.min.js`, for a JavaScript engine that only supports ES5. These are compiled to ES5, and include the runtime that the compiled `async` functions need.

They also use some built-in objects that ES5 doesn't have, so the engine must provide `Promise`, `Symbol`, `Set` and `Object.assign`, either natively or from polyfills loaded before JSONata.
