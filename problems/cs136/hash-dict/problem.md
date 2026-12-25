---
title: Hash dictionary
difficulty: hard
language: c
topics: [adts]
points: 80
order: 4
efficiency: true
---

`support.h` is the interface of a dictionary, which stores an `int` value for each of any number of
string keys. It declares `struct dict` without saying what is inside. Write the module: define
`struct dict` in your file, then the six functions of the interface.

```c
struct dict *d = dict_create();
dict_set(d, "apple", 3);
dict_set(d, "pear", 5);
dict_set(d, "apple", 4);
int v = 0;
dict_get(d, "apple", &v);   // => true, and v is 4
dict_remove(d, "pear");     // => true
dict_size(d);               // => 1
dict_destroy(d);
```

- `dict_set` stores `value` for `key`, replacing the value the key had, if any.
- `dict_get` stores the key's value in `*value` and returns `true`. If the key isn't there, it returns
  `false` and leaves `*value` alone.
- `dict_remove` removes the key and returns `true`, or returns `false` if it isn't there.
- `dict_size` returns the number of keys.
- `dict_create` returns a new empty dictionary, and `dict_destroy` frees everything it holds.

The dictionary keeps its **own copy** of every key, because the caller may change or free its string
right after the call. The tests check for memory leaks. Two strings with the same characters are the
same key, wherever they are stored. A key can be any string: empty, long, or with any characters.

`dict_set`, `dict_get` and `dict_remove` must take O(1) time on average, not counting the length of
the key, however many keys there are. The tests use up to 50000 keys, and other modules can create
many small dictionaries, so an empty one shouldn't take more than a few kilobytes. You may assume
allocation never fails.
