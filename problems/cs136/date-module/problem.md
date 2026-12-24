---
title: Date module
difficulty: hard
language: c
topics: [modularization]
points: 55
order: 3
---

`support.h` is the interface of a date module. It declares `struct date` without saying what is
inside, so other code can only use a date through the functions. Write the module: define
`struct date` in your file, then the seven functions of the interface.

```c
struct date *d = date_create(2023, 12, 30);
date_add_days(d, 3);
print_date(d);                        // => 2024-01-02
date_add_days(d, -2);
print_date(d);                        // => 2023-12-31
struct date *none = date_create(2023, 2, 29);   // => NULL, there is no such day
date_destroy(d);
```

- `date_create` returns a new date allocated with `malloc`, or `NULL` if there is no such day.
  Any three integers may be passed in. Valid years are 1 to 9999.
- `date_year`, `date_month` and `date_day` return the parts of a date.
- `date_add_days` moves a date `n` days later, or `-n` days earlier when `n` is negative. `n` is
  from -1000000 to 1000000, and the result is always in a valid year.
- `date_compare` returns `-1`, `0` or `1` when `a` is before, the same day as, or after `b`.
- `date_destroy` frees a date.

A year is a leap year, with 29 days in February, if it is divisible by 4, except that years
divisible by 100 are leap years only when they are also divisible by 400. Use this rule for every
year. The tests check for memory leaks.
