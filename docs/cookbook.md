---
id: cookbook
title: Cookbook
sidebar_label: Introduction
---

The recipes in this cookbook show how to do common tasks with JSONata.  They start with simple queries and build up to joins, grouping and aggregation, functions and transformations, and they end with worked examples that combine them.  The pages build on each other, but each recipe stands on its own, so you can also go straight to the task you have.

## How to read a recipe

Each recipe is named after the task it does.  It shows an expression and its result, then explains how it works, with links to the parts of the documentation that describe the operators and functions it uses.

## The sample data

Every recipe uses the following document, which describes a small online shop that sells kitchenware.  It has:

- `settings`: the shop's currency, VAT rate and delivery charge, and the order total above which delivery is free;
- `coupons`: discount rates, keyed by coupon code;
- `categories`: a tree of product categories, in which each category has an `id`, a `name` and, below the top level, the `id` of its `parent`;
- `products`: each with a `sku`, a `name`, a `category`, a `price`, the number in `stock` and, for most of them, some `tags`;
- `customers`: each with an `id`, a name, contact details and an `address`.  Some have no `phone`, and one hasn't placed an order;
- `orders`: each placed by a `customer`, with a `status`, the time it was `placed`, the date it was `delivered` if it has been, an optional `coupon`, and its `lines`, each a product `sku` and a quantity `qty`.

```json
{
  "name": "Kettle & Crumb",
  "settings": { "currency": "GBP", "vatRate": 0.2, "freeDeliveryOver": 50, "deliveryCharge": 4.95 },
  "coupons": { "WELCOME10": 0.1, "SPRING15": 0.15 },
  "categories": [
    { "id": "kitchen", "name": "Kitchen" },
    { "id": "cookware", "name": "Cookware", "parent": "kitchen" },
    { "id": "pans", "name": "Pans", "parent": "cookware" },
    { "id": "knives", "name": "Knives", "parent": "kitchen" },
    { "id": "tableware", "name": "Tableware" },
    { "id": "mugs", "name": "Mugs", "parent": "tableware" }
  ],
  "products": [
    { "sku": "PAN-24", "name": "Cast iron pan, 24 cm", "category": "pans", "price": 42.5, "stock": 12, "tags": ["cast iron", "oven safe"] },
    { "sku": "PAN-28", "name": "Cast iron pan, 28 cm", "category": "pans", "price": 55, "stock": 0, "tags": ["cast iron", "oven safe"] },
    { "sku": "POT-5L", "name": "Stock pot, 5 litre", "category": "cookware", "price": 38, "stock": 7, "tags": ["stainless steel"] },
    { "sku": "KNF-CHEF", "name": "Chef's knife", "category": "knives", "price": 64, "stock": 5, "tags": ["stainless steel"] },
    { "sku": "KNF-PARE", "name": "Paring knife", "category": "knives", "price": 18, "stock": 30 },
    { "sku": "MUG-BLUE", "name": "Stoneware mug, blue", "category": "mugs", "price": 9.5, "stock": 48, "tags": ["dishwasher safe"] },
    { "sku": "MUG-SAGE", "name": "Stoneware mug, sage", "category": "mugs", "price": 9.5, "stock": 3, "tags": ["dishwasher safe"], "discontinued": true }
  ],
  "customers": [
    { "id": "C01", "firstName": "Priya", "lastName": "Shah", "email": "priya.shah@example.com", "phone": "+44 20 7946 0001",
      "address": { "city": "London", "postcode": "N1 9GU", "country": "UK" }, "since": "2023-04-02", "tier": "gold" },
    { "id": "C02", "firstName": "Tom", "lastName": "Okafor", "email": " Tom.Okafor@Example.com ",
      "address": { "city": "Leeds", "postcode": "LS1 4DY", "country": "UK" }, "since": "2024-11-19", "tier": "standard" },
    { "id": "C03", "firstName": "Lena", "lastName": "Fischer", "email": "lena@example.de", "phone": "+49 30 901820",
      "address": { "city": "Berlin", "postcode": "10115", "country": "DE" }, "since": "2022-08-30", "tier": "silver" },
    { "id": "C04", "firstName": "Marco", "lastName": "Rossi", "email": "marco.rossi@example.it",
      "address": { "city": "Milan", "postcode": "20121", "country": "IT" }, "since": "2025-12-01", "tier": "standard" },
    { "id": "C05", "firstName": "Sun", "lastName": "Li", "email": "sun.li@example.com", "phone": "+44 161 496 0002",
      "address": { "city": "Manchester", "postcode": "M1 1AE", "country": "UK" }, "since": "2026-02-20", "tier": "standard" }
  ],
  "orders": [
    { "id": "A1001", "customer": "C01", "placed": "2026-01-05T09:12:00Z", "status": "delivered", "delivered": "2026-01-08",
      "lines": [ { "sku": "PAN-24", "qty": 1 }, { "sku": "MUG-BLUE", "qty": 4 } ] },
    { "id": "A1002", "customer": "C03", "placed": "2026-01-19T17:40:00Z", "status": "delivered", "delivered": "2026-01-23",
      "lines": [ { "sku": "KNF-CHEF", "qty": 1 } ] },
    { "id": "A1003", "customer": "C02", "placed": "2026-02-02T11:05:00Z", "status": "cancelled",
      "lines": [ { "sku": "PAN-28", "qty": 1 } ] },
    { "id": "A1004", "customer": "C01", "placed": "2026-02-14T08:30:00Z", "status": "delivered", "delivered": "2026-02-16",
      "lines": [ { "sku": "KNF-PARE", "qty": 2 }, { "sku": "POT-5L", "qty": 1 }, { "sku": "MUG-SAGE", "qty": 2 } ] },
    { "id": "A1005", "customer": "C04", "placed": "2026-02-27T19:55:00Z", "status": "shipped", "coupon": "WELCOME10",
      "lines": [ { "sku": "MUG-BLUE", "qty": 6 } ] },
    { "id": "A1006", "customer": "C03", "placed": "2026-03-03T13:20:00Z", "status": "shipped", "coupon": "SPRING15",
      "lines": [ { "sku": "PAN-24", "qty": 2 }, { "sku": "KNF-PARE", "qty": 1 } ] },
    { "id": "A1007", "customer": "C01", "placed": "2026-03-09T10:00:00Z", "status": "pending",
      "lines": [ { "sku": "POT-5L", "qty": 1 } ] }
  ]
}
```

## Trying a recipe

To try a recipe, paste the sample data into the input pane of the [JSONata exerciser](https://try.jsonata.org) and the recipe's expression into the expression pane.  You can then change the expression and see the result change as you type.

## The recipes

- [Finding data](cookbook-finding-data): selecting values, filtering, searching and counting
- [Shaping results](cookbook-shaping-results): building objects and arrays in the shape you need
- [Text, numbers and dates](cookbook-text-numbers-dates): formatting and calculating with values
- [Sorting, grouping and aggregating](cookbook-sorting-grouping): ordering results, and totals, counts and statistics per group
- [Joining data](cookbook-joins): combining records from different parts of a document
- [Functions](cookbook-functions): defining functions and using higher-order functions
- [Transforming documents](cookbook-transforming): copying a document with changes
- [Worked examples](cookbook-worked-examples): longer tasks that combine the techniques of the other pages
