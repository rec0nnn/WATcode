---
title: Polynomial class
difficulty: hard
language: cpp
topics: [classes]
points: 60
order: 2
---

`support.h` declares a `Polynomial` class with integer coefficients, stored in a private vector
`c_` where `c_[i]` is the coefficient of `x^i`. The class keeps one invariant: **the last
element of `c_` is never 0**, so the zero polynomial has an empty `c_`. Write its members in
your file:

- `Polynomial(std::vector<int> coeffs)`: `coeffs[i]` is the coefficient of `x^i`. Drop any
  trailing zeros.
- `int degree() const`: the highest power with a non-zero coefficient, or -1 for zero.
- `int coefficient(int i) const`: the coefficient of `x^i`, which is 0 above the degree.
- `long long evaluate(int x) const`: the value at `x`.
- `plus(other)`, `times(other)` and `derivative()`: new polynomials, each keeping the
  invariant.
- `std::string str() const`: the polynomial written out, highest power first.

`str()` follows these rules:

- Terms with coefficient 0 are left out. The zero polynomial is `"0"`.
- A term is `x^k` for powers above 1, `x` for power 1, and just the number for power 0.
- A coefficient of 1 or -1 is not written in front of `x`: `x^2`, `-x`. (A constant term
  always shows its number.)
- Terms are joined by `" + "` or `" - "` by the sign of the next coefficient. A negative
  leading term starts with `-` and no space.

```cpp
const Polynomial p{{5, -1, 0, 3}};   // 3x^3 - x + 5
p.str();                    // => "3x^3 - x + 5"
p.evaluate(2);              // => 27
p.derivative().str();       // => "9x^2 - 1"
Polynomial{{5, 0, 0}}.degree();                          // => 0
Polynomial{{1, 0, 1}}.plus(Polynomial{{0, 0, -1}}).str(); // => "1", degree 0
```

In the tests, coefficients are between -1000 and 1000, degrees are at most 6 and `|x| <= 10`,
so `int` coefficients and a `long long` value cannot overflow, even for `times`. With `n` the
degree, `evaluate`, `plus` and `derivative` must take O(n) time and `times` O(n^2).
