---
title: KMP failure array
difficulty: easy
language: cpp
topics: [string-matching]
points: 15
order: 1
efficiency: true
---

Write `failure_array`, which returns the failure array `F` that Knuth-Morris-Pratt uses for a
pattern `p`. `F[j]` is the length of the longest proper prefix of `p[0..j]` that is also a
suffix of `p[0..j]` ("proper" means shorter than `p[0..j]` itself), so `F[0]` is always 0.

```cpp
failure_array("abacabab");
// => {0, 0, 1, 0, 1, 2, 3, 2}: F[6] is 3 for "aba", F[7] is 2 for "ab"
```

The pattern has between 1 and 10^6 lowercase letters, so the array must be built in linear
time. When the next letter doesn't extend the current border of length `k`, try the next
shorter border, `F[k - 1]`, before giving up.
