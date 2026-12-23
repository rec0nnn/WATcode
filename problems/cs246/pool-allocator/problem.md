---
title: Object pool
difficulty: hard
language: cpp
topics: [raii]
points: 55
order: 1
---

Making objects can be expensive, so a pool keeps used ones and hands them out again.
`support.h` declares `WidgetPool`, which hands out `Widget`s through `WidgetHandle`, a
`std::unique_ptr<Widget, ReturnToPool>`. When a handle lets go of its widget (it goes out of
scope, is reset or is assigned over), the custom deleter `ReturnToPool` gives the widget back
to the pool instead of deleting it. Write these in your file:

- `ReturnToPool::operator()(Widget *w)`: gives `w` back to its pool.
- `WidgetPool(capacity)` and `~WidgetPool()`. The destructor deletes every idle widget.
- `acquire()`: if `capacity` widgets are already handed out, an empty handle. Otherwise the
  idle widget that was returned **most recently**, or, if none is idle, a new widget whose `id`
  is the number of widgets made so far (1 for the first, 2 for the second, ...).
- `give_back(w)`: clears `w->label` (the `id` stays) and keeps `w` as idle.
- `live()`, `idle()` and `created()`, as described in `support.h`.

```cpp
WidgetPool pool{2};
WidgetHandle a = pool.acquire();   // a new widget, id 1
a->label = "red";
a.reset();                         // back in the pool: live 0, idle 1
WidgetHandle b = pool.acquire();   // widget 1 again, with an empty label
```

The pool always outlives its handles. The tests check for leaks and double frees: every widget
is deleted exactly once, by the pool's destructor, and only `acquire()` ever uses `new`.
`acquire()` and returning a widget must take O(1) time (amortized).
