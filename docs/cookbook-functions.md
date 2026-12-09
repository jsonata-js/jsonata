---
id: cookbook-functions
title: Functions
sidebar_label: Functions
---

These recipes define functions of your own, pass them to the built-in functions that take a function as an argument, and combine functions to make new ones.  The recipes on this page use the [sample data](cookbook#the-sample-data).

## Define a function and use it

To show each product's price including VAT at 20%, define a function that adds the VAT to a price, and call it for each product.

<div class="jsonata-ex">
  <div>(
  $gross := function($net) { $round($net * 1.2, 2) };
  products.{"name": name, "gross": $gross(price)}
)</div>
  <div>[
  {"name": "Cast iron pan, 24 cm", "gross": 51},
  {"name": "Cast iron pan, 28 cm", "gross": 66},
  {"name": "Stock pot, 5 litre", "gross": 45.6},
  {"name": "Chef's knife", "gross": 76.8},
  {"name": "Paring knife", "gross": 21.6},
  {"name": "Stoneware mug, blue", "gross": 11.4},
  {"name": "Stoneware mug, sage", "gross": 11.4}
]</div>
</div>

`function($net) { ... }` [defines a function](programming#defining-a-function) with one parameter, `$net`, whose body is the expression in the braces.  [`:=`](other-operators#-variable-binding) binds the function to the variable `$gross`, and from then until the end of the [block](composition#parenthesized-expressions-and-blocks) it can be called in the same way as a built-in function.  [`$round()`](numeric-functions#round) rounds the result to two decimal places (see [Round to two decimal places](cookbook-text-numbers-dates#round-to-two-decimal-places)).

## Check arguments with a signature

To make a function report an error when it is given the wrong type of argument, such as a customer's id where it expects the customer, give it a signature.

<div class="jsonata-ex">
  <div>(
  $fullName := function($customer)&lt;o:s&gt; {
    $customer.firstName &amp; " " &amp; $customer.lastName
  };
  $fullName("C01")
)</div>
  <div>error T0410: Argument 1 of function "fullName" does not match function signature</div>
</div>

The [signature](programming#function-signatures) `<o:s>`, between the parameters and the body, says that the function takes one object and returns a string, although only the arguments are checked, not the result.  They are checked before the body is evaluated, and if they don't match, the expression fails with the error [T0410](errors#t0410), which says which argument is wrong.  Without the signature, the function would quietly return a single space: for a string, `$customer.firstName` and `$customer.lastName` are [undefined](simple#undefined), and [`&`](other-operators#-concatenation) joins them as empty strings.

A `-` after a type means that the argument can be left out, and the context value is used in its place.  The function can then be a step in a path:

<div class="jsonata-ex">
  <div>(
  $fullName := function($customer)&lt;o-:s&gt; {
    $customer.firstName &amp; " " &amp; $customer.lastName
  };
  customers.$fullName()
)</div>
  <div>["Priya Shah", "Tom Okafor", "Lena Fischer", "Marco Rossi", "Sun Li"]</div>
</div>

## Use a value from outside the function

To take the VAT rate from the shop's `settings` instead of writing it into the function, bind it to a variable, and use the variable in the function.

<div class="jsonata-ex">
  <div>(
  $vatRate := settings.vatRate;
  $gross := function($net) { $round($net * (1 + $vatRate), 2) };
  products[category = "knives"].{"name": name, "gross": $gross(price)}
)</div>
  <div>[
  {"name": "Chef's knife", "gross": 76.8},
  {"name": "Paring knife", "gross": 21.6}
]</div>
</div>

A function can use the variables that are in scope where it is defined, and it keeps them when it is called from somewhere else, here from inside the path that selects the knives.  This makes it a [closure](programming#functions-are-closures).

A function also keeps the context value of the place where it is defined.  This one is defined at the top of the block, where the context is the whole document, so it can read `settings.vatRate` itself, although it is called with a product as the context:

<div class="jsonata-ex">
  <div>(
  $gross := function($net) { $round($net * (1 + settings.vatRate), 2) };
  products[category = "knives"].{"name": name, "gross": $gross(price)}
)</div>
  <div>[
  {"name": "Chef's knife", "gross": 76.8},
  {"name": "Paring knife", "gross": 21.6}
]</div>
</div>

## Transform every item

To make a numbered list of the products, pass them to `$map()` with a function that takes each product and its position.

<div class="jsonata-ex">
  <div>$map(products, function($p, $i) { ($i + 1) &amp; ". " &amp; $p.name })</div>
  <div>[
  "1. Cast iron pan, 24 cm",
  "2. Cast iron pan, 28 cm",
  "3. Stock pot, 5 litre",
  "4. Chef's knife",
  "5. Paring knife",
  "6. Stoneware mug, blue",
  "7. Stoneware mug, sage"
]</div>
</div>

[`$map()`](higher-order-functions#map) calls the function once for each item of the array, and returns an array of the results.  It passes the function as many arguments as the function has parameters, up to three: the item, its position counting from 0, and the whole array.  Here `$i + 1` numbers the products from 1.  `&` joins the number and the name into one string.  A path can do the same with a positional variable, as in `products#$i.(...)` (see [Number items within each group](cookbook-joins#number-items-within-each-group)).

## Keep the items that pass a test

To list the orders that are still open, those that are pending or shipped, write the test as a named function and pass it to `$filter()`.

<div class="jsonata-ex">
  <div>(
  $isOpen := function($order) { $order.status in ["pending", "shipped"] };
  $filter(orders, $isOpen).id
)</div>
  <div>["A1005", "A1006", "A1007"]</div>
</div>

[`$filter()`](higher-order-functions#filter) calls the function for each order, and keeps the orders for which it returns `true`.  [`in`](comparison-operators#in-inclusion) tests whether the order's `status` is one of the values in the array.  A named test says what it is for, and it can be used in several places; called in a predicate, as in `orders[$isOpen($)]`, it gives the same result.

To list the customers who have an open order, use the same test again:

<div class="jsonata-ex">
  <div>(
  $isOpen := function($order) { $order.status in ["pending", "shipped"] };
  customers[id in $filter($$.orders, $isOpen).customer].lastName
)</div>
  <div>["Shah", "Fischer", "Rossi"]</div>
</div>

## Reduce a list to one value

To find the product with the most valuable stock, the price times the number in stock, compare the products in turn with `$reduce()` and keep the better one each time.

<div class="jsonata-ex">
  <div>$reduce(products, function($best, $p) {
  $p.price * $p.stock &gt; $best.price * $best.stock ? $p : $best
}).{"name": name, "stockValue": price * stock}</div>
  <div>{"name": "Paring knife", "stockValue": 540}</div>
</div>

[`$reduce()`](higher-order-functions#reduce) calls the function for each item of the array with two arguments: the result so far and the item.  With no initial value, the first product is the result so far for the second, and the result of each call is passed to the next.  The [conditional operator](other-operators#--conditional) `? :` returns whichever of the two products has the higher stock value, so the final result is the product with the highest.  [`$max()`](aggregation-functions#max) could find the highest stock value, but not the product it belongs to.

## Keep a running total

To show the revenue of each month together with the total so far, put the months in order, and build the rows one at a time with `$reduce()`, each adding its month's revenue to the total in the row before.

<div class="jsonata-ex">
  <div>(
  $prices := products{sku: price};
  $months := orders[status != "cancelled"]{
    $fromMillis($toMillis(placed), "[Y0001]-[M01]"):
      $sum(lines.(qty * $lookup($prices, sku)))
  };
  $reduce($sort($keys($months)), function($rows, $month) {(
    $revenue := $lookup($months, $month);
    $append($rows, {
      "month": $month,
      "revenue": $revenue,
      "total": ($rows[-1].total ?? 0) + $revenue
    })
  )}, [])
)</div>
  <div>[
  {"month": "2026-01", "revenue": 144.5, "total": 144.5},
  {"month": "2026-02", "revenue": 150, "total": 294.5},
  {"month": "2026-03", "revenue": 141, "total": 435.5}
]</div>
</div>

`$months` is the revenue of each month, as in [Total each group](cookbook-sorting-grouping#total-each-group), and [`$sort()`](array-functions#sort) puts its [keys](object-functions#keys) into date order, because the keys of an object are unordered.  The third argument of `$reduce()`, an empty array, is the starting value, and for each month the function uses [`$append()`](array-functions#append) to add a row to the rows so far.  For the first month, `$rows[-1].total` is undefined, so the [coalescing operator](other-operators#-coalescing) `??` gives 0 instead (see [Supply a default for missing data](cookbook-finding-data#supply-a-default-for-missing-data)).  The body of a function is one expression, so to bind `$revenue` first, the body is a block in parentheses inside the braces.

## Fix some arguments in advance

To format several prices as money without repeating the picture string each time, call `$formatNumber()` with `?` in place of the number.  The result is a function that takes the number.

<div class="jsonata-ex">
  <div>(
  $money := $formatNumber(?, "£#,##0.00");
  products[category = "pans"].{"name": name, "price": $money(price)}
)</div>
  <div>[
  {"name": "Cast iron pan, 24 cm", "price": "£42.50"},
  {"name": "Cast iron pan, 28 cm", "price": "£55.00"}
]</div>
</div>

This is [partial function application](programming#partial-function-application).  Each `?` is a placeholder for an argument, and the function that it makes has one parameter for each placeholder, so `$money(price)` is the same as `$formatNumber(price, "£#,##0.00")` (see [Format money](cookbook-text-numbers-dates#format-money)).

Your own functions can be partially applied in the same way, and the result passed to a function such as `$filter()`:

<div class="jsonata-ex">
  <div>(
  $inCategory := function($category, $product) {
    $product.category = $category
  };
  $filter(products, $inCategory("knives", ?)).name
)</div>
  <div>["Chef's knife", "Paring knife"]</div>
</div>

## Chain function calls

To list all the products' tags, each once, in alphabetical order and as one string, pass the tags through `$distinct()`, `$sort()` and `$join()` in turn with `~>`.

<div class="jsonata-ex">
  <div>products.tags ~&gt; $distinct() ~&gt; $sort() ~&gt; $join(", ")</div>
  <div>"cast iron, dishwasher safe, oven safe, stainless steel"</div>
</div>

The [chain operator](other-operators#-chain) `~>` passes the value on its left to the function on its right as the function's first argument, so `$join(", ")` here is `$join(..., ", ")`.  The whole expression is the same as `$join($sort($distinct(products.tags)), ", ")`, but it is written in the order in which the functions are applied (see [Invocation chaining](programming#invocation-chaining)).  [`$distinct()`](array-functions#distinct) removes the duplicates (see [List distinct values](cookbook-finding-data#list-distinct-values)), and [`$join()`](string-functions#join) joins the tags with a comma and a space between them.

## Compose functions into a new one

To get the domain of each customer's email address in a tidy form, make one function that takes the part after the `@`, trims it and converts it to lower case.

<div class="jsonata-ex">
  <div>(
  $domain := $substringAfter(?, "@") ~&gt; $trim ~&gt; $lowercase;
  customers.$domain(email)
)</div>
  <div>["example.com", "example.com", "example.de", "example.it", "example.com"]</div>
</div>

When there is a function on both sides of `~>`, the result is a new function that applies the one on the left and then the one on the right ([function composition](programming#function-composition)).  [`$substringAfter()`](string-functions#substringafter) is partially applied (see [Fix some arguments in advance](#fix-some-arguments-in-advance)), so it is a function of one argument, and [`$trim`](string-functions#trim) and [`$lowercase`](string-functions#lowercase), without parentheses, are the built-in functions themselves rather than calls to them (see [Clean up text](cookbook-text-numbers-dates#clean-up-text)).  Tom's address, `" Tom.Okafor@Example.com "`, gives `"example.com"`.

## Make a function that makes functions

To make a formatter for the shop's currency, write a function that takes a currency code, looks up its symbol, and returns a function that formats an amount with that symbol.

<div class="jsonata-ex">
  <div>(
  $formatter := function($currency) {(
    $symbol := $lookup({"GBP": "£", "EUR": "€", "USD": "$"}, $currency);
    function($amount) { $symbol &amp; $formatNumber($amount, "#,##0.00") }
  )};
  $money := $formatter(settings.currency);
  products[category = "pans"].{"name": name, "price": $money(price)}
)</div>
  <div>[
  {"name": "Cast iron pan, 24 cm", "price": "£42.50"},
  {"name": "Cast iron pan, 28 cm", "price": "£55.00"}
]</div>
</div>

The body of `$formatter` is a block that binds `$symbol` with [`$lookup()`](object-functions#lookup), and then returns the inner function, which isn't called yet.  The inner function is a closure, as in [Use a value from outside the function](#use-a-value-from-outside-the-function), so it keeps the `$symbol` of the call that made it.  `settings.currency` is `"GBP"`, so `$money` formats amounts in pounds.  A function that returns a function is a [higher-order function](programming#higher-order-functions).

Each call makes a new function, with its own symbol, and the function that it returns can be called straight away:

<div class="jsonata-ex">
  <div>(
  $formatter := function($currency) {(
    $symbol := $lookup({"GBP": "£", "EUR": "€", "USD": "$"}, $currency);
    function($amount) { $symbol &amp; $formatNumber($amount, "#,##0.00") }
  )};
  [$formatter("GBP")(1234.5), $formatter("EUR")(1234.5)]
)</div>
  <div>["£1,234.50", "€1,234.50"]</div>
</div>

## Recurse through a tree

To show the full path of each category through the category tree, such as "Kitchen > Cookware > Pans", write a function that finds a category's parent and calls itself to get the parent's path.

<div class="jsonata-ex">
  <div>(
  $path := function($id) {(
    $category := $$.categories[id = $id];
    $category.parent
      ? $path($category.parent) &amp; " &gt; " &amp; $category.name
      : $category.name
  )};
  categories.$path(id)
)</div>
  <div>[
  "Kitchen",
  "Kitchen &gt; Cookware",
  "Kitchen &gt; Cookware &gt; Pans",
  "Kitchen &gt; Knives",
  "Tableware",
  "Tableware &gt; Mugs"
]</div>
</div>

A function bound to a variable can call itself through that variable, so it is [recursive](programming#recursive-functions).  `$path()` finds the category with the given `id`.  If the category has a `parent`, its path is the parent's path followed by its own name; if not, it is at the top of the tree, and its path is its name, which ends the recursion.  `$$` is the root of the document (see [Look up a related record](cookbook-joins#look-up-a-related-record)).

## Collect a subtree

To list every category below Kitchen, at any depth, write a function that finds the children of a category and calls itself for each child.

<div class="jsonata-ex">
  <div>(
  $under := function($id) {
    $$.categories[parent = $id].$append(id, $under(id))
  };
  $under("kitchen")
)</div>
  <div>["cookware", "pans", "knives"]</div>
</div>

`$$.categories[parent = $id]` selects the children of the category, and for each child, `$append()` puts its `id` before the ids of the categories below it.  A category with no children selects nothing, so the function isn't called again, and the recursion ends.  The path combines the arrays from all the children into one.

To find the products in the Kitchen part of the tree, add `"kitchen"` itself to the list, and keep the products whose category is in it:

<div class="jsonata-ex">
  <div>(
  $under := function($id) {
    $$.categories[parent = $id].$append(id, $under(id))
  };
  products[category in $append("kitchen", $under("kitchen"))].name
)</div>
  <div>[
  "Cast iron pan, 24 cm",
  "Cast iron pan, 28 cm",
  "Stock pot, 5 litre",
  "Chef's knife",
  "Paring knife"
]</div>
</div>
