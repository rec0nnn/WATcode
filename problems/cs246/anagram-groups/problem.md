---
title: Anagram groups
difficulty: medium
language: cpp
topics: [stl]
points: 30
order: 2
---

Write `anagram_groups`, which takes a vector of words and returns them sorted into groups of
anagrams: two words are in the same group when one's letters can be rearranged into the
other's, ignoring case.

```cpp
std::vector<std::vector<std::string>> anagram_groups(const std::vector<std::string> &words);
```

- Groups come in the order their first word appears in the input.
- Within a group, words keep their input order and their original spelling and case.
- A word that appears twice is listed twice. A word with no anagram is a group of its own.
- Words are non-empty and contain only letters. An empty vector gives no groups.

```cpp
print_groups(anagram_groups({"tops", "Opts", "melon", "pots", "lemon", "kiwi"}));
// => tops Opts pots
//    melon lemon
//    kiwi
```

Two words are anagrams exactly when their sorted lower-cased letters match, which makes a good
`std::map` key.
