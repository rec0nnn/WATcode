---
title: Progressive tax
difficulty: hard
language: bsl
topics: [functions]
points: 50
order: 4
---

Write `income-tax`, which consumes a yearly income in whole dollars and produces the tax owed.

**The exemption.** The first $15,000 of income is exempt. For incomes over $100,000 the
exemption shrinks by $1 for every $5 of income above $100,000 (fractions of a dollar count), and
it never drops below $0. The taxable income is the income minus the exemption, or $0 if that
would be negative.

**The brackets.** Each rate applies only to the part of the taxable income that falls inside
its band:

| Part of the taxable income | Rate |
| -------------------------- | ---- |
| $0 to $40,000              | 10%  |
| $40,000 to $90,000         | 20%  |
| $90,000 to $150,000        | 30%  |
| above $150,000             | 40%  |

The starter defines these numbers as constants. Produce the exact amount, without rounding.

```racket
(income-tax 70000)   ; => 7000: 55000 is taxable, 10% of the first 40000 plus 20% of the
                     ;    other 15000 (not 20% of all 55000)
```
