---
id: cookbook-finding-data
title: Finding data
sidebar_label: Finding Data
---

These recipes find things in a document: a single value, a list of values, the records that meet a condition, and the number of matches.  The recipes on this page use the [sample data](cookbook#the-sample-data).

## Get one value from a record

To get Priya's email address, select the customers, pick out the one whose first name is Priya, and then select her email.

<div class="jsonata-ex">
  <div>customers[firstName = "Priya"].email</div>
  <div>"priya.shah@example.com"</div>
</div>

The expression is a [path](simple#navigating-json-objects): a series of steps separated by dots.  `customers` selects the array of customers, the condition in square brackets keeps the customer whose `firstName` [equals](comparison-operators#-equals) `"Priya"` (see [Filter on a condition](#filter-on-a-condition)), and `email` selects that customer's email.  The path matches one value, so the result is that value on its own, not in an array.

A path can go down through nested objects, one step for each level.  Priya's city is in her `address`:

<div class="jsonata-ex">
  <div>customers[firstName = "Priya"].address.city</div>
  <div>"London"</div>
</div>

## List a field from every record

To list the names of all the products, select the products and then the name of each one.

<div class="jsonata-ex">
  <div>products.name</div>
  <div>[
  "Cast iron pan, 24 cm",
  "Cast iron pan, 28 cm",
  "Stock pot, 5 litre",
  "Chef's knife",
  "Paring knife",
  "Stoneware mug, blue",
  "Stoneware mug, sage"
]</div>
</div>

The dot is the [map operator](path-operators#-map).  The step after it is evaluated once for each value that the step before it selected, with that value as the context value, so `name` is evaluated once for each product.  The results are combined into one array, in the order of the products.  See [Result sequences](simple#result-sequences) for what a path returns when it matches one value, several or none.

Each step applies to all the values from the step before, so a path can list a field of nested objects in the same way, such as the city of every customer:

<div class="jsonata-ex">
  <div>customers.address.city</div>
  <div>["London", "Leeds", "Berlin", "Milan", "Manchester"]</div>
</div>

## Filter on a condition

To find the products that cost less than £20, put a condition in square brackets after the step that selects them.

<div class="jsonata-ex">
  <div>products[price &lt; 20].name</div>
  <div>["Paring knife", "Stoneware mug, blue", "Stoneware mug, sage"]</div>
</div>

The condition in square brackets is a [predicate](path-operators#---filter).  It is evaluated for each product in turn, with that product as the context, so `price` refers to that product's price, and only the products for which it is true are kept.  `.name` then selects the name of each of them.  The [comparison operators](comparison-operators) are `=`, `!=`, `<`, `<=`, `>` and `>=`.

## Combine conditions

To find the pans that are in stock, join the two conditions with `and`.

<div class="jsonata-ex">
  <div>products[category = "pans" and stock &gt; 0].name</div>
  <div>"Cast iron pan, 24 cm"</div>
</div>

[`and`](boolean-operators#and-boolean-and) is true if the conditions on both sides of it are true, and [`or`](boolean-operators#or-boolean-or) is true if either of them is.  When you combine `and` with `or`, use parentheses to group the conditions, as in `(stock = 0 or price > 50) and category = "pans"`.  Only one pan is in stock, so the result is its name rather than an array.

To find the products that can still be sold, those that are in stock and aren't discontinued, test whether `discontinued` is true and reverse the test with [`$not()`](boolean-functions#not).  Most products have no `discontinued` field, and a comparison with a missing field is false, so `discontinued = true` is false for them and `$not()` makes it true.  `$not(discontinued)` on its own wouldn't work: for a missing field it returns [undefined](simple#undefined), which a predicate treats as false.

<div class="jsonata-ex">
  <div>products[stock &gt; 0 and $not(discontinued = true)].name</div>
  <div>[
  "Cast iron pan, 24 cm",
  "Stock pot, 5 litre",
  "Chef's knife",
  "Paring knife",
  "Stoneware mug, blue"
]</div>
</div>

## Match part of a string

To find the customers whose email address contains `.com`, test each address with `$contains()`.

<div class="jsonata-ex">
  <div>customers[$contains(email, ".com")].firstName</div>
  <div>["Priya", "Tom", "Sun"]</div>
</div>

[`$contains()`](string-functions#contains) returns `true` if the string in its first argument contains the string in its second.  In the predicate, it is called once for each customer, with that customer's email.

`$contains()` matches the case of the letters exactly, so `"@example.com"` wouldn't match Tom's address, which is written `Example.com`.  To match a pattern, or to ignore case, give it a [regular expression](regex) instead.  In this one, `\.` matches a dot, and the `i` after the closing slash makes the match ignore case:

<div class="jsonata-ex">
  <div>customers[$contains(email, /@example\.com/i)].firstName</div>
  <div>["Priya", "Tom", "Sun"]</div>
</div>

## Search at any depth

To find every city in the document, wherever it is, use the descendants wildcard `**`.

<div class="jsonata-ex">
  <div>**.city</div>
  <div>["London", "Leeds", "Berlin", "Milan", "Manchester"]</div>
</div>

[`**`](path-operators#-descendants) selects the context value and every value inside it, at any depth, including the items of arrays.  `.city` then selects the `city` field of each of them that has one.  The result is the same as `customers.address.city`, but you don't need to know where the field is.  Use it with care: it searches the whole document, and it finds a field of that name wherever it is, including in places you didn't mean.

The single wildcard [`*`](path-operators#-wildcard) selects the values of all the fields of an object, whatever their names.  The coupons are keyed by their codes, so this lists every discount rate; the order of the values isn't defined, because the fields of an object are unordered:

<div class="jsonata-ex">
  <div>coupons.*</div>
  <div>[0.1, 0.15]</div>
</div>

## Get the first, last or nth item

To get the first order, put its position in square brackets.

<div class="jsonata-ex">
  <div>orders[0].id</div>
  <div>"A1001"</div>
</div>

When a [predicate](path-operators#---filter) is a number, it selects the item at that position instead of testing a condition.  Positions count from 0, so `orders[2]` is the third order.  The position applies to the step it follows, separately for each value of the step before: `orders.lines[0]` selects the first line of each order, while `(orders.lines)[0]`, with the path in parentheses, selects the first of all the lines.

A negative position counts back from the end, so `-1` is the last order:

<div class="jsonata-ex">
  <div>orders[-1].id</div>
  <div>"A1007"</div>
</div>

## Count the matches

To count the orders that are still to be delivered, those that are pending or shipped, pass them to `$count()`.

<div class="jsonata-ex">
  <div>$count(orders[status in ["pending", "shipped"]])</div>
  <div>3</div>
</div>

[`in`](comparison-operators#in-inclusion) is true if the value on its left is one of the values in the array on its right, so the predicate keeps the pending and shipped orders.  [`$count()`](aggregation-functions#count) returns the number of items it is given.

If nothing matches, the path is undefined, and `$count()` returns 0:

<div class="jsonata-ex">
  <div>$count(orders[status = "returned"])</div>
  <div>0</div>
</div>

## Test whether anything matches

To find out whether any product is out of stock, select the products whose stock is 0 and test the result with `$exists()`.

<div class="jsonata-ex">
  <div>$exists(products[stock = 0])</div>
  <div>true</div>
</div>

[`$exists()`](boolean-functions#exists) returns `true` if its argument has a value, and `false` if it is undefined.  A path whose predicate keeps nothing is undefined, so the result says whether anything matched.

`$exists()` can also test whether a record has a field.  To find the customers who have no phone number, use it in a predicate:

<div class="jsonata-ex">
  <div>customers[$not($exists(phone))].firstName</div>
  <div>["Tom", "Marco"]</div>
</div>

## List distinct values

To list the countries that customers live in, each one once, pass them to `$distinct()`.

<div class="jsonata-ex">
  <div>$distinct(customers.address.country)</div>
  <div>["UK", "DE", "IT"]</div>
</div>

`customers.address.country` gives one country for each customer, so `"UK"` appears three times.  [`$distinct()`](array-functions#distinct) removes the duplicates, and keeps the values in the order in which they first appear.

The values can come from arrays in the records.  Each product's `tags` field is an array, and the path combines them into one list (see [Sequence flattening](simple#sequence-flattening)) before `$distinct()` removes the duplicates:

<div class="jsonata-ex">
  <div>$distinct(products.tags)</div>
  <div>["cast iron", "oven safe", "stainless steel", "dishwasher safe"]</div>
</div>

## Supply a default for missing data

Tom has no phone number, so his `phone` is undefined.  To show `"no phone"` instead, use the `??` operator.

<div class="jsonata-ex">
  <div>customers[firstName = "Tom"].phone ?? "no phone"</div>
  <div>"no phone"</div>
</div>

The [coalescing operator](other-operators#-coalescing) `??` returns the value on its left if it is defined, and otherwise the value on its right.  It replaces only an undefined value, so a phone number that was an empty string or `null` would be kept.  To replace those too, use the [default operator](other-operators#-defaultelvis) `?:`, which replaces any value that [casts](boolean-functions#boolean) to `false`.

To supply the default for each customer, put it in a step of the path, in [parentheses](composition#parenthesized-expressions-and-blocks), so that it is evaluated once for each customer.  `customers.phone ?? "no phone"` wouldn't work: the path gives the three phone numbers that there are, which are defined, so the default isn't used.

<div class="jsonata-ex">
  <div>customers.(phone ?? "no phone")</div>
  <div>[
  "+44 20 7946 0001",
  "no phone",
  "+49 30 901820",
  "no phone",
  "+44 161 496 0002"
]</div>
</div>
