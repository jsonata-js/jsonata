---
id: cookbook-text-numbers-dates
title: Text, numbers and dates
sidebar_label: Text, Numbers and Dates
---

These recipes build strings and take them apart, round and format numbers, and format and calculate with dates.  The recipes on this page use the [sample data](cookbook#the-sample-data).

## Join strings

To make each customer's full name, join their first and last names with a space between them.

<div class="jsonata-ex">
  <div>customers.(firstName &amp; " " &amp; lastName)</div>
  <div>["Priya Shah", "Tom Okafor", "Lena Fischer", "Marco Rossi", "Sun Li"]</div>
</div>

The [`&`](other-operators#-concatenation) operator joins the strings on either side of it into one string.  The expression in parentheses is a step in the path, so it is evaluated once for each customer, with that customer as the context, and the result has a name for each customer.

`&` also converts a number to a string, and treats an [undefined](simple#undefined) value as an empty string, so it can build a message from fields of any type.  To list the products that are running low, with the number left:

<div class="jsonata-ex">
  <div>products[stock &lt; 5].(name &amp; ": " &amp; stock &amp; " left")</div>
  <div>["Cast iron pan, 28 cm: 0 left", "Stoneware mug, sage: 3 left"]</div>
</div>

## Fill in a template

To make a mailing label for Priya, with her name, city, postcode and country on separate lines, write the label as a template string, with an expression in braces for each field.

<div class="jsonata-ex">
  <div>customers[id = "C01"].«{firstName} {lastName}
{address.city}
{address.postcode}
{address.country}»</div>
  <div>"Priya Shah\nLondon\nN1 9GU\nUK"</div>
</div>

A [template string](other-operators#-template-string) is written between `«` and `»`, or between `<<` and `>>`.  Its text, including the line breaks, is copied to the result, and each expression in braces is replaced by its value, converted to a string as by `&`.  The text can also contain the escapes of a string literal, such as `\n` for a line break.

Any expression can go in the braces, such as a call to [`$count()`](aggregation-functions#count) or [`$sum()`](aggregation-functions#sum):

<div class="jsonata-ex">
  <div>orders[0].«Order {id}: {$count(lines)} lines, {$sum(lines.qty)} items»</div>
  <div>"Order A1001: 2 lines, 5 items"</div>
</div>

## Clean up text

Tom's email address has a space at each end and some capital letters.  To tidy every customer's email address, remove the spaces with `$trim()` and convert the letters to lower case with `$lowercase()`.

<div class="jsonata-ex">
  <div>customers.$lowercase($trim(email))</div>
  <div>[
  "priya.shah@example.com",
  "tom.okafor@example.com",
  "lena@example.de",
  "marco.rossi@example.it",
  "sun.li@example.com"
]</div>
</div>

[`$trim()`](string-functions#trim) removes the whitespace from the start and end of a string, and reduces any run of whitespace inside it to a single space.  [`$lowercase()`](string-functions#lowercase) converts the letters to lower case.  A function call can be a step in a path: here it is called once for each customer, so `email` is that customer's email address.

To find the addresses that need tidying, compare each one with its tidied form:

<div class="jsonata-ex">
  <div>customers[email != $lowercase($trim(email))].id</div>
  <div>"C02"</div>
</div>

## Take part of a string

A UK postcode has two parts separated by a space, and the first part, the outward code, is the postal district.  To get the outward code of each UK customer's postcode, take the part before the space with `$substringBefore()`.

<div class="jsonata-ex">
  <div>customers[address.country = "UK"].$substringBefore(address.postcode, " ")</div>
  <div>["N1", "LS1", "M1"]</div>
</div>

[`$substringBefore()`](string-functions#substringbefore) returns the part of a string before the first occurrence of its second argument, and [`$substringAfter()`](string-functions#substringafter) returns the part after it.  To take characters by their position, use [`$substring()`](string-functions#substring): for example, `$substring(placed, 0, 4)` is the year in which an order was placed.

To list the domains of the customers' email addresses, take the part after the `@` of each tidied address (see [Clean up text](#clean-up-text)), and remove the duplicates with [`$distinct()`](array-functions#distinct):

<div class="jsonata-ex">
  <div>$distinct(customers.$substringAfter($lowercase($trim(email)), "@"))</div>
  <div>["example.com", "example.de", "example.it"]</div>
</div>

## Join a list into one string

To show each product's tags as one string, such as "cast iron, oven safe", join them with `$join()`, with a comma and a space between them.

<div class="jsonata-ex">
  <div>products.{"name": name, "tags": $join(tags, ", ")}</div>
  <div>[
  {"name": "Cast iron pan, 24 cm", "tags": "cast iron, oven safe"},
  {"name": "Cast iron pan, 28 cm", "tags": "cast iron, oven safe"},
  {"name": "Stock pot, 5 litre", "tags": "stainless steel"},
  {"name": "Chef's knife", "tags": "stainless steel"},
  {"name": "Paring knife"},
  {"name": "Stoneware mug, blue", "tags": "dishwasher safe"},
  {"name": "Stoneware mug, sage", "tags": "dishwasher safe"}
]</div>
</div>

[`$join()`](string-functions#join) joins an array of strings into one, with its second argument between them.  The paring knife has no tags, so `$join()` returns undefined for it, and the [object constructor](construction#object-constructors) leaves out a field whose value is undefined.

To list every tag that the shop uses, once each and in alphabetical order, join the result of `$distinct()` and [`$sort()`](array-functions#sort):

<div class="jsonata-ex">
  <div>$join($sort($distinct(products.tags)), ", ")</div>
  <div>"cast iron, dishwasher safe, oven safe, stainless steel"</div>
</div>

`products.tags` is one array of the tags of all the products, because a path [flattens](simple#sequence-flattening) the arrays that it selects.

## Split a string into parts

Some product names have a size or a colour after a comma, as in "Cast iron pan, 24 cm".  To split a name into its parts, use `$split()` with the separator `", "`.

<div class="jsonata-ex">
  <div>products[sku = "PAN-24"].$split(name, ", ")</div>
  <div>["Cast iron pan", "24 cm"]</div>
</div>

[`$split()`](string-functions#split) returns an array of the parts of a string between the separators.  The separator can also be a [regular expression](regex), and an optional third argument limits the number of parts.

To list the kinds of product that the shop sells, without their sizes and colours, take the first part of each name:

<div class="jsonata-ex">
  <div>$distinct(products.$split(name, ", ")[0])</div>
  <div>[
  "Cast iron pan",
  "Stock pot",
  "Chef's knife",
  "Paring knife",
  "Stoneware mug"
]</div>
</div>

The [predicate](path-operators#---filter) `[0]` applies to the result of `$split()` for each product, so it selects the first part of each name.  A name with no comma has one part, the whole name.

## Round to two decimal places

To show each product's price including VAT, multiply the price by one plus the VAT rate in the settings, and round the result to two decimal places with `$round()`.

<div class="jsonata-ex">
  <div>(
  $rate := settings.vatRate;
  products.{"name": name, "gross": $round(price * (1 + $rate), 2)}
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

The [block](composition#parenthesized-expressions-and-blocks) first binds the VAT rate to the [variable](other-operators#-variable-binding) `$rate`, because inside the object constructor the context is a product, which has no `settings`.  Numbers are stored in binary, so arithmetic with decimal fractions isn't always exact: without [`$round()`](numeric-functions#round), the gross price of the paring knife would be `21.599999999999998`.  `$round()` returns a number, so `51` isn't shown as `51.00`; to show two decimal places, format the number as in the next recipe.

## Format money

To show the value of all the stock as an amount of money, such as "£2,120.50", format it with `$formatNumber()`.

<div class="jsonata-ex">
  <div>$formatNumber($sum(products.(price * stock)), "£#,##0.00")</div>
  <div>"£2,120.50"</div>
</div>

[`$formatNumber()`](numeric-functions#formatnumber) formats a number as described by a picture string.  In `£#,##0.00`, the `£` is copied as it is, each `0` is a digit that is always shown, `#` is a digit that is shown only when it is needed, `,` separates the thousands and `.` the decimal places, so the number is rounded to two decimal places.  `$sum()` adds up the value of the stock of each product (see [Total a field](cookbook-sorting-grouping#total-a-field)).  An optional third argument changes the separators, so `{"decimal-separator": ",", "grouping-separator": "."}`, with the picture `#.##0,00`, gives the format used in much of Europe.

Because the picture has two `0`s after the decimal point, a whole number of pounds is shown with `.00`:

<div class="jsonata-ex">
  <div>products.{"name": name, "price": $formatNumber(price, "£#,##0.00")}</div>
  <div>[
  {"name": "Cast iron pan, 24 cm", "price": "£42.50"},
  {"name": "Cast iron pan, 28 cm", "price": "£55.00"},
  {"name": "Stock pot, 5 litre", "price": "£38.00"},
  {"name": "Chef's knife", "price": "£64.00"},
  {"name": "Paring knife", "price": "£18.00"},
  {"name": "Stoneware mug, blue", "price": "£9.50"},
  {"name": "Stoneware mug, sage", "price": "£9.50"}
]</div>
</div>

## Format a percentage

To show each category's share of the value of the stock as a percentage, divide the value of the category's stock by the total, and format the result with a picture string that ends in `%`.

<div class="jsonata-ex">
  <div>(
  $total := $sum(products.(price * stock));
  products{
    category: $formatNumber($sum($.(price * stock)) / $total, "0.0%")
  }
)</div>
  <div>{"pans": "24.1%", "cookware": "12.5%", "knives": "40.6%", "mugs": "22.8%"}</div>
</div>

A `%` in the picture multiplies the number by 100 and adds the percent sign, and `0.0` gives one decimal place.  The braces after `products` [group](path-operators#---reduce) the products by category (see [Count each group](cookbook-sorting-grouping#count-each-group)), and the value after the colon is evaluated once for each category, with that category's products as the context, so `$.(price * stock)` gives the stock value of each of them.  `price * stock` on its own would be an error for a category with more than one product, because `price` would be an array.  The order of the keys in the result isn't defined.

## Format a date

To show the date of the first order in the form "5 January 2026", convert its timestamp to a number with `$toMillis()`, then format the number with `$fromMillis()`.

<div class="jsonata-ex">
  <div>$fromMillis($toMillis(orders[0].placed), "[D] [MNn] [Y]")</div>
  <div>"5 January 2026"</div>
</div>

[`$toMillis()`](date-time-functions#tomillis) reads an ISO 8601 timestamp, such as `"2026-01-05T09:12:00Z"`, and returns the number of milliseconds since the start of 1970.  [`$fromMillis()`](date-time-functions#frommillis) formats such a number as described by a picture string, in which `[D]` is the day of the month, `[MNn]` the name of the month with a capital first letter, and `[Y]` the year.  The time is shown in UTC, unless a time zone such as `"+0100"` is given as a third argument.

Other markers give the day of the week, an ordinal day of the month, and the time:

<div class="jsonata-ex">
  <div>$fromMillis($toMillis(orders[0].placed), "[FNn] [D1o] [MNn], [h]:[m01][P]")</div>
  <div>"Monday 5th January, 9:12am"</div>
</div>

`[FNn]` is the name of the day, `[D1o]` the day of the month as an ordinal number, `[h]` the hour from 1 to 12, `[m01]` the minutes as two digits, and `[P]` "am" or "pm".

## Find the time between two dates

To find how many days each delivered order took to arrive, convert its dates to milliseconds, subtract the date it was placed from the date it was delivered, and divide by the number of milliseconds in a day.

<div class="jsonata-ex">
  <div>orders[delivered].{
  "id": id,
  "days": ($toMillis(delivered) - $toMillis($substringBefore(placed, "T")))
    / (24 * 60 * 60 * 1000)
}</div>
  <div>[
  {"id": "A1001", "days": 3},
  {"id": "A1002", "days": 4},
  {"id": "A1004", "days": 2}
]</div>
</div>

The predicate `[delivered]` keeps the orders that have a `delivered` date.  `$toMillis()` takes a date on its own to be midnight UTC at the start of that day, and `$substringBefore(placed, "T")` is the date on which the order was placed, so the result counts calendar days.  With the whole of `placed`, the result would include a fraction of a day, such as `2.6166666666666667` for the first order.

## Group dates by month

To list the orders placed in each month, group them by the year and month in which they were placed.

<div class="jsonata-ex">
  <div>orders{$fromMillis($toMillis(placed), "[Y0001]-[M01]"): id}</div>
  <div>{
  "2026-01": ["A1001", "A1002"],
  "2026-02": ["A1003", "A1004", "A1005"],
  "2026-03": ["A1006", "A1007"]
}</div>
</div>

The picture `[Y0001]-[M01]` gives the year as four digits and the month as two, so all the orders placed in a month give the same key, such as `"2026-01"`, and `id` gives the ids of the orders in each group.  The order of the keys in the result isn't defined, but keys in this form sort into date order (see [Turn groups into sorted rows](cookbook-sorting-grouping#turn-groups-into-sorted-rows)).  Every `placed` time in the sample data is in UTC, so `$substring(placed, 0, 7)` would give the same keys, but formatting the time also works for timestamps with other time zone offsets.

To use the names of the months, change the picture.  Keys like these don't sort into date order:

<div class="jsonata-ex">
  <div>orders{$fromMillis($toMillis(placed), "[MNn] [Y]"): id}</div>
  <div>{
  "January 2026": ["A1001", "A1002"],
  "February 2026": ["A1003", "A1004", "A1005"],
  "March 2026": ["A1006", "A1007"]
}</div>
</div>

## Work with "today" reproducibly

To find the orders placed more than 30 days ago, compare the time at which each was placed with the time 30 days before today.  So that the expression gives the same result whenever it runs, bind a fixed date for today to a variable, rather than using `$now()`.

<div class="jsonata-ex">
  <div>(
  $today := $toMillis("2026-03-20");
  $day := 24 * 60 * 60 * 1000;
  orders[$toMillis(placed) &lt; $today - 30 * $day].id
)</div>
  <div>["A1001", "A1002", "A1003", "A1004"]</div>
</div>

[`$now()`](date-time-functions#now) returns the time at which the expression is evaluated, so the result of an expression that uses it changes from day to day, which makes the expression hard to test.  With a fixed date, the result can be checked.  When the expression is ready to use, replace `"2026-03-20"` with `$now()`, or with a variable that the program evaluating the expression passes in as a [binding](embedding-extending#expressionevaluateinput-bindings-callback).

To show how many whole days each open order has been waiting:

<div class="jsonata-ex">
  <div>(
  $today := $toMillis("2026-03-20");
  $day := 24 * 60 * 60 * 1000;
  orders[status in ["pending", "shipped"]].{
    "id": id,
    "days": $floor(($today - $toMillis(placed)) / $day)
  }
)</div>
  <div>[
  {"id": "A1005", "days": 20},
  {"id": "A1006", "days": 16},
  {"id": "A1007", "days": 10}
]</div>
</div>

[`in`](comparison-operators#in-inclusion) tests whether the status is one of the values in the array, and [`$floor()`](numeric-functions#floor) rounds the number of days down to a whole number.
