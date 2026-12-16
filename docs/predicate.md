---
id: predicate
title: Query refinement using predicate expressions
sidebar_label: Predicate Queries
---

The examples on this page use the sample document in [Navigating JSON Objects](simple#navigating-json-objects), and those that start with `Account` use the [Invoice sample](simple#invoice-sample).

## Predicates

At any step in a location path, the selected items can be filtered using a predicate - `[expr]` where `expr` evaluates to a Boolean value.  Each item in the selection is tested against the expression: if it evaluates to `true`, then the item is kept; if `false`, it is removed from the selection. The expression is evaluated relative to the current (context) item being tested, so if the predicate expression performs navigation, then it is relative to this context item.  A result that isn't a Boolean is cast to one using the rules of the [`$boolean()`](boolean-functions#boolean) function, except that a number selects the item at that [index](simple#navigating-json-arrays).  See the [filter operator](path-operators#---filter) for the full rules.

#### Examples:

- Select the `Phone` items that have a `type` field that equals `"mobile"`.
  <div class="jsonata-ex">
    <div>Phone[type='mobile']</div>
    <div>{ "type": "mobile",  "number": "077 7700 1234" }</div>
  </div>

- Select the mobile phone number
  <div class="jsonata-ex">
    <div>Phone[type='mobile'].number</div>
    <div>"077 7700 1234"</div>
  </div>

- Select the office phone numbers - there are two of them!
  <div class="jsonata-ex">
    <div>Phone[type='office'].number</div>
    <div>[ "01962 001234",  "01962 001235" ]</div>
  </div>

### Conditions on an item

A predicate can be any expression. It is evaluated with the item that it tests as the context value, so it can use the item's fields, `$` for the item itself, functions and operators:

- `Phone[type='office' and $contains(number, '5')].number` => `"01962 001235"`
- `Phone[type in ['home', 'mobile']].number` => `["0203 544 1234", "077 7700 1234"]`
- `Phone[$not(type='office')].number` => `["0203 544 1234", "077 7700 1234"]`
- `Phone.number[$contains($, '01962')]` => `["01962 001234", "01962 001235"]`

A condition on the fields further down can use a path with a predicate of its own, or a function such as [`$sum()`](aggregation-functions#sum):

- `Account.Order[Product[Price > 100]].OrderID` => `"order104"`
- `Account.Order[$sum(Product.(Price * Quantity)) > 100].OrderID` => `"order104"`

A comparison needs a single value on each side, so `Account.Order[Product.Price > 100]` is an error ([T2010](errors#t2010)), because each order has two prices.

### Indexes and chained predicates

A predicate that evaluates to a number selects the item at that index, as described in [Navigating JSON Arrays](simple#navigating-json-arrays). Predicates can be chained, and each one filters the result of the one before:

- `Phone[type='office'][0].number` => `"01962 001234"`
- `Phone[-1].number` => `"077 7700 1234"`

A predicate applies to the step that it follows, separately for each of that step's context values. To apply it to the whole result of a path, put the path in parentheses (see [Grouping](expressions#grouping)), as in `(Phone.number)[0]`.

Empty square brackets `[]` aren't a predicate: they make a path return an array (see [Always returning an array](simple#always-returning-an-array)).

See the [filter operator](path-operators#---filter) for the full rules, and [Conditional logic](conditional-logic) to choose between two values rather than filter.
