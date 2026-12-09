---
id: cookbook-transforming
title: Transforming documents
sidebar_label: Transforming Documents
---

To change a document, you make a copy of it with the changes, and the original stays as it was.  The recipes on this page use the [sample data](cookbook#the-sample-data).  A transform returns a copy of the whole document, so to keep the results short, most of the examples follow it with a path that selects only the part that changed.

## Change a field in a copy

To set the stock of every discontinued product to zero, use a transform.  It copies the document and changes the objects that its location selects.

<div class="jsonata-ex">
  <div>($ ~&gt; |products[discontinued]|{"stock": 0}|).products[discontinued]</div>
  <div>{
  "sku": "MUG-SAGE",
  "name": "Stoneware mug, sage",
  "category": "mugs",
  "price": 9.5,
  "stock": 0,
  "tags": ["dishwasher safe"],
  "discontinued": true
}</div>
</div>

`|products[discontinued]|{"stock": 0}|` is a [transform](other-operators#-------transform).  Its first part, the location, is a path that selects the objects to change in the copy, here the products for which `discontinued` is true.  Its second part, the update, is an object that is merged into each of them, so `stock` gets a new value and the other fields are kept.  A transform is a function: [`~>`](other-operators#-chain) passes it the context value `$`, which here is the whole document, and it returns the changed copy, from which `.products[discontinued]` selects the product that changed.

The original document isn't changed, so to use both versions, bind the copy to a [variable](other-operators#-variable-binding):

<div class="jsonata-ex">
  <div>(
  $updated := $ ~&gt; |products[discontinued]|{"stock": 0}|;
  {
    "before": products[discontinued].stock,
    "after": $updated.products[discontinued].stock
  }
)</div>
  <div>{"before": 3, "after": 0}</div>
</div>

## Add a field to every match

To add the price including VAT to every product, make the location select all the products, and put the new field in the update.

<div class="jsonata-ex">
  <div>(
  $ ~&gt; |products|{
    "grossPrice": $round(price * (1 + $$.settings.vatRate), 2)
  }|
).products.{"name": name, "price": price, "grossPrice": grossPrice}</div>
  <div>[
  {"name": "Cast iron pan, 24 cm", "price": 42.5, "grossPrice": 51},
  {"name": "Cast iron pan, 28 cm", "price": 55, "grossPrice": 66},
  {"name": "Stock pot, 5 litre", "price": 38, "grossPrice": 45.6},
  {"name": "Chef's knife", "price": 64, "grossPrice": 76.8},
  {"name": "Paring knife", "price": 18, "grossPrice": 21.6},
  {"name": "Stoneware mug, blue", "price": 9.5, "grossPrice": 11.4},
  {"name": "Stoneware mug, sage", "price": 9.5, "grossPrice": 11.4}
]</div>
</div>

The update is evaluated once for each product that the location selects, with that product as the context, so `price` is that product's price.  The VAT rate is in another part of the document, so the update gets it from the root of the input with [`$$`](programming#built-in-variables).  The products have no `grossPrice` field, so merging the update adds one to each of them.  [`$round()`](numeric-functions#round) rounds the price to two decimal places.

The update can also use a lookup table made beforehand.  To add the product's name to every order line, make a table of names by SKU first:

<div class="jsonata-ex">
  <div>(
  $names := products{sku: name};
  ($ ~&gt; |orders.lines|{"name": $lookup($names, sku)}|)
    .orders[id = "A1004"].lines
)</div>
  <div>[
  {"sku": "KNF-PARE", "qty": 2, "name": "Paring knife"},
  {"sku": "POT-5L", "qty": 1, "name": "Stock pot, 5 litre"},
  {"sku": "MUG-SAGE", "qty": 2, "name": "Stoneware mug, sage"}
]</div>
</div>

`products{sku: name}` makes an object with a key for each SKU, as in [Turn a list into a lookup table](cookbook-shaping-results#turn-a-list-into-a-lookup-table), and [`$lookup()`](object-functions#lookup) finds the name for the `sku` of each line.

## Remove fields

To strip the stock levels from the products before publishing the catalogue, give the names of the fields to remove in a third part of the transform, after the update.

<div class="jsonata-ex">
  <div>($ ~&gt; |products|{}, ["stock", "discontinued"]|).products[category = "mugs"]</div>
  <div>[
  {
    "sku": "MUG-BLUE",
    "name": "Stoneware mug, blue",
    "category": "mugs",
    "price": 9.5,
    "tags": ["dishwasher safe"]
  },
  {
    "sku": "MUG-SAGE",
    "name": "Stoneware mug, sage",
    "category": "mugs",
    "price": 9.5,
    "tags": ["dishwasher safe"]
  }
]</div>
</div>

The third part is an array of the names of the fields to delete from each object that the location selects, or a single name as a string.  The update `{}` is empty, so it adds and changes nothing.  A name that an object doesn't have, such as `discontinued` for the blue mug, is ignored.

To replace the stock level with a flag that says whether the product is in stock, give an update and a field to delete together:

<div class="jsonata-ex">
  <div>($ ~&gt; |products|{"inStock": stock &gt; 0}, "stock"|).products[category = "pans"]</div>
  <div>[
  {
    "sku": "PAN-24",
    "name": "Cast iron pan, 24 cm",
    "category": "pans",
    "price": 42.5,
    "tags": ["cast iron", "oven safe"],
    "inStock": true
  },
  {
    "sku": "PAN-28",
    "name": "Cast iron pan, 28 cm",
    "category": "pans",
    "price": 55,
    "tags": ["cast iron", "oven safe"],
    "inStock": false
  }
]</div>
</div>

The update is evaluated before the field is deleted, so `stock` in the update is still the product's stock level.

## Make several changes in turn

To set the stock of the discontinued products to zero, and then replace every stock level with a flag, apply one transform after the other with `~>`.

<div class="jsonata-ex">
  <div>(
  $ ~&gt; |products[discontinued]|{"stock": 0}|
    ~&gt; |products|{"inStock": stock &gt; 0}, "stock"|
).products.{"sku": sku, "inStock": inStock}</div>
  <div>[
  {"sku": "PAN-24", "inStock": true},
  {"sku": "PAN-28", "inStock": false},
  {"sku": "POT-5L", "inStock": true},
  {"sku": "KNF-CHEF", "inStock": true},
  {"sku": "KNF-PARE", "inStock": true},
  {"sku": "MUG-BLUE", "inStock": true},
  {"sku": "MUG-SAGE", "inStock": false}
]</div>
</div>

Each transform works on the copy that the one before it returned.  The sage mug has a stock of 3, but the first transform sets it to zero, so the second marks the sage mug as out of stock.  The order matters: the other way round, the first transform would mark the sage mug as in stock, and the second would then give it back a `stock` field.

To use the same changes again, bind each transform to a variable.  Chaining two functions with `~>`, with no value on the left, makes a new function that applies one and then the other, as in [Compose functions into a new one](cookbook-functions#compose-functions-into-a-new-one):

<div class="jsonata-ex">
  <div>(
  $retire := |products[discontinued]|{"stock": 0}|;
  $flag := |products|{"inStock": stock &gt; 0}, "stock"|;
  $prepare := $retire ~&gt; $flag;
  ($ ~&gt; $prepare).products[inStock = false].sku
)</div>
  <div>["PAN-28", "MUG-SAGE"]</div>
</div>

## Change values at any depth

To mask every email address in the document, wherever it is, make the location select every object that has an `email` field, at any depth.

<div class="jsonata-ex">
  <div>(
  $ ~&gt; |**[email]|{
    "email": $replace($trim(email), /^(.)[^@]*/, "$1***")
  }|
).customers.email</div>
  <div>[
  "p***@example.com",
  "T***@Example.com",
  "l***@example.de",
  "m***@example.it",
  "s***@example.com"
]</div>
</div>

[`**`](path-operators#-descendants) selects every value at every depth below the context value, and the predicate `[email]` keeps the objects that have an email address.  In the sample data only the customers have one, but the same transform would also mask any that were added to the orders.  The [regular expression](regex) in [`$replace()`](string-functions#replace) matches the part of the address before the `@`, and the replacement `$1***` keeps only its first character.  [`$trim()`](string-functions#trim) first removes the spaces around Tom's address.

The update is merged into each object that the location selects, but not into the objects inside it, so `|customers|{"address": {"country": "GB"}}|` would replace each customer's whole address.  To change a field of a nested object, make the location select the nested objects themselves:

<div class="jsonata-ex">
  <div>($ ~&gt; |**[country = "UK"]|{"country": "GB"}|).customers.address.country</div>
  <div>["GB", "GB", "DE", "IT", "GB"]</div>
</div>

## Rename an object's keys

To rename some of the settings for another system, and keep the rest as they are, put the new names in a lookup table and rebuild the object one key at a time.

<div class="jsonata-ex">
  <div>(
  $names := {"vatRate": "vat", "freeDeliveryOver": "freeDeliveryFrom"};
  $merge($each(settings, function($v, $k) {
    {($lookup($names, $k) ?? $k): $v}
  }))
)</div>
  <div>{
  "currency": "GBP",
  "vat": 0.2,
  "freeDeliveryFrom": 50,
  "deliveryCharge": 4.95
}</div>
</div>

[`$each()`](object-functions#each) calls the function for each key/value pair of `settings`, and the function makes an object with a single pair.  Its key is the new name from `$names`.  Where `$names` has none, `$lookup()` gives [undefined](simple#undefined), and the [`??`](other-operators#-coalescing) operator uses the old name instead.  [`$merge()`](object-functions#merge) then combines these objects into one, as in [Turn name/value pairs back into an object](cookbook-shaping-results#turn-namevalue-pairs-back-into-an-object).  The order of the keys in the result isn't defined.

To rename a field of every object that a transform selects, add the field under its new name and delete the old one:

<div class="jsonata-ex">
  <div>($ ~&gt; |products|{"title": name}, "name"|).products[category = "knives"]</div>
  <div>[
  {
    "sku": "KNF-CHEF",
    "category": "knives",
    "price": 64,
    "stock": 5,
    "tags": ["stainless steel"],
    "title": "Chef's knife"
  },
  {
    "sku": "KNF-PARE",
    "category": "knives",
    "price": 18,
    "stock": 30,
    "title": "Paring knife"
  }
]</div>
</div>

## Apply defaults

To give every product the fields that only some of them have, merge each product over an object of default values.

<div class="jsonata-ex">
  <div>(
  $defaults := {"tags": [], "discontinued": false};
  products[category = "knives"].$merge([$defaults, $])
)</div>
  <div>[
  {
    "tags": ["stainless steel"],
    "discontinued": false,
    "sku": "KNF-CHEF",
    "name": "Chef's knife",
    "category": "knives",
    "price": 64,
    "stock": 5
  },
  {
    "tags": [],
    "discontinued": false,
    "sku": "KNF-PARE",
    "name": "Paring knife",
    "category": "knives",
    "price": 18,
    "stock": 30
  }
]</div>
</div>

When two objects have the same key, `$merge()` takes the value from the later one, so a field of the product wins over the default, and a default is used only where the product has no field of that name.  The paring knife has no tags, so it gets the empty array.  The order of the keys in the result isn't defined.

To fill in the defaults in a copy of the whole document, use the same merge as the update of a transform:

<div class="jsonata-ex">
  <div>(
  $defaults := {"tags": [], "discontinued": false};
  ($ ~&gt; |products|$merge([$defaults, $])|).products[category = "knives"]
)</div>
  <div>[
  {
    "sku": "KNF-CHEF",
    "name": "Chef's knife",
    "category": "knives",
    "price": 64,
    "stock": 5,
    "tags": ["stainless steel"],
    "discontinued": false
  },
  {
    "sku": "KNF-PARE",
    "name": "Paring knife",
    "category": "knives",
    "price": 18,
    "stock": 30,
    "tags": [],
    "discontinued": false
  }
]</div>
</div>

In the update, `$` is each product in turn, so the update is the product with the defaults filled in.  An update of `$defaults` on its own would overwrite the fields that the products already have.

## Compare two versions

To find which settings a new version changes, bind the new version to a variable, and compare each of its values with the value of the same key in the current settings.

<div class="jsonata-ex">
  <div>(
  $old := settings;
  $new := {
    "currency": "GBP",
    "vatRate": 0.2,
    "freeDeliveryOver": 60,
    "deliveryCharge": 5.95
  };
  $merge($keys($new)[$lookup($old, $) != $lookup($new, $)].{
    $: {"old": $lookup($old, $), "new": $lookup($new, $)}
  })
)</div>
  <div>{
  "freeDeliveryOver": {"old": 50, "new": 60},
  "deliveryCharge": {"old": 4.95, "new": 5.95}
}</div>
</div>

[`$keys()`](object-functions#keys) gives the names of the new settings, and the predicate keeps the names whose values are different.  For each of them, `.{$: ...}` makes an object whose key is the name and whose value has the old and the new values, and `$merge()` combines these objects into one.

A comparison with [`!=`](comparison-operators#-not-equals) is false when either side is undefined, so the expression above misses a setting that only one of the versions has.  To include those, take the names from both versions, and test the values with [`=`](comparison-operators#-equals) and [`$not()`](boolean-functions#not):

<div class="jsonata-ex">
  <div>(
  $old := settings;
  $new := {
    "currency": "GBP",
    "vatRate": 0.2,
    "freeDeliveryOver": 60,
    "returnDays": 30
  };
  $merge($keys([$old, $new])[$not($lookup($old, $) = $lookup($new, $))].{
    $: {"old": $lookup($old, $), "new": $lookup($new, $)}
  })
)</div>
  <div>{
  "freeDeliveryOver": {"old": 50, "new": 60},
  "deliveryCharge": {"old": 4.95},
  "returnDays": {"new": 30}
}</div>
</div>

`$keys([$old, $new])` gives the names in either object, without repeats.  `=` is also false when one side is undefined, so `$not()` makes the test true for a setting that was added or removed, and the value that is missing is left out of the result.
