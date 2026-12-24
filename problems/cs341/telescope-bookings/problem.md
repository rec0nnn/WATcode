---
title: Telescope bookings
difficulty: easy
language: cpp
topics: [greedy]
points: 15
order: 1
---

An observatory's telescope can point at only one thing at a time, and astronomers send in
requests for time windows on it. Write `most_bookings`, which returns the largest number of
requests the telescope can serve in full.

A `Booking` runs from `start` up to, but not including, `end`, so a booking that ends at 11
and one that starts at 11 can both be served.

```cpp
most_bookings({{9, 12}, {10, 11}, {11, 14}, {13, 15}, {14, 16}, {12, 13}});
// => 3, for example [10, 11), [12, 13) and [13, 15)
```

There are at most 200000 requests (possibly none, possibly the same window several times),
with `0 <= start < end <= 10^9`. Sort by finishing time, then take every booking that starts
no earlier than the last one you took ends.
