---
title: Fraction module
difficulty: medium
language: c
topics: [modularization]
points: 30
order: 1
---

`support.h` is the interface of a fraction module. It declares `struct fraction` without
saying what is inside, so the code that uses it can only go through the functions. Write the
module: define `struct fraction` in your file, then `frac_create`, `frac_destroy`, `frac_num`,
`frac_den`, `frac_add` and `frac_mul`.

```c
struct fraction *a = frac_create(6, -8);
struct fraction *b = frac_create(1, 4);
struct fraction *sum = frac_add(a, b);
print_frac(a);     // => -3/4
print_frac(sum);   // => -1/2
```

Every fraction is kept **normalised**: in lowest terms, with a positive denominator, so the
sign lives in the numerator. Zero is always `0/1`. Because of this, `frac_num` and `frac_den`
just return the fields.

`frac_create`, `frac_add` and `frac_mul` each return a new fraction allocated with `malloc`;
the caller frees it with `frac_destroy`. They never change their arguments. Denominators are
never 0, and every numerator and denominator in the tests, before and after normalising, fits
in an `int`.

A helper that computes the greatest common divisor, and one that builds a normalised fraction,
keep the rest short.
