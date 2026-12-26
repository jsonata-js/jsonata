---
id: path-operators
title: Path Operators
sidebar_label: Path Operators
---

The path operators underpin the declarative nature of the map/filter/reduce processing model in JSONata.

Examples that start with `Account` use the [Invoice sample](simple#invoice-sample).

## `.` (Map)

The dot operator is one of the fundamental building blocks in JSONata expressions.  It implements the 'for each' or 'map' function that is common in many functional languages.

The dot operator performs the following logic:

- The expression on the LHS is evaluated to produce an array of values.
  - If it evaluates to a single value, that is treated as equivalent to an array containing that single value.
  - If it is [undefined](simple#undefined) (e.g. a path that matches nothing) or an empty array, then the result of the operator expression is undefined.
- For each value in the LHS array in turn:
  - The value is known as the _context_ and is used as the basis for any relative path expression on the RHS.  It is also accessible in the RHS expression using the `$` symbol.
  - The RHS expression is evaluated to produce a value or array of values (or undefined).  These values are appended to a combined array of results for the operator as a whole.
- The combined result of the operator is returned.

The RHS can be any expression, such as a field name, a function call, a parenthesized block, or an array or object constructor.

The combined results are flattened into one sequence: an array that the RHS selects from the input adds each of its items, but an array built by an [array constructor](construction#array-constructors) is added as one item.  A result of one value is returned without an array around it, and an empty result is undefined.  See [Sequences](processing#sequences) for the precise rules.

This operator is left associative, meaning that the expression `a.b.c.d` is evaluated like `((a.b).c).d`; i.e. left to right.  The filter operator binds more tightly than the map operator, and the order-by and reduce operators less tightly; see [Operator Precedence](operator-precedence).

__Examples__

- `Address.City` => `"Winchester"`
- `Phone.number` => `[ "0203 544 1234", "01962 001234", "01962 001235", "077 7700 1234" ]`
- `[1, 2, 3].($ * 2)` => `[2, 4, 6]`
- `Account.Order.Product.(Price * Quantity)` => `[ 68.9, 21.67, 137.8, 107.99 ]`
- `Account.Order.OrderID.$uppercase()` => `[ "ORDER103", "ORDER104"]`
- `Other.Nothing.City` => `undefined`

## `[` ... `]` (Filter)

The filter operator (a.k.a. predicate) is used to select only the items in the input [sequence](processing#sequences) that satisfy the predicate expression contained between the square brackets.  The predicate expression is evaluated for each item in turn, with that item as the context.

If the predicate expression evaluates to a number, then the item at that position (zero offset) in the input sequence is the only item selected.  A number that isn't an integer is rounded _down_ to the nearest integer, and a negative number counts back from the end of the sequence, so `-1` selects the last item.  If there is no item at the position, nothing is selected.

If the predicate expression evaluates to an array of numbers, then the items at those positions are selected.  The numbers are rounded down and negative numbers count from the end, as for a single number, and the items are selected in the order of the input sequence, not the order of the numbers.  An array that contains anything other than numbers is cast to a Boolean as described next.

If the predicate expression evaluates to any other value, then it is cast to a Boolean as if using the [`$boolean()`](boolean-functions#boolean) function.  If this evaluates to `true`, then the item is retained in the result sequence.  Otherwise it is rejected.

A predicate applies to the step it follows, separately for each of the step's context values, because it binds more tightly than the map operator (see [Operator Precedence](operator-precedence)).  So `Account.Order.Product[-1]` selects the last product of each order.  To apply a predicate to the whole sequence that a path selects, put the path in parentheses, as in `(Account.Order.Product)[-1]`.

Predicates can be chained, and each one filters the result of the one before.  If a predicate evaluates to the same number for every item, such as `[1]` or `[$i]`, its result is the item at that position itself, so if that item is an array, the next predicate filters the items of that array.  Otherwise, its result is the sequence of the items it selected, and the next predicate filters that sequence.  The last two examples below show the difference.

Empty square brackets `[]` don't filter anything; they make the path return an array even when it matches a single value.  See [Always returning an array](simple#always-returning-an-array).

It is an error if a predicate directly follows a [group-by](#---reduce) ([S0209](errors#s0209)).

See [Navigating JSON Arrays](simple#navigating-json-arrays) and [Predicates](predicate) for more details and examples.

__Examples__

- `[10, 20, 30, 40][1]` => `20`
- `[10, 20, 30, 40][-1]` => `40`
- `[10, 20, 30, 40][1.9]` => `20`
- `[10, 20, 30, 40][4]` => `undefined`
- `[10, 20, 30, 40][[3, 0]]` => `[10, 40]`
- `[10, 20, 30, 40][$ > 15]` => `[20, 30, 40]`
- `Account.Order.Product[-1].SKU` => `[ "0406634348", "0406654603" ]`
- `(Account.Order.Product)[-1].SKU` => `"0406654603"`
- `[[1, 2], [3, 4], [5, 6]][1][0]` => `3`
- `[[1, 2], [3, 4], [5, 6]][$[0] > 1][0]` => `[3, 4]`

## `^(` ... `)` (Order-by)

The order-by operator is used to sort an array of values into ascending or descending order according to one or more expressions defined within the parentheses.

By default, the array will be sorted into ascending order.  For example:

`Account.Order.Product^(Price)`

sorts all of the products into order of increasing price (`Price` is a numeric field in the `Product` object).

To sort in descending order, the sort expression must be preceded by the `>` symbol. For example:

`Account.Order.Product^(>Price)`

sorts all of the products into order of decreasing price.  The `<` symbol can be used to explicitly indicate ascending order, although that is the default behaviour.

Secondary (and more) sort expressions can be specified by separating them with commas (`,`).  The secondary expression will be used to determine order if the primary expression ranks two values the same.  For example,

`Account.Order.Product^(>Price, <Quantity)`

orders the products primarily by decreasing price, but for products of the same price, by increasing quantity.

The sort expression(s) can be any valid JSONata expression that evaluates to a number or a string.  If it evaluates to a string then the array is sorted in order of unicode codepoint.

Each sort expression is evaluated for each item, with that item as the context, and its values must be all numbers or all strings.  In both ascending and descending order, the items for which a sort expression is undefined (e.g. because the field is missing) are placed after all of the others.  Items that the sort expressions rank the same keep the order they had in the input sequence.

The order-by operator binds less tightly than the map operator, so it sorts the result of the whole path to its left (see [Operator Precedence](operator-precedence)).  The path can continue after it, and a predicate after it applies to the sorted sequence, so `Account.Order.Product^(Price)[0]` selects the cheapest product.

A [positional variable](#-positional-variable-binding) bound before an order-by keeps the position the item had before it was sorted; one bound directly after it gives the position in the sorted sequence.

It is an error if some of the values of a sort expression are numbers and some are strings ([T2007](errors#t2007)), or if any value is of another type, such as a Boolean or `null` ([T2008](errors#t2008)).  It is also an error if a [context variable binding](#-context-variable-binding) follows an order-by ([S0216](errors#s0216)), or if an order-by directly follows a [group-by](#---reduce) ([S0219](errors#s0219)).

__Examples__

- `[3, 1, 2]^($)` => `[1, 2, 3]`
- `[3, 1, 2]^(>$)` => `[3, 2, 1]`
- `["b", "a", "C", "B"]^($)` => `["B", "C", "a", "b"]`
- `[{"a": 2}, {}, {"a": 1}]^(a)` => `[{"a": 1}, {"a": 2}, {}]`
- `Account.Order.Product^(Price).SKU` => `[ "0406634348", "0406654608", "040657863", "0406654603" ]`
- `Account.Order.Product^(>Price, <Quantity).Quantity` => `[ 1, 2, 4, 1 ]`
- `Account.Order.Product^(Price)[0].SKU` => `"0406634348"`
- `Account.Order.Product^(Price * Quantity)` => Increasing order of price times quantity.
- `student[type='fulltime']^(DoB).name` => The names of all full time students sorted by date of birth (the DoB value is an ISO 8601 date format)

## `{` ... `}` (Reduce)

The reduce operator can be used as the last step in a path expression to group and aggregate its input sequence into a single object.
The key/value pairs between the curly braces determine the groupings (by evaluating the key expression) and the aggregated values for each group.
See [Grouping and Aggregation](sorting-grouping#grouping) for more details.

Each key expression is evaluated for each item of the input sequence, with that item as the context, and the items that give the same key form a group.  Then the value expression is evaluated once for each group, with the items of the group as the context, so a path in the value expression selects from all of them, and a function such as [`$sum()`](aggregation-functions#sum) aggregates them.  If the path binds [positional](#-positional-variable-binding) or [context](#-context-variable-binding) variables, they can be used in the key and value expressions; in the value expression, each variable holds the values bound for the items of the group.

When there is more than one key/value pair, each pair groups the items separately.  If a value expression is undefined for a group, its key is left out of the result.  JSON objects are unordered, so the order of the keys in the result isn't defined.

The reduce operator binds less tightly than the map operator, so it groups the result of the whole path to its left (see [Operator Precedence](operator-precedence)).  Placed directly after the map operator, as in `Phone.{type: number}`, the braces are an [object constructor](construction#object-constructors) instead, which creates one object for each context value.  The reduce step ends its path: a map operator after it starts a new path, which is applied to the grouped object.

It is an error if a key isn't a string ([T1003](errors#t1003)), or if two different key/value pairs give the same key ([D1009](errors#d1009)).  It is also an error if a predicate ([S0209](errors#s0209)), a second group-by ([S0210](errors#s0210)), a [positional](#-positional-variable-binding) or [context](#-context-variable-binding) variable binding, or an [order-by](#---order-by) ([S0219](errors#s0219)) directly follows the reduce step.  To filter, bind or sort the grouped object, put the path in parentheses, as in `(Phone{type: number})[0]`.

__Examples__

- `Account.Order.Product{$string(ProductID): Price}` => `{ "345664": 107.99, "858236": 21.67, "858383": [34.45, 34.45] }`
- `Phone{type: $count(number)}` => `{ "home": 1, "office": 2, "mobile": 1 }`
- `Phone{type: number}.office` => `[ "01962 001234", "01962 001235" ]`
- `Account.Order#$i.Product{$string(ProductID): $i}` => `{ "345664": 1, "858236": 0, "858383": [0, 1] }`
- `Account.Order.Product[Price > 1000]{SKU: Price}` => `{}`


## `*` (Wildcard)

This wildcard selects the values of all the properties of the context object.  It can be used in a path expression in place of a property name, but it cannot be combined with other characters like a glob pattern.  The order of these values in the result isn't defined.
See [Wildcards](simple#wildcards) for examples.

A property whose value is an array contributes the items of the array, not the array itself.  If the context value has no properties, such as a string, a number or a function, nothing is selected.  If the input document is an array, `*` at the start of a path selects the items of that array.

__Examples__

- `Address.*` => `[ "Hursley Park", "Winchester", "SO21 2JN" ]` (in an order that isn't defined)
- `*.Postcode` => `"SO21 2JN"`
- `Address.City.*` => `undefined`

## `**` (Descendants)

This wildcard recursively selects the values of all the properties of the context object, and the properties of any objects contained within these values as it descends the hierarchy.
See [Descendants](simple#descendants).

The context value itself is selected too, so `**.Postcode` finds a `Postcode` property of the context object as well as those further down.  Arrays aren't selected themselves, but the items in them are, at any depth.  The items of an array are selected in order, but as for `*`, the order of the values of an object's properties isn't defined.  If the context is undefined, nothing is selected.

__Examples__

- `**.Postcode` => `[ "SO21 2JN", "E1 6RF" ]` (in an order that isn't defined)
- `Account.Order.**.Colour` => `[ "Purple", "Orange", "Purple", "Black" ]`
- `Other.Nothing.**` => `undefined`

## `%` (Parent)

This will select the 'parent' of the current context value.  Here, we define 'parent' to be the enclosing object which has the property representing the context value.  The parent of an item in an array is the object that has the array as a property, not the array: the parent of each `Product` is its `Order`.

This is the only operation which searches 'backwards' in the input data structure.  It is implemented by static analysis of the expression at [compile time](embedding-extending#jsonatastr-options) and can only be used within expressions that navigate through that target parent value in the first place.  Within the path, the parent operator can be used in predicates, sort expressions, object constructors and parenthesized blocks, as in the examples below.

It is an error if, for any reason, the parent location cannot be determined ([S0217](errors#s0217)).  This is a static error, raised when the expression is compiled.  For example, `%` on its own, `$.%` and `$$.%` are errors, because no step selected the context value from a parent, and so is `Account.Order.%.%.%`, which goes back further than the path came.

__Examples__

```
Account.Order.Product.{
  'Product': `Product Name`,
  'Order': %.OrderID,
  'Account': %.%.`Account Name`
}
```
This returns an array containing an object for each product in each order in each account.  Information from the enclosing Order and Account objects can be accessed using the parent operator.
The repeated combination of `%.%.` is used to access the grandparent and higher ancestors.

- `Account.Order.Product[%.OrderID='order104'].SKU` => `[ "040657863", "0406654603" ]`
- `Account.Order.Product.SKU^(%.Price)` => `[ "0406634348", "0406654608", "040657863", "0406654603" ]`
- `Account.Order.Product^(Price).%.OrderID` => `[ "order103", "order103", "order104", "order104" ]`
- `Account.Order.Product.{'order': %.OrderID, 'price': Price}` => `[ { "order": "order103", "price": 34.45 }, { "order": "order103", "price": 21.67 }, { "order": "order104", "price": 34.45 }, { "order": "order104", "price": 107.99 } ]`


## `#` (Positional variable binding)

This can be used to determine at which position in the sequence the current context item is.  `seq#$var` binds `$var` to the position (zero offset) of each item.  It can be used following any map, filter or order-by stage in the path.
The variable is available for use within subsequent stages of the path (e.g. within filter predicates) and goes out of scope at the end of the path expression.

On a step, the position counts the values that the step selected from one context value, starting again from 0 for the next one, so for a step that selects the items of an array it is each item's index in its array.  After a filter on the step, the position counts the values that remain for each context value.  An order-by sorts everything that the path has selected into one sequence, so after an order-by the position is in that sorted sequence.

It is an error if the right side of `#` isn't a variable ([S0214](errors#s0214)), or if `#` directly follows a [group-by](#---reduce) ([S0219](errors#s0219)).

__Examples__

```
library.books#$i['Kernighan' in authors].{
  'title': title,
  'index': $i
}
```
This returns an array containing an object for each book in the library where Kernighan is one of the authors.  Each object contains the book's title and its position within the books array before it was filtered.

- `Phone#$i[type='office'].$i` => `[ 1, 2 ]`
- `Phone[type='office']#$i.$i` => `[ 0, 1 ]`
- `Account.Order.Product#$i.$i` => `[ 0, 1, 0, 1 ]`
- `Account.Order.Product[Price > 30]#$i.$i` => `[ 0, 0, 1 ]`
- `Account.Order.Product^(>Price)#$i[$i < 2].SKU` => `[ "0406654603", "0406654608" ]`
- `Account.Order#$o.Product.{'sku': SKU, 'order': $o}` => `[ { "sku": "0406654608", "order": 0 }, { "sku": "0406634348", "order": 0 }, { "sku": "040657863", "order": 1 }, { "sku": "0406654603", "order": 1 } ]`


## `@` (Context variable binding)

This is used to bind the current context item (`$`) to a named variable.
The variable binding remains in scope for the remainder of the path expression.

Because the context item has been bound to a named variable, the path doesn't move into it: the next stage in the path has the same context as the step that `@` follows.
For example, in this snippet of a path, `library.loans@$l.books`, the loans array is a property of the library object and each loan will, in turn, be bound to the variable `$l`.
The books array, which is also a property of the library object, will then be selected.

Binding the variable doesn't change what the path selects.  When the binding is the last stage of the path, or is followed only by filter, order-by or positional variable binding stages, the path returns the items that were bound.
For example, `library.loans@$l.books@$b[$l.isbn=$b.isbn]` returns the books that are on loan.

This operator can be used to perform data joins within a path because of its ability to do cross-referencing across objects.  A predicate or an order-by can follow the binding, as in `books@$b[$l.isbn=$b.isbn]` in the example below.

`@` can only be used directly following a map stage, not a filter or order-by stage: it is an error if it follows a predicate ([S0215](errors#s0215)), an order-by ([S0216](errors#s0216)) or a [group-by](#---reduce) ([S0219](errors#s0219)).  It is also an error if its right side isn't a variable ([S0214](errors#s0214)).

__Examples__

```
library.loans@$l.books@$b[$l.isbn=$b.isbn].{
  'title': $b.title,
  'customer': $l.customer
}
```
This performs an 'inner join' between objects in the loans array and objects in the books array where the ISBNs match between the structures.

- `Email@$e.Phone[type=$e.type].number` => `"0203 544 1234"`
- `Phone@$p.Email@$e[$p.type=$e.type].{'number': $p.number, 'email': $e.address}` => `{ "number": "0203 544 1234", "email": [ "freddy@my-social.com", "frederic.smith@very-serious.com" ] }`

[Parentheses around a path](expressions#grouping) can be used to widen the scope of the data cross-referencing as shown in this example:

```
(library.loans)@$l.(catalog.books)@$b[$l.isbn=$b.isbn].{
  'title': $b.title,
  'customer': $l.customer
}
```
