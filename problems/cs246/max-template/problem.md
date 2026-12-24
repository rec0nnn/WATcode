---
title: Generic maximum in C++
difficulty: easy
language: cpp
topics: [templates]
points: 15
order: 1
---

`support.h` declares a function template `larger`. Define it in your file:

```cpp
template <typename T>
const T &larger(const T &a, const T &b);
```

It returns a reference to whichever argument is larger. It must work for any type that has
`<`, and use nothing else: no `>`, `==` or `std::max`. When neither is less than the other,
it returns `a`.

```cpp
larger(3, 8);                                     // => 8
larger(std::string{"pear"}, std::string{"fig"});  // => "pear"
larger(Score{4, "ann"}, Score{4, "bo"}).who;      // => "ann", a tie
```

`Score` (in `support.h`) compares by points only, so two different scores can tie. The
result is a reference to one of the arguments, not a copy.
