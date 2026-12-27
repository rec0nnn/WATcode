---
title: Unique ids
difficulty: medium
language: c
topics: [memory-model]
points: 25
order: 2
---

Write two functions that hand out ticket ids:

- `next_id` returns the next id. The first call returns 1, then 2, 3 and so on up to `ID_LIMIT`
  (defined in `support.h` as 1000). After handing out `ID_LIMIT`, it starts again at 1.
- `reset_ids` starts the numbering over, so the next call to `next_id` returns 1.

```c
int a = next_id();
int b = next_id();
reset_ids();
int c = next_id();
// => a is 1, b is 2 and c is 1
```

`reset_ids` may be called at any time, also before the first id and several times in a row.
Keep the state out of reach of other files: it must not be a global that another file could
change.

Both functions need the same counter, so it can't be a `static` local inside only one of them.
