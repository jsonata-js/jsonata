---
id: cookbook-joins
title: Joining data
sidebar_label: Joining Data
---

These recipes combine records from different parts of a document: each order with its customer, each order line with its product, and each customer with their orders.  The recipes on this page use the [sample data](cookbook#the-sample-data).

## Look up a related record

Each order holds the `id` of the customer who placed it.  To show each order with the customer's name, look the customer up from inside each order.

<div class="jsonata-ex">
  <div>orders.(
  $customerId := customer;
  {
    "order": id,
    "customer": $$.customers[id = $customerId].(firstName &amp; " " &amp; lastName)
  }
)</div>
  <div>[
  {"order": "A1001", "customer": "Priya Shah"},
  {"order": "A1002", "customer": "Lena Fischer"},
  {"order": "A1003", "customer": "Tom Okafor"},
  {"order": "A1004", "customer": "Priya Shah"},
  {"order": "A1005", "customer": "Marco Rossi"},
  {"order": "A1006", "customer": "Lena Fischer"},
  {"order": "A1007", "customer": "Priya Shah"}
]</div>
</div>

For each order, the [block](composition#parenthesized-expressions-and-blocks) in parentheses binds the order's `customer` field to the variable `$customerId` with [`:=`](other-operators#-variable-binding), and then builds an [object](construction#object-constructors).  [`$$`](programming#built-in-variables) is the root of the document, so `$$.customers` selects all the customers although the context value is an order.  In the [predicate](path-operators#---filter), the context is each customer in turn, so `id` is the customer's `id`, and the variable brings in the value from the order.  [`&`](other-operators#-concatenation) then joins the first and last names of the customer that matches.

## Join with @

The same join can be written as one path, which binds each order and each customer to a variable with `@` and keeps the pairs that match.

<div class="jsonata-ex">
  <div>orders@$o.customers@$c[$c.id = $o.customer].{
  "order": $o.id,
  "customer": $c.firstName &amp; " " &amp; $c.lastName
}</div>
  <div>[
  {"order": "A1001", "customer": "Priya Shah"},
  {"order": "A1002", "customer": "Lena Fischer"},
  {"order": "A1003", "customer": "Tom Okafor"},
  {"order": "A1004", "customer": "Priya Shah"},
  {"order": "A1005", "customer": "Marco Rossi"},
  {"order": "A1006", "customer": "Lena Fischer"},
  {"order": "A1007", "customer": "Priya Shah"}
]</div>
</div>

`orders@$o` binds each order in turn to `$o`.  Unlike an ordinary step, a [context variable binding](path-operators#-context-variable-binding) doesn't move the context into the order, so the next step, `customers`, selects from the same object as `orders` did: the whole document.  `customers@$c` binds each customer to `$c`, and the predicate keeps the pairs of an order and a customer whose ids match, so there is one result for each order.  The context stays on the document, so the predicate and the object refer to the order and the customer through `$o` and `$c`.

## Build a lookup table, then use it

To find the customer of each order without searching all the customers each time, first build an object that maps each customer `id` to a name, and then look up each order's customer in it with `$lookup()`.

<div class="jsonata-ex">
  <div>(
  $names := customers{id: firstName &amp; " " &amp; lastName};
  orders.{
    "order": id,
    "customer": $lookup($names, customer)
  }
)</div>
  <div>[
  {"order": "A1001", "customer": "Priya Shah"},
  {"order": "A1002", "customer": "Lena Fischer"},
  {"order": "A1003", "customer": "Tom Okafor"},
  {"order": "A1004", "customer": "Priya Shah"},
  {"order": "A1005", "customer": "Marco Rossi"},
  {"order": "A1006", "customer": "Lena Fischer"},
  {"order": "A1007", "customer": "Priya Shah"}
]</div>
</div>

`customers{id: ...}` is a [group-by](path-operators#---reduce) that makes an object with a key for each customer `id` (see [Turn a list into a lookup table](cookbook-shaping-results#turn-a-list-into-a-lookup-table)).  [`$lookup()`](object-functions#lookup) returns the value of the key given as its second argument.  The table is built once, so for a large document this is quicker than searching the customers for every order.

The table can hold whole records.  In `customers{id: $}`, `$` is the context value, so each `id` maps to the customer itself, and the path can continue from the result of `$lookup()`:

<div class="jsonata-ex">
  <div>(
  $customers := customers{id: $};
  orders.{
    "order": id,
    "city": $lookup($customers, customer).address.city
  }
)</div>
  <div>[
  {"order": "A1001", "city": "London"},
  {"order": "A1002", "city": "Berlin"},
  {"order": "A1003", "city": "Leeds"},
  {"order": "A1004", "city": "London"},
  {"order": "A1005", "city": "Milan"},
  {"order": "A1006", "city": "Berlin"},
  {"order": "A1007", "city": "London"}
]</div>
</div>

## Join three collections

Each order line gives a product `sku`, and each product gives the `id` of its category.  To list the order lines with their product and category names, extend the join with `@` to three collections.

<div class="jsonata-ex">
  <div>orders@$o.($o.lines)@$l
  .products@$p[$p.sku = $l.sku]
  .categories@$c[$c.id = $p.category]
  .{
    "order": $o.id,
    "product": $p.name,
    "category": $c.name
  }</div>
  <div>[
  {"order": "A1001", "product": "Cast iron pan, 24 cm", "category": "Pans"},
  {"order": "A1001", "product": "Stoneware mug, blue", "category": "Mugs"},
  {"order": "A1002", "product": "Chef's knife", "category": "Knives"},
  {"order": "A1003", "product": "Cast iron pan, 28 cm", "category": "Pans"},
  {"order": "A1004", "product": "Paring knife", "category": "Knives"},
  {
    "order": "A1004",
    "product": "Stock pot, 5 litre",
    "category": "Cookware"
  },
  {"order": "A1004", "product": "Stoneware mug, sage", "category": "Mugs"},
  {"order": "A1005", "product": "Stoneware mug, blue", "category": "Mugs"},
  {"order": "A1006", "product": "Cast iron pan, 24 cm", "category": "Pans"},
  {"order": "A1006", "product": "Paring knife", "category": "Knives"},
  {
    "order": "A1007",
    "product": "Stock pot, 5 litre",
    "category": "Cookware"
  }
]</div>
</div>

The lines are inside each order, so `($o.lines)` selects them from the order bound to `$o`, and `@$l` binds each line in turn.  In parentheses, `$o.lines` is a single step, so after `@$l` the context is still the document, and the next steps select the products and the categories from it.  Each of these steps binds its records and keeps the ones that match the record bound before it: the product with the line's `sku`, then the category with the product's `category`.  The result has one object for each line.

## Gather related records

To list each customer with the ids of all their orders, select the orders that match each customer inside an object.

<div class="jsonata-ex">
  <div>customers@$c.{
  "customer": $c.firstName &amp; " " &amp; $c.lastName,
  "orders": [orders[customer = $c.id].id]
}</div>
  <div>[
  {"customer": "Priya Shah", "orders": ["A1001", "A1004", "A1007"]},
  {"customer": "Tom Okafor", "orders": ["A1003"]},
  {"customer": "Lena Fischer", "orders": ["A1002", "A1006"]},
  {"customer": "Marco Rossi", "orders": ["A1005"]},
  {"customer": "Sun Li", "orders": []}
]</div>
</div>

`customers@$c` binds each customer to `$c`, and the [object constructor](construction#object-constructors) is evaluated once for each of them.  Its context is still the document, so `orders[customer = $c.id]` selects that customer's orders.  The [array constructor](construction#array-constructors) around the path makes the value an array however many orders match, so Tom's one order is in an array, and Sun Li, who has no orders, gets an empty array (see [Always return an array, even for one match](cookbook-shaping-results#always-return-an-array-even-for-one-match)).

## Find records with no match

To find the customers who haven't placed an order, keep the customers whose `id` isn't the `customer` of any order.

<div class="jsonata-ex">
  <div>customers[$not(id in $$.orders.customer)].(firstName &amp; " " &amp; lastName)</div>
  <div>"Sun Li"</div>
</div>

`$$.orders.customer` lists the customer of every order.  [`in`](comparison-operators#in-inclusion) tests whether the customer's `id` is one of them, and [`$not()`](boolean-functions#not) reverses the test, so the predicate keeps the customers who don't appear.

To find the customers who have no delivered orders, filter the orders before taking their customers:

<div class="jsonata-ex">
  <div>customers[$not(id in $$.orders[status = "delivered"].customer)]
  .(firstName &amp; " " &amp; lastName)</div>
  <div>["Tom Okafor", "Marco Rossi", "Sun Li"]</div>
</div>

## Number items within each group

To number the lines of each order from 1, with the order's id on each line, bind the position of each line with `#` and get the order's id with `%`.

<div class="jsonata-ex">
  <div>orders.lines#$i.{"order": %.id, "line": $i + 1, "sku": sku}</div>
  <div>[
  {"order": "A1001", "line": 1, "sku": "PAN-24"},
  {"order": "A1001", "line": 2, "sku": "MUG-BLUE"},
  {"order": "A1002", "line": 1, "sku": "KNF-CHEF"},
  {"order": "A1003", "line": 1, "sku": "PAN-28"},
  {"order": "A1004", "line": 1, "sku": "KNF-PARE"},
  {"order": "A1004", "line": 2, "sku": "POT-5L"},
  {"order": "A1004", "line": 3, "sku": "MUG-SAGE"},
  {"order": "A1005", "line": 1, "sku": "MUG-BLUE"},
  {"order": "A1006", "line": 1, "sku": "PAN-24"},
  {"order": "A1006", "line": 2, "sku": "KNF-PARE"},
  {"order": "A1007", "line": 1, "sku": "POT-5L"}
]</div>
</div>

[`#$i`](path-operators#-positional-variable-binding) binds `$i` to the position of each line among the lines that the step selects from one order, so it starts again from 0 for each order, and `$i + 1` numbers the lines from 1.  The [parent operator](path-operators#-parent) `%` selects the object that contains the context value.  For a line, that is the order whose `lines` array holds it, so `%.id` is the order's `id`.

## Number the filtered items within each group

To number each customer's delivered orders from 1, select the delivered orders of each customer in one step, and number them with `#`.

<div class="jsonata-ex">
  <div>customers@$c.(orders[customer = $c.id and status = "delivered"])#$i.{
  "customer": $c.firstName &amp; " " &amp; $c.lastName,
  "number": $i + 1,
  "order": id
}</div>
  <div>[
  {"customer": "Priya Shah", "number": 1, "order": "A1001"},
  {"customer": "Priya Shah", "number": 2, "order": "A1004"},
  {"customer": "Lena Fischer", "number": 1, "order": "A1002"}
]</div>
</div>

As in [Join with @](#join-with-), `customers@$c` binds each customer in turn, and the context stays on the document.  The step in parentheses uses [`and`](boolean-operators#and-boolean-and) to select the delivered orders of the customer bound to `$c`, and `#$i` gives the position of each order among the orders that the step selects for that customer, so the numbers start again for each customer.  The filter is part of the step, so only the orders that it keeps are numbered; a `#` before the filter, as in `orders#$i[...]`, would give each order's position in the whole `orders` array.

## Pick the first match for each record

To find each customer's first order, select the customer's orders and take the first of them with `[0]`.  The orders in the sample data are listed in the order in which they were placed.

<div class="jsonata-ex">
  <div>customers@$c.(orders[customer = $c.id][0]).{
  "customer": $c.firstName &amp; " " &amp; $c.lastName,
  "order": id,
  "placed": $substring(placed, 0, 10)
}</div>
  <div>[
  {"customer": "Priya Shah", "order": "A1001", "placed": "2026-01-05"},
  {"customer": "Tom Okafor", "order": "A1003", "placed": "2026-02-02"},
  {"customer": "Lena Fischer", "order": "A1002", "placed": "2026-01-19"},
  {"customer": "Marco Rossi", "order": "A1005", "placed": "2026-02-27"}
]</div>
</div>

Inside the parentheses, `orders[customer = $c.id]` selects the orders of the customer bound to `$c`, and `[0]` selects the first of them (see [Get the first, last or nth item](cookbook-finding-data#get-the-first-last-or-nth-item)).  [`$substring()`](string-functions#substring) keeps the date part of the time the order was placed.  Sun Li has no orders, so the step selects nothing for her, and she isn't in the result.

To keep the customers who have no orders, select the first order inside an object instead.  Sun Li's object has no `first` field, because its value is [undefined](simple#undefined):

<div class="jsonata-ex">
  <div>customers@$c.{
  "customer": $c.firstName &amp; " " &amp; $c.lastName,
  "first": orders[customer = $c.id][0].id
}</div>
  <div>[
  {"customer": "Priya Shah", "first": "A1001"},
  {"customer": "Tom Okafor", "first": "A1003"},
  {"customer": "Lena Fischer", "first": "A1002"},
  {"customer": "Marco Rossi", "first": "A1005"},
  {"customer": "Sun Li"}
]</div>
</div>

## Pick the latest match for each record

To find each customer's most recent order, sort the customer's orders by the time they were placed, newest first, and take the first of them.

<div class="jsonata-ex">
  <div>customers@$c.(orders[customer = $c.id]^(&gt;placed)[0]).{
  "customer": $c.firstName &amp; " " &amp; $c.lastName,
  "order": id,
  "placed": $substring(placed, 0, 10)
}</div>
  <div>[
  {"customer": "Priya Shah", "order": "A1007", "placed": "2026-03-09"},
  {"customer": "Tom Okafor", "order": "A1003", "placed": "2026-02-02"},
  {"customer": "Lena Fischer", "order": "A1006", "placed": "2026-03-03"},
  {"customer": "Marco Rossi", "order": "A1005", "placed": "2026-02-27"}
]</div>
</div>

The [order-by](path-operators#---order-by) `^(>placed)` sorts by `placed` in descending order, and `[0]` takes the first item of the sorted sequence.  An order-by sorts everything that the path to its left has selected, so it goes inside the parentheses, where that path selects the orders of one customer.  Outside them, it would sort the orders of all the customers together, and `[0]` would select only the most recent order of all.  The `placed` times are written in the same ISO 8601 format, so sorting them as strings puts them in time order.

## Use a field of the parent

To list every order line with the date of the order it belongs to, get the order's `placed` field with `%`.

<div class="jsonata-ex">
  <div>orders.lines.{
  "placed": $substring(%.placed, 0, 10),
  "sku": sku,
  "qty": qty
}</div>
  <div>[
  {"placed": "2026-01-05", "sku": "PAN-24", "qty": 1},
  {"placed": "2026-01-05", "sku": "MUG-BLUE", "qty": 4},
  {"placed": "2026-01-19", "sku": "KNF-CHEF", "qty": 1},
  {"placed": "2026-02-02", "sku": "PAN-28", "qty": 1},
  {"placed": "2026-02-14", "sku": "KNF-PARE", "qty": 2},
  {"placed": "2026-02-14", "sku": "POT-5L", "qty": 1},
  {"placed": "2026-02-14", "sku": "MUG-SAGE", "qty": 2},
  {"placed": "2026-02-27", "sku": "MUG-BLUE", "qty": 6},
  {"placed": "2026-03-03", "sku": "PAN-24", "qty": 2},
  {"placed": "2026-03-03", "sku": "KNF-PARE", "qty": 1},
  {"placed": "2026-03-09", "sku": "POT-5L", "qty": 1}
]</div>
</div>

The path goes down from the orders to their lines, so the object constructor is evaluated with each line as the context, and a line has no date.  [`%`](path-operators#-parent) selects the line's parent, its order, so `%.placed` is the time the order was placed.  `%` can be used only in a path that came down through the parent, and it can be repeated: `%.%` is the grandparent.  It can also be used in a predicate or an order-by, as in `orders.lines[%.status = "delivered"]`, which selects the lines of the delivered orders.

## Join, then group

To total the revenue from each customer, join the orders to the customers with `@`, and then group the result by the customer's name.  The revenue from an order is the quantity times the price of each of its lines, and cancelled orders are left out.

<div class="jsonata-ex">
  <div>(
  $prices := products{sku: price};
  orders@$o[$o.status != "cancelled"]
    .customers@$c[$c.id = $o.customer]{
      $c.firstName &amp; " " &amp; $c.lastName: {
        "orders": $count($o),
        "revenue": $sum($o.lines.(qty * $lookup($prices, sku)))
      }
    }
)</div>
  <div>{
  "Priya Shah": {"orders": 3, "revenue": 211.5},
  "Lena Fischer": {"orders": 2, "revenue": 167},
  "Marco Rossi": {"orders": 1, "revenue": 57}
}</div>
</div>

`$prices` is a lookup table of prices by `sku`, as in [Build a lookup table, then use it](#build-a-lookup-table-then-use-it).  The predicate after `orders@$o` uses [`!=`](comparison-operators#-not-equals) to leave out the cancelled orders, and it refers to the order as `$o`, because after `@` the context is still the document.  The [group-by](sorting-grouping#grouping) at the end of the path makes a key for each customer's name, and in its value `$o` holds all the orders of that customer, so [`$count()`](aggregation-functions#count) counts them and [`$sum()`](aggregation-functions#sum) adds up the value of all their lines.  The order of the keys in the result isn't defined.
