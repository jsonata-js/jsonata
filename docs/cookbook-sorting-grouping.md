---
id: cookbook-sorting-grouping
title: Sorting, grouping and aggregating
sidebar_label: Sorting and Grouping
---

These recipes put results in order, add up and count values, and group records to give a total, a count or other statistics for each group.  The recipes on this page use the [sample data](cookbook#the-sample-data).

## Sort by a field

To list the products from the cheapest to the dearest, sort them by price.

<div class="jsonata-ex">
  <div>products^(price).{"name": name, "price": price}</div>
  <div>[
  {"name": "Stoneware mug, blue", "price": 9.5},
  {"name": "Stoneware mug, sage", "price": 9.5},
  {"name": "Paring knife", "price": 18},
  {"name": "Stock pot, 5 litre", "price": 38},
  {"name": "Cast iron pan, 24 cm", "price": 42.5},
  {"name": "Cast iron pan, 28 cm", "price": 55},
  {"name": "Chef's knife", "price": 64}
]</div>
</div>

The [order-by](path-operators#---order-by) operator, `^( )`, sorts the items selected by the path before it, here the products, by the value of the expression in its parentheses, which is evaluated for each item.  It sorts in ascending order, and items with the same value, like the two mugs, keep the order they have in the data.  The path can continue after it, so the [object constructor](construction#object-constructors) makes an object for each product, in the sorted order.

## Sort by several fields, in either direction

To list the orders by status, and the orders with the same status from the newest to the oldest, give order-by two expressions, with `>` before the second to sort by it in descending order.

<div class="jsonata-ex">
  <div>orders^(status, &gt;placed).{"id": id, "status": status, "placed": placed}</div>
  <div>[
  {"id": "A1003", "status": "cancelled", "placed": "2026-02-02T11:05:00Z"},
  {"id": "A1004", "status": "delivered", "placed": "2026-02-14T08:30:00Z"},
  {"id": "A1002", "status": "delivered", "placed": "2026-01-19T17:40:00Z"},
  {"id": "A1001", "status": "delivered", "placed": "2026-01-05T09:12:00Z"},
  {"id": "A1007", "status": "pending", "placed": "2026-03-09T10:00:00Z"},
  {"id": "A1006", "status": "shipped", "placed": "2026-03-03T13:20:00Z"},
  {"id": "A1005", "status": "shipped", "placed": "2026-02-27T19:55:00Z"}
]</div>
</div>

Order-by sorts by the first expression, and uses the second only for the items that the first ranks the same.  `>` sorts in descending order and `<`, the default, in ascending order.  Strings are compared by Unicode code point, which puts the statuses in alphabetical order, and ISO 8601 timestamps in the same time zone sort into time order, so `>placed` puts the newest order first.

## Take the top N

To find the three most expensive products, sort the products by price in descending order, then select the first three with a predicate.

<div class="jsonata-ex">
  <div>products^(&gt;price)[[0..2]].name</div>
  <div>["Chef's knife", "Cast iron pan, 28 cm", "Cast iron pan, 24 cm"]</div>
</div>

A [predicate](path-operators#---filter) after an order-by applies to the sorted sequence.  `[0..2]` is the array `[0, 1, 2]`, made with the [range](numeric-operators#-range) operator, and a predicate that is an array of numbers selects the items at those positions, so `[[0..2]]` selects the first three.  `[0]` alone would select the dearest product.

To choose from the products that are in stock, filter them before sorting them:

<div class="jsonata-ex">
  <div>products[stock &gt; 0]^(&gt;price)[[0..2]].name</div>
  <div>["Chef's knife", "Cast iron pan, 24 cm", "Stock pot, 5 litre"]</div>
</div>

## Sort with your own comparison

Tom's email address starts with a space and has capital letters, so a plain sort puts it first.  To sort the email addresses ignoring case and the spaces around them, give `$sort()` a function that compares two of them.

<div class="jsonata-ex">
  <div>$sort(customers.email, function($a, $b) {
  $lowercase($trim($a)) &gt; $lowercase($trim($b))
})</div>
  <div>[
  "lena@example.de",
  "marco.rossi@example.it",
  "priya.shah@example.com",
  "sun.li@example.com",
  " Tom.Okafor@Example.com "
]</div>
</div>

[`$sort()`](array-functions#sort) calls the [function](programming#defining-a-function) with pairs of items, and puts `$a` after `$b` when it returns `true`.  Here the function compares the addresses after tidying them with [`$trim()`](string-functions#trim) and [`$lowercase()`](string-functions#lowercase) (see [Clean up text](cookbook-text-numbers-dates#clean-up-text)), but the result has the addresses as they are.  Without a function, `$sort()` compares strings by Unicode code point, which puts a space or a capital letter before a small letter.

When the comparison is between values computed from each item on its own, as it is here, order-by can do the same, with `$` for each email address in turn:

<div class="jsonata-ex">
  <div>customers.email^($lowercase($trim($)))</div>
  <div>[
  "lena@example.de",
  "marco.rossi@example.it",
  "priya.shah@example.com",
  "sun.li@example.com",
  " Tom.Okafor@Example.com "
]</div>
</div>

## Total a field

To find the value of all the stock, multiply each product's price by the number in stock, and add up the results with `$sum()`.

<div class="jsonata-ex">
  <div>$sum(products.(price * stock))</div>
  <div>2120.5</div>
</div>

`products.(price * stock)` evaluates the expression in parentheses for each product, which gives an array of stock values, and [`$sum()`](aggregation-functions#sum) adds them up.  `$sum(products.price * products.stock)` would be an error, because each side of `*` must be a single number, not an array.

The other aggregation functions work in the same way:

<div class="jsonata-ex">
  <div>{
  "products": $count(products),
  "units": $sum(products.stock),
  "cheapest": $min(products.price),
  "dearest": $max(products.price),
  "average": $round($average(products.price), 2)
}</div>
  <div>{
  "products": 7,
  "units": 105,
  "cheapest": 9.5,
  "dearest": 64,
  "average": 33.79
}</div>
</div>

[`$count()`](aggregation-functions#count) counts the items, [`$min()`](aggregation-functions#min) and [`$max()`](aggregation-functions#max) find the lowest and the highest, and [`$average()`](aggregation-functions#average) finds the mean, which [`$round()`](numeric-functions#round) rounds to two decimal places (see [Round to two decimal places](cookbook-text-numbers-dates#round-to-two-decimal-places)).

## Group into a lookup

To list the names of the products in each category, group the products by category.

<div class="jsonata-ex">
  <div>products{category: name}</div>
  <div>{
  "pans": ["Cast iron pan, 24 cm", "Cast iron pan, 28 cm"],
  "cookware": "Stock pot, 5 litre",
  "knives": ["Chef's knife", "Paring knife"],
  "mugs": ["Stoneware mug, blue", "Stoneware mug, sage"]
}</div>
</div>

Braces directly after a path [group](path-operators#---reduce) the items that it selects (see [Grouping](sorting-grouping#grouping)).  The key, `category`, is evaluated for each product, and the products with the same key form a group.  The value, `name`, is then evaluated once for each group, with the group's products as the context, so it gives all their names; a group with one product, such as `cookware`, gives a single name, not an array.

To always get an array, put `[]` after the value (see [Always return an array, even for one match](cookbook-shaping-results#always-return-an-array-even-for-one-match)).  To read one group, select its key as the next step of the path:

<div class="jsonata-ex">
  <div>products{category: name}.cookware</div>
  <div>"Stock pot, 5 litre"</div>
</div>

To get an array here, put `[]` at the end of the path, as in `products{category: name}.cookware[]`.  When the key is held in a variable rather than written in the expression, read the group with [`$lookup()`](object-functions#lookup) instead, as in `$lookup(products{category: name[]}, $category)`.

## Count each group

To count the orders with each status, group the orders by status and count the orders in each group.

<div class="jsonata-ex">
  <div>orders{status: $count(id)}</div>
  <div>{"delivered": 3, "cancelled": 1, "shipped": 2, "pending": 1}</div>
</div>

The value is evaluated once for each status, with the orders that have that status as the context, so `id` gives their ids, and `$count()` counts them.  The order of the keys in the result isn't defined.

## Total each group

To find the value of the orders placed in each month, apart from the cancelled ones, group the orders by month and add up the value of their lines.  The prices are on the products, so first make a table of prices by SKU to look them up in.

<div class="jsonata-ex">
  <div>(
  $prices := products{sku: price};
  orders[status != "cancelled"]{
    $fromMillis($toMillis(placed), "[Y0001]-[M01]"):
      $sum(lines.(qty * $lookup($prices, sku)))
  }
)</div>
  <div>{"2026-01": 144.5, "2026-02": 150, "2026-03": 141}</div>
</div>

The [block](composition#parenthesized-expressions-and-blocks) first binds the [variable](other-operators#-variable-binding) `$prices` to an object with the price of each SKU (see [Turn a list into a lookup table](cookbook-shaping-results#turn-a-list-into-a-lookup-table)), and `$lookup($prices, sku)` reads a price from it.  The key, made with [`$toMillis()`](date-time-functions#tomillis) and [`$fromMillis()`](date-time-functions#frommillis), is the month in which the order was placed (see [Group dates by month](cookbook-text-numbers-dates#group-dates-by-month)).  For each month, `lines` selects the lines of all its orders, and `$sum()` adds up the quantity times the price of each line.  The totals are before coupons, delivery and VAT.

## Several statistics per group

To find the lowest, highest and average price of the products in each category, make the value for each group an object, with a field for each statistic.

<div class="jsonata-ex">
  <div>products{
  category: {
    "lowest": $min(price),
    "highest": $max(price),
    "average": $average(price)
  }
}</div>
  <div>{
  "pans": {"lowest": 42.5, "highest": 55, "average": 48.75},
  "cookware": {"lowest": 38, "highest": 38, "average": 38},
  "knives": {"lowest": 18, "highest": 64, "average": 41},
  "mugs": {"lowest": 9.5, "highest": 9.5, "average": 9.5}
}</div>
</div>

The object is evaluated once for each category, with the category's products as the context, so in each field `price` gives all their prices, and the function aggregates them.  The same pattern gives as many statistics as you need, such as the number of products with `$count(sku)` or the number in stock with `$sum(stock)`.

## Turn groups into sorted rows

The keys of the object that a group-by makes have no defined order.  To list the categories in order of the number of products in them, the most first, turn the object into an array of rows with `$each()`, then sort the rows.

<div class="jsonata-ex">
  <div>$each(products{category: $count(sku)}, function($n, $category) {
  {"category": $category, "products": $n}
})^(&gt;products, category)</div>
  <div>[
  {"category": "knives", "products": 2},
  {"category": "mugs", "products": 2},
  {"category": "pans", "products": 2},
  {"category": "cookware", "products": 1}
]</div>
</div>

[`$each()`](object-functions#each) calls the function for each key of the object, with the value and the key, and returns an array of the results, here a row for each category (see [Turn an object into name/value pairs](cookbook-shaping-results#turn-an-object-into-namevalue-pairs)).  Order-by then sorts the rows by the number of products, and the rows with the same number by category, so that the result doesn't depend on the order of the keys.

## Build a pivot table

To show the number of units of each product sold in each month, as a table with a row for each month and a column for each product, group the orders by month, then group the lines of each month's orders by SKU.

<div class="jsonata-ex">
  <div>orders[status != "cancelled"]{
  $fromMillis($toMillis(placed), "[Y0001]-[M01]"): lines{sku: $sum(qty)}
}</div>
  <div>{
  "2026-01": {"PAN-24": 1, "MUG-BLUE": 4, "KNF-CHEF": 1},
  "2026-02": {"KNF-PARE": 2, "POT-5L": 1, "MUG-SAGE": 2, "MUG-BLUE": 6},
  "2026-03": {"PAN-24": 2, "KNF-PARE": 1, "POT-5L": 1}
}</div>
</div>

For each month, the value `lines{sku: $sum(qty)}` is a path that selects the lines of that month's orders and groups them by SKU, adding up the quantities in each group.  A product that wasn't sold in a month has no field in that month's row.

To have a row for each product and a column for each month, first make an object for each line, with the month of its order, then group these objects by SKU and, for each SKU, by month:

<div class="jsonata-ex">
  <div>orders[status != "cancelled"].lines.{
  "sku": sku,
  "month": $fromMillis($toMillis(%.placed), "[Y0001]-[M01]"),
  "qty": qty
}{
  sku: {month: $sum(qty)}
}</div>
  <div>{
  "PAN-24": {"2026-01": 1, "2026-03": 2},
  "MUG-BLUE": {"2026-01": 4, "2026-02": 6},
  "KNF-CHEF": {"2026-01": 1},
  "KNF-PARE": {"2026-02": 2, "2026-03": 1},
  "POT-5L": {"2026-02": 1, "2026-03": 1},
  "MUG-SAGE": {"2026-02": 2}
}</div>
</div>

The [parent operator](path-operators#-parent) `%` selects the order that each line belongs to (see [Flatten nested lists into rows](cookbook-shaping-results#flatten-nested-lists-into-rows)).  The value `{month: $sum(qty)}` is evaluated with each product's objects as the context, so it groups them by month in the same way.

## Find the largest in each group

To find the dearest product in each category, find the highest price in each group, then select the products with that price.

<div class="jsonata-ex">
  <div>products{
  category: (
    $top := $max(price);
    $[price = $top].name
  )
}</div>
  <div>{
  "pans": "Cast iron pan, 28 cm",
  "cookware": "Stock pot, 5 litre",
  "knives": "Chef's knife",
  "mugs": ["Stoneware mug, blue", "Stoneware mug, sage"]
}</div>
</div>

For each category, the block binds the highest price of the category's products to `$top`, and `$[price = $top]` selects the products with that price from `$`, the category's products.  The highest price is found before the predicate because, inside the predicate, the context is one product, so `$max(price)` there would be that product's own price.  Both mugs have the highest price in their category, so both are listed.

To get exactly one product for each category, sort each group by price and take the first.  Of products with the same price, the one that comes first in the data is kept:

<div class="jsonata-ex">
  <div>products{category: $^(&gt;price)[0].name}</div>
  <div>{
  "pans": "Cast iron pan, 28 cm",
  "cookware": "Stock pot, 5 litre",
  "knives": "Chef's knife",
  "mugs": "Stoneware mug, blue"
}</div>
</div>
