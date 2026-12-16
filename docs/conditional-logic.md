---
id: conditional-logic
title: Conditional logic
sidebar_label: Conditional Logic
---

Three operators choose between two expressions:

- the [conditional operator](#choose-with-a-condition--) `? :` chooses by a condition;
- the [default operator](#a-default-for-a-false-value-) `?:` gives a default when a value is false, such as `0`, `''` or undefined;
- the [coalescing operator](#a-default-for-a-missing-value-) `??` gives a default only when a value is undefined.

Each of them evaluates only the expression that it chooses. [Which to use](#which-to-use) compares them.

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## Choose with a condition: `? :`

`condition ? expr1 : expr2`

The `condition` is evaluated first. If its effective Boolean value is `true`, the result is the value of `expr1`; otherwise it is the value of `expr2`. The effective Boolean value is given by the rules of the [`$boolean()`](boolean-functions#boolean) function, so a condition doesn't have to be a Boolean: a number, a string or a path can be a condition.

- The `: expr2` part is optional. Without it, the result is [undefined](simple#undefined) when the condition is false.
- Conditions can be chained, as in `condition1 ? expr1 : condition2 ? expr2 : expr3`. See [Operator precedence](operator-precedence) for how far each expression extends.

See [`? :` (Conditional)](other-operators#--conditional) for the full description of the operator.

__Examples__

- `Account.Order.Product.(Price < 30 ? "Cheap" : "Expensive")` => `["Expensive", "Cheap", "Expensive", "Expensive"]`
- `Account.Order.Product.(Price < 30 ? "Cheap")` => `"Cheap"`
- `Account.Order.Product.(Price < 30 ? "Cheap" : Price < 100 ? "Moderate" : "Expensive")` => `["Moderate", "Cheap", "Moderate", "Expensive"]`

<div class="jsonata-ex">
  <div>Account.Order.Product.{
    `Product Name`: Price > 100 ? "Premium" : "Basic"
}</div>
  <div>[
  {
    "Bowler Hat": "Basic"
  },
  {
    "Trilby hat": "Basic"
  },
  {
    "Bowler Hat": "Basic"
  },
  {
    "Cloak": "Premium"
  }
]</div>
</div>

## A default for a false value: `?:`

`expr1 ?: expr2`

The result is the value of `expr1` if its effective Boolean value is `true`, and the value of `expr2` otherwise. It is like `expr1 ? expr1 : expr2`, without writing `expr1` twice. The value of `expr1` is returned as it is, not as a Boolean.

See [`?:` (Default/Elvis)](other-operators#-defaultelvis) for the full description of the operator.

__Examples__

- `[{"Name": "A", "Note": ""}, {"Name": "B", "Note": "fragile"}].(Note ?: "none")` => `["none", "fragile"]`
- `0 ?: 42` => `42`
- `'hello' ?: 42` => `"hello"`

## A default for a missing value: `??`

`expr1 ?? expr2`

The result is the value of `expr1` if it is defined, and the value of `expr2` if it is [undefined](simple#undefined), such as a path that matches nothing. Other values are kept, even those whose effective Boolean value is `false`, such as `0`, `false`, `''` and `null`. It is like `$exists(expr1) ? expr1 : expr2` (see [`$exists()`](boolean-functions#exists)), without writing `expr1` twice.

See [`??` (Coalescing)](other-operators#-coalescing) for the full description of the operator.

__Examples__

<div class="jsonata-ex">
  <div>[{"Name": "A", "Stock": 0}, {"Name": "B"}].{
    "Name": Name,
    "Stock": Stock ?? "unknown"
}</div>
  <div>[
  {
    "Name": "A",
    "Stock": 0
  },
  {
    "Name": "B",
    "Stock": "unknown"
  }
]</div>
</div>

With `?:` in place of `??`, item A would also get `"unknown"`, because `0` has an effective Boolean value of `false`.

## Which to use

Use `? :` to choose between two values by a condition, `?:` to replace a value that is false, empty or missing, and `??` to replace only a value that is missing. The table shows what `?:` and `??` give for each kind of left-hand value, with `"default"` on the right:

|Left-hand value|`?:` gives|`??` gives|
|---|---|---|
|undefined (for example, `Other.Nothing`)|`"default"`|`"default"`|
|`null`|`"default"`|`null`|
|`false`|`"default"`|`false`|
|`0`|`"default"`|`0`|
|`''`|`"default"`|`''`|
|`[]` and `{}`|`"default"`|`[]` and `{}`|
|an array whose items are all false, such as `[0]`|`"default"`|`[0]`|
|a function|`"default"`|the function|
|any other value, such as `true`, `1`, `"text"`, `[1]` or `{"a": 1}`|the value|the value|

To keep only the items of an array that pass a test, rather than choosing between two values, use a [predicate](predicate#predicates), as in `Account.Order.Product[Price < 30]`.
