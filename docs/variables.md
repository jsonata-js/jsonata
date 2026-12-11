---
id: variables
title: Variables and scope
sidebar_label: Variables and Scope
---

A variable is a name that starts with `$` (see [Variables](syntax#variables) for how the name is written). Its value can be of any type in the [type system](processing#the-jsonata-type-system), including a function. This page describes the variables that are always available, how a value is bound to a variable, and where each binding can be used, which is its _scope_.

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## Built-in variables

- `$` is the context value. At the start of an expression it is the input, and in a step of a path it is the value that the step is evaluated for (see [Map](path-operators#-map)).
- `$$` is the input, wherever it is used. It refers back to the input from inside a path, for example to look up a value in another part of the document.
- The names of the [built-in functions](string-functions), such as `$sum` and `$string`, are variables. A function is a kind of value, like a number or a string, and the value of `$sum` is the function that adds numbers. Like any other value, a function can be bound to another variable (see [Functions](programming)).
- A variable that isn't bound is [undefined](simple#undefined), not an error.

An application can also bind variables before an expression is evaluated, which the expression uses as if they were built in. In the JavaScript library, they are passed in the `bindings` argument of `evaluate()`, or bound with `assign()` (see [Embedding and Extending JSONata](embedding-extending)).

__Examples__

- `$.Account.Order[0].OrderID` => `"order103"`
- ``Account.Order.{"order": OrderID, "account": $$.Account.`Account Name`}`` => `[{"order": "order103", "account": "Firefly"}, {"order": "order104", "account": "Firefly"}]`
- `$nope` => undefined
- `($total := $sum; $total([1, 2, 3]))` => `6`

## Binding a variable

`$name := expr`

The [`:=`](other-operators#-variable-binding) operator binds the value of `expr` to the variable `$name`, and its result is that value, so it can be used in a larger expression, and a value can be bound to more than one variable at once, as in `$a := $b := 5`. Everything to the right of `:=` is bound, so `$a := 2 * 3` binds `6`. A variable can be bound again, to a new value, later in the same block.

It is an error if the left-hand side isn't a variable ([S0212](errors#s0212)).

__Examples__

- `($five := 5; $five * 2)` => `10`
- `($a := 5; $a := $a + 2; $a)` => `7`
- `($a := $b := 5; $a + $b)` => `10`

## Scope

A binding can be used from where it is made to the end of the [block](composition#parenthesized-expressions-and-blocks) that contains it, including in the blocks nested inside that block and in the functions defined there. Any pair of parentheses is a block, even one that contains a single expression, so in `(($t := 5); $t)` the binding is made inside the inner parentheses, and `$t` is undefined after them.

- A binding in a nested block hides any binding of the same name outside it, but doesn't change it: after the nested block, the outer binding is visible again. This is so even if the value bound is undefined.
- A binding of the name of a built-in function, such as `$string`, hides the function in the same way.
- A function sees the bindings of the block where it is defined, not those of the place where it is called. It also sees the bindings made after its definition in that block, which is how a function bound to a variable can call itself. Its parameters are bindings of its own, which hide any outer variables with the same names. See [Functions are closures](programming#functions-are-closures).

__Examples__

- `($x := "outer"; ($x := "inner"; $x) & "/" & $x)` => `"inner/outer"`
- `($x := "outer"; ($x := Other.Nothing; $x))` => undefined
- `($x := 1; $f := function() { $x }; ($x := 2; $f()))` => `1`
- `($factorial := function($n) { $n <= 1 ? 1 : $n * $factorial($n - 1) }; $factorial(5))` => `120`
- `($a := 1; $f := function($a) { $a * 10 }; $f(2) + $a)` => `21`

### In a path

A block in a step of a path is evaluated once for each context value of that step, so its bindings are made afresh each time, and they end with the block: the later steps of the path can't see them. To use a value in several steps, bind it in a block around the path, or around the later steps.

A [predicate](predicate#predicates) is evaluated once for each value that it tests, and its bindings end with it in the same way.

The [focus binding](path-operators#-context-variable-binding) `@` and the [index binding](path-operators#-positional-variable-binding) `#` are made by a step of a path. They can be used in the later steps of that path, including their predicates, but not after the path.

__Examples__

- `Account.Order.($n := $count(Product); OrderID & ": " & $n & " products")` => `["order103: 2 products", "order104: 2 products"]`
- ``Account.($acct := `Account Name`; Order.Product.($acct & ": " & `Product Name`))`` => `["Firefly: Bowler Hat", "Firefly: Trilby hat", "Firefly: Bowler Hat", "Firefly: Cloak"]`
- `Account.Order#$i.Product[$i = 1].SKU` => `["040657863", "0406654603"]`

### Between the parts of an expression

The items of an array constructor, the keys and values of an object constructor and the arguments of a function call are separate parts of an expression, and the order in which they are evaluated is not defined. A binding made in one of them might not be visible in another, so make the binding first, in a block around them, as in `($x := 1; [$x, $x + 1])`.
