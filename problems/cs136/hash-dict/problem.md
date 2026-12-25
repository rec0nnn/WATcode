---
title: Hash dictionary
difficulty: hard
language: c
topics: [adts]
points: 85
order: 4
efficiency: true
---

`support.h` is the interface of a dictionary, which stores an `int` value for each of any number of
string keys. It declares `struct dict` without saying what is inside. Write the module: define
`struct dict` in your file, then the six functions of the interface.

```c
struct dict *d = dict_create(hash_any_case, same_any_case);
dict_set(d, "apple", 3);
dict_set(d, "pear", 5);
dict_set(d, "APPLE", 4);
int v = 0;
dict_get(d, "Apple", &v);   // => true, and v is 4
dict_remove(d, "pear");     // => true
dict_size(d);               // => 1
dict_destroy(d);
```

The user of a dictionary decides which strings count as the same key, by passing two functions to
`dict_create`. `same(a, b)` returns whether `a` and `b` are the same key. `hash(key)` returns a number
computed from the key, any `unsigned`. Keys that are the same always have equal hashes, but different
keys **may have equal hashes too**.

- `dict_set` stores `value` for `key`, replacing the value the key had, if any.
- `dict_get` stores the key's value in `*value` and returns `true`. If the key isn't there, it returns
  `false` and leaves `*value` alone.
- `dict_remove` removes the key and returns `true`, or returns `false` if it isn't there.
- `dict_size` returns the number of keys.
- `dict_create` returns a new empty dictionary, and `dict_destroy` frees everything it holds.

The dictionary keeps its **own copy** of every key, because the caller may change or free its string
right after the call. The tests check for memory leaks. You may assume allocation never fails.

The hash is there so that you don't have to compare a key with all the others: keep an array of lists,
and let the hash of a key decide which list it belongs in. How well that works is measured in two ways:

- With a hash that spreads the keys well, `dict_set`, `dict_get` and `dict_remove` may call `same` at
  most **4 times** each, averaged over many calls, however many keys there are. The tests use up to 20000.
- A new, empty dictionary may take at most **4096 bytes** of memory in total.
