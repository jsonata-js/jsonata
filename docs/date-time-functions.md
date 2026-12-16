---
id: date-time-functions
title: Date/Time functions
sidebar_label: Date/Time Functions
---

## `$now()`
__Signature:__ `$now([picture [, timezone]])`

Generates a UTC timestamp in ISO 8601 compatible format and returns it as a string.  All invocations of `$now()` within an evaluation of an expression return the same timestamp value.

If the optional `picture` and `timezone` parameters are supplied, then the current timestamp is formatted as described by the [`$fromMillis()`](#frommillis) function.

__Examples__

The result depends on the time of the evaluation.  These examples show the results of an evaluation at 15:12:59.152 UTC on 15 May 2017.

- `$now()` => `"2017-05-15T15:12:59.152Z"`
- `$now('[M01]/[D01]/[Y0001]')` => `"05/15/2017"`
- `$now('[H01]:[m01] [z]', '-0500')` => `"10:12 GMT-05:00"`


## `$millis()`
__Signature:__ `$millis()`

Returns the number of milliseconds since the Unix *Epoch* (1 January, 1970 UTC) as a number.  All invocations of `$millis()` within an evaluation of an expression return the same value.

__Examples__  
- `$millis()` => `1502700297574`


## `$fromMillis()`
__Signature:__ `$fromMillis(number [, picture [, timezone]])`

Converts the `number` representing milliseconds since the Unix *Epoch* (1 January, 1970 UTC) to a formatted string representation of the timestamp as specified by the `picture` string.  A negative `number` is a time before the Epoch.

If the optional `picture` parameter is omitted, then the timestamp is formatted in the [ISO 8601](https://www.iso.org/iso-8601-date-and-time-format.html) format.  This is the picture string `[Y0001]-[M01]-[D01]T[H01]:[m01]:[s01].[f001][Z01:01t]`, so a timestamp in UTC ends in `Z`.  To format a timestamp in ISO 8601 in another `timezone`, pass `()` ([undefined](simple#undefined)) as the `picture`.

If the optional `picture` string is supplied, then the timestamp is formatted according to the representation specified in that string.  The behaviour of this function is consistent with the two-argument version of the XPath/XQuery function [fn:format-dateTime](https://www.w3.org/TR/xpath-functions-31/#func-format-dateTime) as defined in the XPath F&O 3.1 specification.  The picture string parameter defines how the timestamp is formatted and has the [same syntax](https://www.w3.org/TR/xpath-functions-31/#date-picture-string) as fn:format-dateTime, which is described below.

If the optional `timezone` string is supplied, then the formatted timestamp will be in that timezone.  The `timezone` string is in the format "±HHMM" or "±HH:MM", where ± is either the plus or minus sign, and HH and MM are the hours (00 to 23) and minutes (00 to 59) of the offset from UTC.  The offset is positive for timezones east of UTC, and negative for timezones west of UTC; the plus sign can be left out.  It is an error if the timezone is in any other format, such as `"Z"` or `"+5"` ([D3143](errors#d3143)).  If `timezone` is not specified, then the timestamp is formatted in UTC.

If `number` is not specified (i.e. this function is invoked with no arguments, or with only the `picture` and `timezone` arguments), then the context value is used as the value of `number`.  If `number` is undefined (e.g. a path that matches nothing), then this function returns undefined.

A picture string is literal text containing variable markers in square brackets, such as `[Y0001]`.  A literal `[` or `]` is written twice, as `[[` or `]]`.  A marker starts with a component specifier, which is one of the letters in the following table, and this can be followed by a presentation modifier and a width modifier.  Whitespace inside a marker is ignored.

Component | Meaning | Default presentation modifier
---|---|---
`Y` | year | `1`
`M` | month in year | `1`
`D` | day in month | `1`
`d` | day in year | `1`
`F` | day of the week, from 1 (Monday) to 7 (Sunday) | `n`
`W` | week in year, as in an ISO 8601 week date | `1`
`w` | week in month | `1`
`X` | the year that the week in year (`W`) belongs to; an addition to fn:format-dateTime | `1`
`x` | the month that the week in month (`w`) belongs to; an addition to fn:format-dateTime | `1`
`H` | hour in day, from 0 to 23 | `1`
`h` | hour in half-day, from 1 to 12 | `1`
`P` | am/pm marker | `n`
`m` | minute in hour | `01`
`s` | second in minute | `01`
`f` | fractional seconds | `1`
`Z` | timezone, as an offset from UTC such as `+01:00` | `01:01`
`z` | timezone, as an offset with a `GMT` prefix such as `GMT+01:00` | `01:01`
`C` | calendar, which is always `ISO` | `n`
`E` | era, which is always `ISO` | `n`

The presentation modifier of a number has the same format as the `picture` of [`$formatInteger()`](numeric-functions#formatinteger): for example, `1` gives the number with no padding, `01` gives at least two digits, `I` or `i` gives Roman numerals, `A` or `a` gives letters, and `W`, `w` or `Ww` gives words.  A second modifier `o` gives an ordinal number, so `[D1o]` gives `7th` and `[Dwo]` gives `seventh`.  The month (`M` and `x`) and the day of the week (`F`) can be formatted as English names instead, with `N` for upper case, `n` for lower case or `Nn` for title case, and `[PN]` gives `AM` or `PM`.  It is an error to give a name modifier to a component that has no names, as in `[YN]` ([D3133](errors#d3133)).

The width modifier is a comma followed by the minimum width and, optionally, a hyphen and the maximum width, where `*` means no limit.  A name longer than the maximum width is shortened, so `[MNn,3-3]` gives `Nov`, and `[Y,2]` gives a two-digit year.  It is an error for a width to be greater than 100 ([D3142](errors#d3142)).

The fractional seconds are truncated, not rounded, to the digits of the presentation modifier, so `[f001]` gives milliseconds and `[f01]` gives hundredths of a second.  The default, `[f1]`, gives as many digits as are needed, and at least one.

The timezone `[Z]` gives an offset such as `+05:30`, `[Z0]` gives `+5:30`, `[Z0000]` gives `+0530` and `[z]` gives `GMT+05:30`.  The modifier `t`, as in `[Z01:01t]`, gives `Z` for an offset of zero, and [`$toMillis()`](#tomillis) reads `Z` as an offset of zero.  It is an error for a timezone to have more than four digits, as in `[Z010101]` ([D3134](errors#d3134)).

It is also an error if a marker has an unknown component specifier ([D3132](errors#d3132)) or no closing bracket ([D3135](errors#d3135)).

__Examples__

- `$fromMillis(1510067557121)` => `"2017-11-07T15:12:37.121Z"`
- `$fromMillis(1510067557121, '[M01]/[D01]/[Y0001] [h#1]:[m01][P]')` => `"11/07/2017 3:12pm"`
- `$fromMillis(1510067557121, '[H01]:[m01]:[s01] [z]', '-0500')` => `"10:12:37 GMT-05:00"`
- `$fromMillis(1510067557121, (), '+0530')` => `"2017-11-07T20:42:37.121+05:30"`
- `$fromMillis(1510067557121, '[H01]:[m01] [Z]', '+05:30')` => `"20:42 +05:30"`
- `$fromMillis(1510067557121, '[FNn], [D1o] [MNn] [Y]')` => `"Tuesday, 7th November 2017"`
- `$fromMillis(1510067557121, '[D01] [MNn,3-3] [Y,2]')` => `"07 Nov 17"`
- `$fromMillis(1510067557121, '[X0001]-W[W01]-[F1]')` => `"2017-W45-2"`
- `$fromMillis(-1)` => `"1969-12-31T23:59:59.999Z"`

## `$toMillis()`
__Signature:__ `$toMillis(timestamp [, picture])`

Converts a `timestamp` string to the number of milliseconds since the Unix *Epoch* (1 January, 1970 UTC) as a number.

If the optional `picture` string is not specified, then the format of the timestamp is assumed to be [ISO 8601](https://www.iso.org/iso-8601-date-and-time-format.html).  The timestamp can be a year or a date, such as `2018` or `2017-10-30`, which is taken to be midnight UTC at the start of it, or a date and time, such as `2017-10-30T15:28:34Z`, `2018-02-01T09:42:13.123+0000` or `2020-01-01T00:00:00-03:30`, which is taken to be in UTC if it has no timezone, as in `2017-10-30T15:28:34`.  The date and the time must be separated by `T`, and `24:00:00` is the end of the day.  It is an error if the timestamp is not in this format, as in `$toMillis("2018-02-03 11:15:33")`, or if its date or time doesn't exist, as in `$toMillis("2018-02-30")` ([D3110](errors#d3110)).

If the `picture` string is specified, then the format is assumed to be described by this picture string using the [same syntax](https://www.w3.org/TR/xpath-functions-31/#date-picture-string) as the XPath/XQuery function [fn:format-dateTime](https://www.w3.org/TR/xpath-functions-31/#func-format-dateTime), defined in the XPath F&O 3.1 specification.  The picture string is described under [`$fromMillis()`](#frommillis).  It is an error if a marker has an unknown component specifier ([D3132](errors#d3132)), a name modifier for a component that has no names ([D3133](errors#d3133)), no closing bracket ([D3135](errors#d3135)) or a width greater than 100 ([D3142](errors#d3142)).

If `timestamp` is not specified (i.e. this function is invoked with no arguments), then the context value is used as the value of `timestamp`.  If `timestamp` is undefined (e.g. a path that matches nothing), then this function returns undefined.

If the timestamp does not match the picture string, or the date or time that it gives doesn't exist, as in `$toMillis('2018-02-30', '[Y]-[M]-[D]')`, then this function returns undefined.  Literal text in the picture string, and the names of months and days and `am` and `pm`, are matched without regard to case, so the `T` in the picture `[Y]-[M]-[D]T[H]:[m]` matches a `t` in the timestamp, and `[MNn]` reads `APRIL` and `april` as well as `April`.  If the picture string has a timezone marker (`[Z]` or `[z]`), then the timestamp is converted to UTC using that offset; otherwise the timestamp is taken to be in UTC.

The picture string doesn't need a marker for every part of a date and time.  The parts that are more significant than the markers are taken from the current date and time, as returned by [`$now()`](#now), and the parts that are less significant are given their lowest values: `[Y]-[M]-[D]` gives midnight at the start of that day, and `[H]:[m]` gives that time today.  It is an error for the markers to leave a gap, as in `[Y]-[D]`, which has no month ([D3136](errors#d3136)).  The date can be a year, month and day, or a year and a day in the year (`[Y]-[d]`); it is an error to give it as an ISO 8601 week date, as in `[X]-[W]-[F1]` ([D3136](errors#d3136)).  If the picture string has no markers, then this function returns undefined.

A year from 0 to 99 is read as a year from 1900 to 1999, unless the picture gives the year three or more digits, as `[Y0001]` and `[Y,4]` do. So `$toMillis("14/11/23", "[D01]/[M01]/[Y01]")` gives a date in 1923, but `$toMillis("0050-01-01", "[Y0001]-[M01]-[D01]")` is in the year 50. To read back a date written by `$fromMillis()`, use a picture with the full year, such as `[Y0001]`.

__Examples__

- `$toMillis("2017-11-07T15:07:54.972Z")` => `1510067274972`
- `$toMillis("2017-11-07T10:07:54.972-05:00")` => `1510067274972`
- `$toMillis("2017-11-07")` => `1510012800000`
- `$toMillis("2017-11-07T15:07:54.972")` => `1510067274972`
- `$toMillis('11/07/2017 3:12pm', '[M01]/[D01]/[Y0001] [h#1]:[m01][P]')` => `1510067520000`
- `$toMillis('7th November 2017', '[D1o] [MNn] [Y]')` => `1510012800000`
- `$toMillis('2017-11-07 10:12 -05:00', '[Y]-[M]-[D] [H]:[m] [Z]')` => `1510067520000`
- `$toMillis('2017-11-07', '[D]/[M]/[Y]')` => `undefined`
- `$toMillis('0050-01-01', '[Y0001]-[M01]-[D01]')` => `-60589296000000`
