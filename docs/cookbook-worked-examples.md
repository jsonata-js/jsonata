---
id: cookbook-worked-examples
title: Worked examples
sidebar_label: Worked Examples
---

The examples on this page are longer tasks that combine the techniques of the earlier pages.  Each one is a [block](composition#parenthesized-expressions-and-blocks) that works out the parts of the task in turn, binds each part to a variable, and builds the result from them.  The recipes on this page use the [sample data](cookbook#the-sample-data).

## An invoice for an order

To make the invoice for order A1006, list its lines with their prices, then work out the subtotal, the coupon discount, the delivery charge, the VAT and the total.  The discount is taken off before the delivery charge is worked out, and VAT is charged on the goods and the delivery.

<div class="jsonata-ex">
  <div>(
  $order := orders[id = "A1006"];
  $product := products{sku: $};
  $lines := $order.lines.(
    $p := $lookup($product, sku);
    {
      "item": $p.name,
      "qty": qty,
      "price": $p.price,
      "amount": qty * $p.price
    }
  )[];
  $subtotal := $sum($lines.amount);
  $rate := $lookup(coupons, $order.coupon) ?? 0;
  $discount := $round($subtotal * $rate, 2);
  $goods := $subtotal - $discount;
  $delivery := $goods &gt;= settings.freeDeliveryOver
    ? 0
    : settings.deliveryCharge;
  $vat := $round(($goods + $delivery) * settings.vatRate, 2);
  {
    "order": $order.id,
    "lines": $lines,
    "subtotal": $subtotal,
    "discount": $discount,
    "delivery": $delivery,
    "vat": $vat,
    "total": $round($goods + $delivery + $vat, 2)
  }
)</div>
  <div>{
  "order": "A1006",
  "lines": [
    {"item": "Cast iron pan, 24 cm", "qty": 2, "price": 42.5, "amount": 85},
    {"item": "Paring knife", "qty": 1, "price": 18, "amount": 18}
  ],
  "subtotal": 103,
  "discount": 15.45,
  "delivery": 0,
  "vat": 17.51,
  "total": 105.06
}</div>
</div>

- `$order` is the order, selected by its `id` with a [predicate](path-operators#---filter).
- `$product` is a lookup table of the products by SKU: the [group-by](path-operators#---reduce) `products{sku: $}` puts each product under its `sku`, as in [Build a lookup table, then use it](cookbook-joins#build-a-lookup-table-then-use-it).
- `$lines` has a row for each line of the order.  The block in parentheses is evaluated for each line: it finds the line's product with [`$lookup()`](object-functions#lookup), and makes an object with the product's name and price and the amount for the line.  The `[]` at the end keeps the rows in an array even for an order with one line, as in [Always return an array, even for one match](cookbook-shaping-results#always-return-an-array-even-for-one-match).
- `$subtotal` is the total of the amounts, from [`$sum()`](aggregation-functions#sum).
- `$rate` is the discount rate of the order's coupon, from `coupons`.  An order with no coupon has no `coupon` field, so `$lookup()` gives [undefined](simple#undefined), and [`??`](other-operators#-coalescing) makes the rate 0.
- `$discount` is rounded to the penny with [`$round()`](numeric-functions#round), and `$goods` is the value of the goods after the discount.
- `$delivery` uses the [conditional operator](other-operators#--conditional): it is 0 if the goods come to at least `settings.freeDeliveryOver`, and `settings.deliveryCharge` otherwise.
- `$vat` is the VAT on the goods and the delivery, at `settings.vatRate`.
- The object at the end puts the invoice together.  The total is rounded too, because arithmetic with decimal fractions isn't always exact (see [Round to two decimal places](cookbook-text-numbers-dates#round-to-two-decimal-places)).

Order A1006 used the coupon SPRING15, and its goods come to more than £50, so its delivery is free.  To make the invoice for another order, change the `id` in the first line.  Order A1007, for example, comes to £38, so it pays the delivery charge.

## A monthly sales report

To report the sales of each month, with the revenue, the number of units sold and the best-selling product, make a row for each order line with its month, then summarise the rows of each month.  Cancelled orders aren't counted, and the revenue is at list prices, before coupons and VAT.

<div class="jsonata-ex">
  <div>(
  $product := products{sku: $};
  $sales := orders[status != "cancelled"].lines.{
    "month": $substring(%.placed, 0, 7),
    "sku": sku,
    "qty": qty,
    "value": qty * $lookup($product, sku).price
  };
  $bestSeller := function($rows) {(
    $units := $rows{sku: $sum(qty)};
    $top := $keys($units)[$lookup($units, $) = $max($units.*)];
    $lookup($product, $top[0]).name
  )};
  $sort($distinct($sales.month)).(
    $month := $;
    $rows := $sales[month = $month];
    {
      "month": $month,
      "revenue": $sum($rows.value),
      "units": $sum($rows.qty),
      "bestSeller": $bestSeller($rows)
    }
  )
)</div>
  <div>[
  {
    "month": "2026-01",
    "revenue": 144.5,
    "units": 6,
    "bestSeller": "Stoneware mug, blue"
  },
  {
    "month": "2026-02",
    "revenue": 150,
    "units": 11,
    "bestSeller": "Stoneware mug, blue"
  },
  {
    "month": "2026-03",
    "revenue": 141,
    "units": 4,
    "bestSeller": "Cast iron pan, 24 cm"
  }
]</div>
</div>

- `$sales` has a row for each line of the orders that weren't cancelled, as in [Flatten nested lists into rows](cookbook-shaping-results#flatten-nested-lists-into-rows).  The [parent operator](path-operators#-parent) `%` selects the order that a line belongs to, so `%.placed` is the time the order was placed, and [`$substring()`](string-functions#substring) takes the year and month from it, as in [Group dates by month](cookbook-text-numbers-dates#group-dates-by-month).  The value of a row is its quantity times the product's price.
- `$bestSeller` is a [function](programming#defining-a-function) that takes the rows of a month and returns the name of the product that sold the most units.  `$rows{sku: $sum(qty)}` totals the units of each product, as in [Total each group](cookbook-sorting-grouping#total-each-group).  The [wildcard](path-operators#-wildcard) in `$units.*` selects the totals, and [`$max()`](aggregation-functions#max) finds the largest.  [`$keys()`](object-functions#keys) lists the SKUs, and the predicate keeps the one whose total is the largest; if two products tie, `[0]` takes the first of them.
- The last part makes the report.  [`$distinct()`](array-functions#distinct) lists the months without repeats, and [`$sort()`](array-functions#sort) puts them in order.  For each month, `$rows` is that month's rows, which the object totals with `$sum()` and passes to `$bestSeller`.

A group-by such as `$sales{month: ...}` could also summarise each month, but the keys of an object have no defined order, so a sorted array suits a report better (see [Turn groups into sorted rows](cookbook-sorting-grouping#turn-groups-into-sorted-rows)).

## A customer summary

To list the customers in order of how much they have spent, with the number of orders each has placed and the date of their latest order, gather the orders of each customer and total their values.  Cancelled orders aren't counted, and the amount spent is the value of the goods after any coupon discount.

<div class="jsonata-ex">
  <div>(
  $price := products{sku: price};
  $value := function($order) {
    $sum($order.lines.(qty * $lookup($price, sku)))
      * (1 - ($lookup($$.coupons, $order.coupon) ?? 0))
  };
  customers.(
    $id := id;
    $orders := $$.orders[customer = $id and status != "cancelled"];
    {
      "customer": firstName &amp; " " &amp; lastName,
      "orders": $count($orders),
      "spent": $round($sum([$orders.$value($)]), 2),
      "lastOrder": $substring($orders^(&gt;placed)[0].placed, 0, 10)
    }
  )^(&gt;spent)
)</div>
  <div>[
  {
    "customer": "Priya Shah",
    "orders": 3,
    "spent": 211.5,
    "lastOrder": "2026-03-09"
  },
  {
    "customer": "Lena Fischer",
    "orders": 2,
    "spent": 151.55,
    "lastOrder": "2026-03-03"
  },
  {
    "customer": "Marco Rossi",
    "orders": 1,
    "spent": 51.3,
    "lastOrder": "2026-02-27"
  },
  {"customer": "Tom Okafor", "orders": 0, "spent": 0},
  {"customer": "Sun Li", "orders": 0, "spent": 0}
]</div>
</div>

- `$price` is a lookup table of the prices by SKU.
- `$value` is a function that gives the value of an order: the total of the quantity times the price of each line, less the coupon discount.  [`$$`](programming#built-in-variables) is the root of the input, so `$$.coupons` finds the coupons wherever the function is called from.
- For each customer, the block binds the customer's `id` to `$id`.  The predicate on `$$.orders` is evaluated with each order as the context, so in it `id` would be the order's `id`; see [Gather related records](cookbook-joins#gather-related-records).
- [`$count()`](aggregation-functions#count) counts the customer's orders, and `$sum()` adds up their values.  For a customer with no orders, `$orders` is undefined, and so is `$sum()` of it, which would leave `spent` out.  The [array constructor](construction#array-constructors) `[...]` makes it an empty array instead, whose sum is 0.
- `$orders^(>placed)[0]` [sorts](path-operators#---order-by) the customer's orders newest first and takes the first, and `$substring()` keeps the date from the time it was placed.  Tom's only order was cancelled, and Sun hasn't placed one, so their `lastOrder` is undefined and is left out (see [Leave out missing fields rather than writing null](cookbook-shaping-results#leave-out-missing-fields-rather-than-writing-null)).
- `^(>spent)` sorts the customers by the amount spent, highest first.  Tom and Sun have both spent 0, so they keep the order they have in the document.

## Reshape for another system

To send the catalogue to a system that wants the products nested in their categories, and each category nested in its parent, build the tree of categories with a recursive function.  Discontinued products are left out.

<div class="jsonata-ex">
  <div>(
  $forSale := products[$not(discontinued = true)];
  $node := function($c) {{
    "category": $c.name,
    "products": $forSale[category = $c.id].{
      "sku": sku,
      "name": name,
      "price": price
    }[],
    "subcategories": $$.categories[parent = $c.id].$node($)[]
  }};
  categories[$not($exists(parent))].$node($)
)</div>
  <div>[
  {
    "category": "Kitchen",
    "subcategories": [
      {
        "category": "Cookware",
        "products": [{"sku": "POT-5L", "name": "Stock pot, 5 litre", "price": 38}],
        "subcategories": [
          {
            "category": "Pans",
            "products": [
              {
                "sku": "PAN-24",
                "name": "Cast iron pan, 24 cm",
                "price": 42.5
              },
              {"sku": "PAN-28", "name": "Cast iron pan, 28 cm", "price": 55}
            ]
          }
        ]
      },
      {
        "category": "Knives",
        "products": [
          {"sku": "KNF-CHEF", "name": "Chef's knife", "price": 64},
          {"sku": "KNF-PARE", "name": "Paring knife", "price": 18}
        ]
      }
    ]
  },
  {
    "category": "Tableware",
    "subcategories": [
      {
        "category": "Mugs",
        "products": [{"sku": "MUG-BLUE", "name": "Stoneware mug, blue", "price": 9.5}]
      }
    ]
  }
]</div>
</div>

- `$forSale` is the products that are still for sale.  [`$not()`](boolean-functions#not) of a missing `discontinued` field would be undefined, which would leave those products out too, so the predicate compares the field with `true` first.
- `$node` makes the object for one category: its name, its products, and its subcategories.  It makes each subcategory by calling itself for a category whose `parent` is this one, so it works down the tree to any depth (see [Recursive functions](programming#recursive-functions) and [Recurse through a tree](cookbook-functions#recurse-through-a-tree)).
- The `[]` after the products and after the subcategories keeps them in an array even when there is only one, such as the only subcategory of Cookware.  When there are none, the field is undefined and is left out, so Kitchen, which has no products of its own, has only `subcategories`.
- The last line starts from the top-level categories, which have no `parent`, found with [`$exists()`](boolean-functions#exists).

## A category roll-up

To total the value of the stock in each top-level category, including the products in the categories below it, find the top-level category of each product by working up the tree, then group the products by it.

<div class="jsonata-ex">
  <div>(
  $top := function($id) {(
    $c := $$.categories[id = $id];
    $c.parent ? $top($c.parent) : $c.name
  )};
  products{$top(category): $sum($.(price * stock))}
)</div>
  <div>{"Kitchen": 1636, "Tableware": 484.5}</div>
</div>

- `$top` takes the `id` of a category and finds the category.  If it has a parent, `$top` calls itself with the parent's `id`; if not, it is a top-level category, and `$top` returns its name.
- The group-by puts each product under the name of its top-level category.  Its value is evaluated once for each group, with the products of the group as the context, so `$.(price * stock)` multiplies the price by the stock of each product in turn, and `$sum()` adds up the results.  `price * stock` on its own would try to multiply all the prices of the group by all its stock levels, which is an error.  The order of the keys in the result isn't defined.

To give the stock value of every category, at every level, collect the ids of each category and of all the categories below it, and total the products in any of them:

<div class="jsonata-ex">
  <div>(
  $subtree := function($id) {
    [$id, $$.categories[parent = $id].$subtree(id)]
  };
  categories.(
    $ids := $subtree(id);
    {
      "category": name,
      "stockValue": $sum($$.products[category in $ids].(price * stock))
    }
  )
)</div>
  <div>[
  {"category": "Kitchen", "stockValue": 1636},
  {"category": "Cookware", "stockValue": 776},
  {"category": "Pans", "stockValue": 510},
  {"category": "Knives", "stockValue": 860},
  {"category": "Tableware", "stockValue": 484.5},
  {"category": "Mugs", "stockValue": 484.5}
]</div>
</div>

`$subtree` returns an array of the category's own `id` and the ids of all the categories below it, much as in [Collect a subtree](cookbook-functions#collect-a-subtree), and [`in`](comparison-operators#in-inclusion) tests whether a product's category is one of them.

## A data quality check

To find the problems in the data that someone should fix, list the customers with no phone number, the customers whose email address isn't tidy, and the lines of open orders for products that have been discontinued.

<div class="jsonata-ex">
  <div>(
  $tidy := function($email) { $lowercase($trim($email)) };
  $discontinued := products[discontinued].sku;
  {
    "missingPhone": [customers[$not($exists(phone))].id],
    "untidyEmail": [customers[email != $tidy(email)].{
      "id": id,
      "email": email,
      "tidy": $tidy(email)
    }],
    "discontinuedInOpenOrders": [
      orders[status in ["pending", "shipped"]]
        .lines[sku in $discontinued]
        .{"order": %.id, "sku": sku}
    ]
  }
)</div>
  <div>{
  "missingPhone": ["C02", "C04"],
  "untidyEmail": [
    {
      "id": "C02",
      "email": " Tom.Okafor@Example.com ",
      "tidy": "tom.okafor@example.com"
    }
  ],
  "discontinuedInOpenOrders": []
}</div>
</div>

- Each check is in an array constructor, so its result is always an array: a single problem is still in an array, and when there are none the array is empty, rather than undefined, which would leave the check out of the result.
- `missingPhone` uses `$exists()`, because `$not(phone)` would be undefined, not true, for a customer with no phone.
- `untidyEmail` compares each email address with its tidy form, which `$tidy` makes with [`$trim()`](string-functions#trim) and [`$lowercase()`](string-functions#lowercase), as in [Clean up text](cookbook-text-numbers-dates#clean-up-text).  For each address that differs, it gives the tidy form to replace it with.
- `discontinuedInOpenOrders` keeps the lines of the pending and shipped orders whose `sku` is in the list of discontinued SKUs, and `%` gives the order of each of them.  The only order for a discontinued product, the sage mug, is A1004, which has been delivered, so this list is empty.
