---
id: cookbook-shaping-results
title: Shaping results
sidebar_label: Shaping Results
---

These recipes build results in the shape you need: objects with the fields you choose, lookup tables, flat rows and nested lists, and conversions between objects and lists of name/value pairs.  The recipes on this page use the [sample data](cookbook#the-sample-data).

## Pick and rename fields

To list the customers with only their id, surname and city, under names of your choosing, build an object for each customer.

<div class="jsonata-ex">
  <div>customers.{"id": id, "surname": lastName, "city": address.city}</div>
  <div>[
  {"id": "C01", "surname": "Shah", "city": "London"},
  {"id": "C02", "surname": "Okafor", "city": "Leeds"},
  {"id": "C03", "surname": "Fischer", "city": "Berlin"},
  {"id": "C04", "surname": "Rossi", "city": "Milan"},
  {"id": "C05", "surname": "Li", "city": "Manchester"}
]</div>
</div>

The braces after the dot are an [object constructor](construction#object-constructors).  It is evaluated once for each customer, with that customer as the context value, and each key/value pair in it gives a field of the new object: the key is the field's name, and the value is an expression that selects from the customer.  Write the keys as strings, in quotes: a key without quotes is an expression too, so `{id: lastName}` would make an object such as `{"C01": "Shah"}`.  The fields of an object are unordered, so the order of the fields in the result isn't defined.

## Add a calculated field

To list the value of the stock of each product, its price times the number in stock, calculate it in the object constructor.

<div class="jsonata-ex">
  <div>products.{"sku": sku, "stockValue": price * stock}</div>
  <div>[
  {"sku": "PAN-24", "stockValue": 510},
  {"sku": "PAN-28", "stockValue": 0},
  {"sku": "POT-5L", "stockValue": 266},
  {"sku": "KNF-CHEF", "stockValue": 320},
  {"sku": "KNF-PARE", "stockValue": 540},
  {"sku": "MUG-BLUE", "stockValue": 456},
  {"sku": "MUG-SAGE", "stockValue": 28.5}
]</div>
</div>

The value in a key/value pair can be any expression, here a [multiplication](numeric-operators#-multiplication).  It is evaluated with the product as the context value, so `price` and `stock` are that product's fields.

A calculated field can also summarise a list in the record.  To give each order the number of units in it, total the quantities of its lines with [`$sum()`](aggregation-functions#sum); `lines.qty` is evaluated for each order, so it selects the quantities of that order's lines only:

<div class="jsonata-ex">
  <div>orders.{"id": id, "units": $sum(lines.qty)}</div>
  <div>[
  {"id": "A1001", "units": 5},
  {"id": "A1002", "units": 1},
  {"id": "A1003", "units": 1},
  {"id": "A1004", "units": 5},
  {"id": "A1005", "units": 6},
  {"id": "A1006", "units": 3},
  {"id": "A1007", "units": 1}
]</div>
</div>

## Nest fields in a new structure

To give each customer a name and a location, with the city and the country inside the location, put one object constructor inside another.

<div class="jsonata-ex">
  <div>customers.{
  "name": firstName &amp; " " &amp; lastName,
  "location": {"city": address.city, "country": address.country}
}</div>
  <div>[
  {"name": "Priya Shah", "location": {"city": "London", "country": "UK"}},
  {"name": "Tom Okafor", "location": {"city": "Leeds", "country": "UK"}},
  {"name": "Lena Fischer", "location": {"city": "Berlin", "country": "DE"}},
  {"name": "Marco Rossi", "location": {"city": "Milan", "country": "IT"}},
  {"name": "Sun Li", "location": {"city": "Manchester", "country": "UK"}}
]</div>
</div>

The inner object constructor has the same context value as the outer one, the customer, so its paths select from the customer too.  The name joins the first name, a space and the last name with the [concatenation operator](other-operators#-concatenation) `&`.  Object constructors can be nested to any depth, and can contain [array constructors](construction#array-constructors) as well.

## Turn a list into a lookup table

To make a table of prices keyed by SKU, put an object constructor directly after the step that selects the products, without a dot.

<div class="jsonata-ex">
  <div>products{sku: price}</div>
  <div>{
  "PAN-24": 42.5,
  "PAN-28": 55,
  "POT-5L": 38,
  "KNF-CHEF": 64,
  "KNF-PARE": 18,
  "MUG-BLUE": 9.5,
  "MUG-SAGE": 9.5
}</div>
</div>

Without the dot, the braces are a [group-by](path-operators#---reduce), which makes one object for all the products rather than one for each.  The key, `sku`, isn't in quotes, so it is an expression: it is evaluated for each product, and the products are grouped by its value.  The value, `price`, is then evaluated for each group.  Every SKU is different, so each group is one product and its value is that product's price; if two products had the same key, the value would be an array of both their prices (see [Grouping](sorting-grouping#grouping)).

## Flatten nested lists into rows

To list every order line as a row of its own, with the id of the order it belongs to, select the lines of all the orders and use the parent operator `%` to get each line's order.

<div class="jsonata-ex">
  <div>orders.lines.{"order": %.id, "sku": sku, "qty": qty}</div>
  <div>[
  {"order": "A1001", "sku": "PAN-24", "qty": 1},
  {"order": "A1001", "sku": "MUG-BLUE", "qty": 4},
  {"order": "A1002", "sku": "KNF-CHEF", "qty": 1},
  {"order": "A1003", "sku": "PAN-28", "qty": 1},
  {"order": "A1004", "sku": "KNF-PARE", "qty": 2},
  {"order": "A1004", "sku": "POT-5L", "qty": 1},
  {"order": "A1004", "sku": "MUG-SAGE", "qty": 2},
  {"order": "A1005", "sku": "MUG-BLUE", "qty": 6},
  {"order": "A1006", "sku": "PAN-24", "qty": 2},
  {"order": "A1006", "sku": "KNF-PARE", "qty": 1},
  {"order": "A1007", "sku": "POT-5L", "qty": 1}
]</div>
</div>

`orders.lines` selects the lines of every order and combines them into one flat list (see [Sequence flattening](simple#sequence-flattening)), and the object constructor makes a row from each line.  In the object constructor, the context value is the line, which has no order id, so the [parent operator](path-operators#-parent) `%` selects the order that the line was selected from, and `%.id` is that order's id.

To make rows for only some of the orders, [filter](cookbook-finding-data#filter-on-a-condition) the orders step.  `%` still gives the order of each line:

<div class="jsonata-ex">
  <div>orders[status = "shipped"].lines.{"order": %.id, "sku": sku, "qty": qty}</div>
  <div>[
  {"order": "A1005", "sku": "MUG-BLUE", "qty": 6},
  {"order": "A1006", "sku": "PAN-24", "qty": 2},
  {"order": "A1006", "sku": "KNF-PARE", "qty": 1}
]</div>
</div>

## Keep nested lists nested

To list the SKUs of each order in an array of their own, rather than in one list of all of them, put the path that selects them in an array constructor.

<div class="jsonata-ex">
  <div>orders.[lines.sku]</div>
  <div>[
  ["PAN-24", "MUG-BLUE"],
  ["KNF-CHEF"],
  ["PAN-28"],
  ["KNF-PARE", "POT-5L", "MUG-SAGE"],
  ["MUG-BLUE"],
  ["PAN-24", "KNF-PARE"],
  ["POT-5L"]
]</div>
</div>

Without the square brackets, `orders.lines.sku` would give one flat array of all eleven SKUs.  With an [array constructor](construction#array-constructors) as the last step of the path, each order makes an array of its own SKUs, and these arrays are kept as they are rather than combined, so an order with one line still gives an array.

## Always return an array, even for one match

A path that matches one value returns that value on its own, not in an array.  So in a list of the SKUs in each order, the orders with one line would have a string and the others an array.  To always get an array, add `[]` to the path.

<div class="jsonata-ex">
  <div>orders.{"order": id, "skus": lines.sku[]}</div>
  <div>[
  {"order": "A1001", "skus": ["PAN-24", "MUG-BLUE"]},
  {"order": "A1002", "skus": ["KNF-CHEF"]},
  {"order": "A1003", "skus": ["PAN-28"]},
  {"order": "A1004", "skus": ["KNF-PARE", "POT-5L", "MUG-SAGE"]},
  {"order": "A1005", "skus": ["MUG-BLUE"]},
  {"order": "A1006", "skus": ["PAN-24", "KNF-PARE"]},
  {"order": "A1007", "skus": ["POT-5L"]}
]</div>
</div>

Without `[]`, the `skus` of order A1002 would be the string `"KNF-CHEF"`, so a program that reads the result would have to handle both a string and an array.  Empty square brackets after a step don't filter anything: they make the path return an array even when it matches only one value (see [Singleton array and value equivalence](predicate#singleton-array-and-value-equivalence)).  A path that matches nothing is still [undefined](simple#undefined).

`[]` works in the same way when the whole result must be an array.  Only one product costs more than £60, but the result is an array:

<div class="jsonata-ex">
  <div>products[price &gt; 60].name[]</div>
  <div>["Chef's knife"]</div>
</div>

## Turn an object into name/value pairs

To list the shop's settings as name/value pairs, for a system that expects a list of them, call `$each()` with a function that makes a pair from each field.

<div class="jsonata-ex">
  <div>$each(settings, function($v, $k) {
  {"name": $k, "value": $v}
})</div>
  <div>[
  {"name": "currency", "value": "GBP"},
  {"name": "vatRate", "value": 0.2},
  {"name": "freeDeliveryOver", "value": 50},
  {"name": "deliveryCharge", "value": 4.95}
]</div>
</div>

[`$each()`](object-functions#each) calls the [function](programming#defining-a-function) once for each field of the object, with the field's value and its name, and returns an array of the results.  Here the function's body is an object constructor, so each result is a pair.  The fields of an object are unordered, so the order of the pairs isn't defined.

If you need only the names of the fields, [`$keys()`](object-functions#keys) returns them.  To split an object into an array of objects with one field each, use [`$spread()`](object-functions#spread):

<div class="jsonata-ex">
  <div>$spread(settings)</div>
  <div>[
  {"currency": "GBP"},
  {"vatRate": 0.2},
  {"freeDeliveryOver": 50},
  {"deliveryCharge": 4.95}
]</div>
</div>

## Turn name/value pairs back into an object

Suppose another system sends settings as a list of name/value pairs.  To turn them into an object, group the pairs by name.

<div class="jsonata-ex">
  <div>(
  $pairs := [
    {"name": "currency", "value": "EUR"},
    {"name": "vatRate", "value": 0.19}
  ];
  $pairs{name: value}
)</div>
  <div>{"currency": "EUR", "vatRate": 0.19}</div>
</div>

The [variable binding](other-operators#-variable-binding) `:=` holds the pairs in `$pairs`, inside a [block](composition#parenthesized-expressions-and-blocks).  `$pairs{name: value}` is a group-by, as in [Turn a list into a lookup table](#turn-a-list-into-a-lookup-table): the `name` of each pair gives a key, and its `value` gives the value.

If a name can appear more than once, the group-by puts all its values in an array.  To keep only the last one, make an object from each pair, with a dot before the braces, and merge the objects with [`$merge()`](object-functions#merge):

<div class="jsonata-ex">
  <div>(
  $pairs := [
    {"name": "currency", "value": "EUR"},
    {"name": "vatRate", "value": 0.2},
    {"name": "vatRate", "value": 0.19}
  ];
  $merge($pairs.{name: value})
)</div>
  <div>{"currency": "EUR", "vatRate": 0.19}</div>
</div>

## Merge objects, later values winning

To apply some changes to the shop's settings, merge the settings with an object that holds the new values.

<div class="jsonata-ex">
  <div>(
  $overrides := {"freeDeliveryOver": 40, "deliveryCharge": 3.95};
  $merge([settings, $overrides])
)</div>
  <div>{
  "currency": "GBP",
  "vatRate": 0.2,
  "freeDeliveryOver": 40,
  "deliveryCharge": 3.95
}</div>
</div>

`$merge()` combines an array of objects into one object.  When more than one of them has the same key, the value from the last of them wins, so the two values in `$overrides` replace those in the settings, and the other settings are kept.

`$merge()` replaces whole values: it doesn't merge the fields of nested objects, so merging Priya's record with `{"address": {"city": "Cambridge"}}` would replace her whole address.  To change part of a nested object, merge the nested object too.  This example shows the `address` of the merged record:

<div class="jsonata-ex">
  <div>(
  $move := {"city": "Cambridge", "postcode": "CB2 1TN"};
  $priya := customers[id = "C01"];
  $merge([$priya, {"address": $merge([$priya.address, $move])}]).address
)</div>
  <div>{"city": "Cambridge", "postcode": "CB2 1TN", "country": "UK"}</div>
</div>

## Leave out missing fields rather than writing null

To list each customer's name and phone number, build the objects as usual.  A customer who has no phone gets no `phone` field, rather than one whose value is `null`.

<div class="jsonata-ex">
  <div>customers.{"name": firstName, "phone": phone}</div>
  <div>[
  {"name": "Priya", "phone": "+44 20 7946 0001"},
  {"name": "Tom"},
  {"name": "Lena", "phone": "+49 30 901820"},
  {"name": "Marco"},
  {"name": "Sun", "phone": "+44 161 496 0002"}
]</div>
</div>

An object constructor leaves out a key/value pair whose value is undefined (see [Object constructors](construction#object-constructors)), so Tom and Marco, who have no phone, get no `phone` field.  If every object must have the field, give it a value when there is none, such as `phone ?? null` (see [Supply a default for missing data](cookbook-finding-data#supply-a-default-for-missing-data)).

Data from elsewhere may contain fields whose value is `null`.  To leave those fields out, keep the others with [`$sift()`](higher-order-functions#sift), which calls a function with the value of each field and keeps the fields for which it returns `true`:

<div class="jsonata-ex">
  <div>(
  $row := {"sku": "PAN-24", "colour": null, "size": "24 cm"};
  $sift($row, function($v) { $v != null })
)</div>
  <div>{"sku": "PAN-24", "size": "24 cm"}</div>
</div>
