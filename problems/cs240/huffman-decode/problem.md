---
title: Decode a Huffman stream
difficulty: hard
language: cpp
topics: [compression]
points: 50
order: 1
---

A file was compressed with a Huffman code, and you get the code's tree and the packed bits.
Write `huffman_decode`, which returns the decoded text and how many bits were left over at
the end without completing a codeword.

The tree is written in preorder: `*` is an internal node, followed by its subtree for bit 0
and then its subtree for bit 1; any other character is a leaf holding that character. So
`"*a**bc*de"` gives a the code `0`, b `100`, c `101`, d `110` and e `111`.

The stream is `bit_count` bits packed into `bytes`, eight to a byte, starting with each
byte's most significant bit. The last byte may have unused low bits, which can hold anything
and are not part of the stream.

```cpp
huffman_decode("*a**bc*de", {0x9D, 0xB5}, 12);
// => {"bead", 2}: the bits are 100 111 0 110 11, and the last two don't finish a codeword
```

The tree has between 2 and 95 leaves, all different printable characters other than `*`.
There are at most 10^6 bytes and `bytes.size()` is exactly `bit_count` / 8 rounded up. Your
solution must run in O(`bit_count` + tree size) time.
