---
title: Autocomplete
difficulty: medium
language: cpp
topics: [tries]
points: 35
order: 1
---

A search box suggests words as you type. Write `autocomplete`, which takes a dictionary
`words` and a list of typed `prefixes`, and returns, for each prefix in order, the first three
dictionary words that start with it, in alphabetical order.

```cpp
autocomplete({"care", "cat", "car", "dog", "card", "cart"}, {"car", "ca", "do", "x"});
// => {{"car", "card", "care"}, {"car", "card", "care"}, {"dog"}, {}}
```

- A word starts with itself, so a word equal to the prefix is suggested (and comes first).
- If fewer than three words match, return all of them; if none do, return an empty list.
- A word that appears more than once in the dictionary is suggested only once.
- The empty prefix matches every word.

Words and prefixes use only the letters `a` to `z`. There are at most 10^5 words with at most
2 * 10^5 letters in all, and at most 10^5 prefixes with at most 2 * 10^5 letters in all, so
scanning the whole dictionary for every prefix is too slow.

Put the words in a trie, walk down the prefix, then visit the subtree below it in letter
order, reporting a word where one ends before visiting that node's children.
